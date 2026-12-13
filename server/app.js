import Fastify from 'fastify'
import serveStatic from '@fastify/static'
import { fileURLToPath } from 'node:url'
import health from './routes/health.js'

export function createApp({ logger = false, serveWeb = true } = {}) {
  const app = Fastify({ logger })
  app.register(health, { prefix: '/study/api' })
  if (serveWeb) {
    app.get('/', (_, reply) => reply.redirect('/study/'))
    app.get('/study', (_, reply) => reply.redirect('/study/'))
    app.get('/study/math', (_, reply) => reply.redirect('/study/math/'))
    app.register(serveStatic, {
      root: fileURLToPath(new URL('../dist/', import.meta.url)),
      prefix: '/study/',
      wildcard: false
    })
  }
  return app
}
