
import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app.js';
import { Server } from 'socket.io';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  },
  transports: ['websocket']
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('conversation:join', (conversationId) => {
    socket.join(`conversation:${conversationId}`);
  });

  socket.on('message:send', (payload) => {
    if (payload?.conversationId && payload?.message) {
      io.to(`conversation:${payload.conversationId}`)
        .emit('message:new', payload);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.set('io', io);
// Local development server
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;

  server.listen(PORT, () => {
    console.log(`Vintage Vault API running on ${PORT}`);
  });
}

// Export server for Vercel

// Vercel uses the exported HTTP server.
// Do not call server.listen() here.
export default server;
