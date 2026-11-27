import dotenv from 'dotenv'
dotenv.config()
import http from 'http'
import app from './app.js'
import connectDB from './config/db.js'
import { Server } from 'socket.io'
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET','POST'] } })
io.on('connection', socket => {
  socket.on('conversation:join', conversationId => socket.join(`conversation:${conversationId}`))
  socket.on('message:send', payload => {
    // TODO: authenticate socket, validate membership, persist message, then emit.
    if(payload?.conversationId && payload?.message) io.to(`conversation:${payload.conversationId}`).emit('message:new', payload)
  })
  socket.on('disconnect', () => {})
})
app.set('io', io)
const PORT = process.env.PORT || 5000
connectDB().then(() => server.listen(PORT, () => console.log(`Vintage Vault API running on ${PORT}`)))
