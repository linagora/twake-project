import type { HttpServer } from './http.ts'

// The token travels in the Authorization header, never in a cookie, so
// credentials stay off.
// `https://*.example.com` allows exactly one label in place of the *.
export function allowOrigins(app: HttpServer, origins: readonly string[]) {
  const exact = new Set(origins.filter(origin => !origin.includes('*')))
  const wildcards = origins
    .filter(origin => origin.includes('*'))
    .map(origin => origin.split('*') as [string, string])
  const matches = (origin: string) =>
    exact.has(origin) ||
    wildcards.some(
      ([before, after]) =>
        origin.startsWith(before) &&
        origin.endsWith(after) &&
        /^[a-z0-9-]+$/i.test(origin.slice(before.length, -after.length))
    )
  const allowedOrigin = (origin: string | undefined) =>
    origin !== undefined && matches(origin) ? origin : null

  app.addHook('onRequest', (request, reply, done) => {
    reply.header('vary', 'Origin')
    const origin = allowedOrigin(request.headers.origin)
    if (origin) reply.header('access-control-allow-origin', origin)
    done()
  })

  app.options('/*', (request, reply) => {
    if (allowedOrigin(request.headers.origin)) {
      reply.headers({
        'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE',
        'access-control-allow-headers': 'Authorization, Content-Type',
        'access-control-max-age': '600'
      })
    }
    return reply.code(204).send()
  })
}
