import { createApp } from './app.ts'

const app = createApp({ logger: true, serveWeb: process.env.API_ONLY !== '1' })
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await app.close()
    process.exit(0)
  })
}
await app.listen({
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT || 3100)
})
