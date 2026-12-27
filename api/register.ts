import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { validateRegistration, MAX_FILE_BYTES } from './registration-validation.js'

const BUCKET = 'abstracts'
type Config = { url: string; key: string; intentSecret: string }
type Intent = { id: string; path: string; name: string; mime: string; size: number; fields: Record<string, string>; exp: number }
function configuration(): Config | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const intentSecret = process.env.REGISTRATION_INTENT_SECRET
  if (!url || !key || !intentSecret || intentSecret.length < 32 || process.env.REGISTRATION_ENABLED !== 'true') return null
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(parsed.hostname) || parsed.pathname !== '/' || parsed.search || parsed.hash) return null
    return { url: parsed.origin, key, intentSecret }
  } catch { return null }
}
function signed(payload: Intent, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`
}
function verify(token: unknown, secret: string): Intent {
  if (typeof token !== 'string' || token.length > 28000) throw new Error('Invalid intent')
  const parts = token.split('.')
  if (parts.length !== 2) throw new Error('Invalid intent')
  const expected = createHmac('sha256', secret).update(parts[0]).digest()
  const received = Buffer.from(parts[1], 'base64url')
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) throw new Error('Invalid intent')
  const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as Intent
  if (!Number.isSafeInteger(payload.exp) || payload.exp < Date.now()) throw new Error('Expired intent')
  return payload
}
const headerFor = (name: string) => name.endsWith('.pdf') ? Buffer.from('%PDF-') : name.endsWith('.ppt') ? Buffer.from([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]) : Buffer.from('PK\x03\x04')
const headers = (config: Config) => ({ apikey: config.key, Authorization: `Bearer ${config.key}` })
export async function prepare(config: Config, body: any, fetcher: typeof fetch = fetch) {
  const name = typeof body?.fileName === 'string' ? body.fileName.trim() : ''
  const mime = typeof body?.fileType === 'string' ? body.fileType : ''
  const size = body?.fileSize
  if (!name || name.length > 200 || /[\\/\x00-\x1f]/.test(name) || !Number.isSafeInteger(size) || size < 1 || size > MAX_FILE_BYTES) throw new Error('Invalid file')
  const fields = { teamName: body.teamName, teamSize: String(body.teamSize), members: JSON.stringify(body.members) }
  validateRegistration(fields, { name, mime, bytes: headerFor(name.toLowerCase()) })
  const id = randomUUID(), ext = name.toLowerCase().split('.').pop(), path = `${id}.${ext}`
  const response = await fetcher(`${config.url}/storage/v1/object/upload/sign/${BUCKET}/${path}`, { method: 'POST', headers: { ...headers(config), 'Content-Type': 'application/json' }, body: '{}' })
  if (!response.ok) throw new Error('Unable to initiate upload')
  const data = await response.json() as { token?: string; url?: string }
  // Storage's REST response may provide the token as a signed URL query parameter.
  const token = data.token || (data.url ? new URL(data.url, config.url).searchParams.get('token') : null)
  if (!token) throw new Error('Upload token unavailable')
  const intent = signed({ id, path, name, mime, size, fields, exp: Date.now() + 30 * 60 * 1000 }, config.intentSecret)
  const projectRef = new URL(config.url).hostname.split('.')[0]
  return { token, intent, path, endpoint: `https://${projectRef}.storage.supabase.co/storage/v1/upload/resumable` }
}
export async function finish(config: Config, token: unknown, fetcher: typeof fetch = fetch) {
  const intent = verify(token, config.intentSecret)
  const object = await fetcher(`${config.url}/storage/v1/object/${BUCKET}/${intent.path}`, { headers: headers(config) })
  if (!object.ok) throw new Error('Upload unavailable')
  const declared = Number(object.headers.get('content-length'))
  if (declared && declared > MAX_FILE_BYTES) throw new Error('File too large')
  if (!object.body) throw new Error('Upload unavailable')
  const reader = object.body.getReader()
  const chunks: Buffer[] = []
  let total = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_FILE_BYTES || total > intent.size) {
        await reader.cancel()
        throw new Error('File too large')
      }
      chunks.push(Buffer.from(value))
    }
  } finally { reader.releaseLock() }
  if (total !== intent.size) throw new Error('File size mismatch')
  const bytes = Buffer.concat(chunks, total)
  // Existing signed uploads may have been prepared before the additional fields were introduced.
  const input = validateRegistration(intent.fields, { name: intent.name, mime: intent.mime, bytes }, true)
  const row = { id: intent.id, team_name: input.teamName, team_size: input.teamSize, members: input.members, abstract_path: intent.path, abstract_original_name: intent.name }
  const insert = await fetcher(`${config.url}/rest/v1/registrations`, { method: 'POST', headers: { ...headers(config), 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
  if (!insert.ok) {
    // Resolve retries after an ambiguous response without creating a second record.
    const existing = await fetcher(`${config.url}/rest/v1/registrations?id=eq.${intent.id}&select=id,abstract_path`, { headers: headers(config) })
    const rows = existing.ok ? await existing.json() as Array<{ id: string; abstract_path: string }> : []
    if (!rows.some(r => r.id === intent.id && r.abstract_path === intent.path)) {
      console.error('registration_incomplete', intent.id)
      throw new Error('Could not confirm registration')
    }
  }
  return { id: intent.id }
}
export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' })
  const config = configuration()
  if (!config) return res.status(503).json({ error: 'Registration is currently unavailable.' })
  try {
    const body = req.body
    if (!body || typeof body !== 'object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body)) > 32000) return res.status(400).json({ error: 'Invalid request.' })
    if (body.action === 'prepare') return res.status(200).json(await prepare(config, body))
    if (body.action === 'finish') { await finish(config, body.intent); return res.status(201).json({ ok: true, message: 'Registration received.' }) }
    return res.status(400).json({ error: 'Invalid request.' })
  } catch { return res.status(400).json({ error: 'Could not confirm the submission. Check your details or contact the organizers.' }) }
}
