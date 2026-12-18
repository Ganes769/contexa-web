import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import type { PreviewServer, ViteDevServer } from 'vite'

// Local development and preview only. Keep signups outside Vite's served tree.
const directory = process.env.CONTEXA_WAITLIST_DIR || join(homedir(), '.contexa-web', 'waitlist')

export function installWaitlist(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/waitlist', async (req, res) => {
    const respond = (status: number) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ ok: status === 200 }))
    }

    if (req.method !== 'POST') return respond(405)
    if (req.headers['sec-fetch-site'] === 'cross-site') return respond(403)
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return respond(415)

    let email: string
    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 1024) return respond(413)
      }
      email = JSON.parse(body).email.trim().toLowerCase()
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return respond(400)
    } catch {
      return respond(400)
    }

    const id = createHash('sha256').update(email).digest('hex')
    try {
      await mkdir(directory, { recursive: true, mode: 0o700 })
      await writeFile(join(directory, id + '.json'), JSON.stringify({
        email, createdAt: new Date().toISOString(),
      }) + '\n', { flag: 'wx', mode: 0o600 })
    } catch (error) {
      // Return the same success for repeat signups without disclosing membership.
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') return respond(500)
    }
    respond(200)
  })
}
