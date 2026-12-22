import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'

const DIST_DIR = resolve(process.cwd(), 'dist')
const PORT = Number(process.env.PORT) || 8080
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1'

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

function resolveFile(urlPathname) {
  const cleanPath = normalize(decodeURIComponent(urlPathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  )
  const candidate = join(DIST_DIR, cleanPath === '/' ? 'index.html' : cleanPath)
  if (candidate.startsWith(DIST_DIR) && existsSync(candidate)) {
    const stat = statSync(candidate)
    if (stat.isFile()) return candidate
  }
  return join(DIST_DIR, 'index.html')
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Method Not Allowed')
    return
  }

  let pathname = '/'
  try {
    pathname = new URL(req.url || '/', `http://localhost:${PORT}`).pathname
  } catch {
    pathname = '/'
  }

  const filePath = resolveFile(pathname)
  const ext = extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  const isHashedAsset = filePath.includes(`${join(DIST_DIR, 'assets')}`)

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': isHashedAsset
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  })

  if (req.method === 'HEAD') {
    res.end()
    return
  }

  createReadStream(filePath).pipe(res)
})

server.listen(PORT, HOST, () => {
  console.log(`Charlie Control Room listening on http://localhost:${PORT}`)
})
