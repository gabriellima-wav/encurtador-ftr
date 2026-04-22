import { fastify } from 'fastify'
import { fastifyCors } from '@fastify/cors'
import { env } from './env.js'
import { createLinkRoute } from './routes/create-link-route.js'
import { deleteLinkRoute } from './routes/delete-link-route.js'
import { getLinkRoute } from './routes/get-link-route.js'
import { listLinksRoute } from './routes/list-links-route.js'
import { incrementAccessRoute } from './routes/increment-access-route.js'
import { exportLinksRoute } from './routes/export-links-route.js'

const server = fastify()

server.register(fastifyCors, {
  origin: '*',
})

server.register(createLinkRoute)
server.register(deleteLinkRoute)
server.register(getLinkRoute)
server.register(listLinksRoute)
server.register(incrementAccessRoute)
server.register(exportLinksRoute)

server.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log(`HTTP server running on port ${env.PORT}!`)
})
