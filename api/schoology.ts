import crypto from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * Astra ↔ Schoology sync.
 *
 * Pulls the student's course sections and their assignments straight from
 * Schoology using a personal API key (two-legged OAuth 1.0a, PLAINTEXT
 * signature over HTTPS — which Schoology supports, so no HMAC dance needed).
 *
 * The key + secret live ONLY on the server (SCHOOLOGY_KEY / SCHOOLOGY_SECRET
 * env vars) — never in the browser. Returns a normalized assignment list the
 * client reviews before importing, so nothing is added without a look.
 */
export const config = { maxDuration: 60 }

const BASE = 'https://api.schoology.com/v1'

function authHeader(key: string, secret: string): string {
  const nonce = crypto.randomBytes(16).toString('hex')
  const ts = Math.floor(Date.now() / 1000).toString()
  // PLAINTEXT signature for two-legged OAuth = "<consumer_secret>&" (empty
  // token secret), percent-encoded in the header.
  return [
    'OAuth realm="Schoology API"',
    `oauth_consumer_key="${key}"`,
    'oauth_token=""',
    `oauth_nonce="${nonce}"`,
    `oauth_timestamp="${ts}"`,
    'oauth_signature_method="PLAINTEXT"',
    'oauth_version="1.0"',
    `oauth_signature="${encodeURIComponent(secret)}%26"`,
  ].join(',')
}

async function sg<T>(path: string, key: string, secret: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      Authorization: authHeader(key, secret),
      Accept: 'application/json',
    },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Schoology ${res.status} on ${path}: ${body.slice(0, 200)}`)
  }
  return (await res.json()) as T
}

const isTestTitle = (t: string) => /\b(test|quiz|exam|midterm|final)\b/i.test(t)

/** Schoology "due" is like "2026-09-01 23:59:00" (no tz). Treat as local. */
function toIso(due: unknown): string | null {
  if (typeof due !== 'string' || !due.trim()) return null
  const d = new Date(due.replace(' ', 'T'))
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const key = process.env.SCHOOLOGY_KEY
  const secret = process.env.SCHOOLOGY_SECRET
  if (!key || !secret) {
    res
      .status(400)
      .json({ error: 'Schoology is not connected. Add SCHOOLOGY_KEY and SCHOOLOGY_SECRET.' })
    return
  }

  try {
    // 1) Who am I? (the key's owner)
    const me = await sg<{ uid?: number | string; id?: number | string }>(
      '/users/me',
      key,
      secret,
    )
    const uid = me.uid ?? me.id
    if (!uid) throw new Error('Could not resolve Schoology user id')

    // 2) My course sections
    const secResp = await sg<{
      section?: { id: string; course_title?: string; section_title?: string }[]
    }>(`/users/${uid}/sections`, key, secret)
    const sections = secResp.section ?? []

    // 3) Assignments per section (capped to be gentle on rate limits)
    const cutoff = Date.now() - 3 * 24 * 60 * 60 * 1000 // include last 3 days too
    const assignments: {
      title: string
      className: string
      dueDate: string | null
      isTest: boolean
      estMinutes: number
    }[] = []

    for (const s of sections.slice(0, 12)) {
      const className = s.course_title || s.section_title || 'Class'
      const aResp = await sg<{
        assignment?: { title?: string; due?: string }[]
      }>(`/sections/${s.id}/assignments?limit=50`, key, secret).catch(() => ({
        assignment: [],
      }))
      for (const a of aResp.assignment ?? []) {
        const title = (a.title ?? '').trim()
        if (!title) continue
        const dueDate = toIso(a.due)
        // Keep undated items and anything due from ~3 days ago onward.
        if (dueDate && new Date(dueDate).getTime() < cutoff) continue
        const test = isTestTitle(title)
        assignments.push({
          title,
          className,
          dueDate,
          isTest: test,
          estMinutes: test ? 0 : 45,
        })
      }
    }

    res.status(200).json({
      sections: sections.map((s) => s.course_title || s.section_title),
      assignments,
    })
  } catch (err) {
    console.error('Schoology sync error:', err)
    res.status(502).json({
      error:
        err instanceof Error ? err.message : 'Schoology sync failed. Check your keys.',
    })
  }
}
