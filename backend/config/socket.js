const { Server } = require('socket.io');

let io;
const users = new Map(); // userId -> socketId

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('register', (userId) => {
      users.set(userId, socket.id);
      socket.userId = userId;
      io.emit('presence_update', Array.from(users.keys()));
    });

    socket.on('view_record', ({ entity, id, userName }) => {
      socket.join(`${entity}_${id}`);
      socket.to(`${entity}_${id}`).emit('user_viewing', { id, userName });
    });

    socket.on('leave_record', ({ entity, id }) => {
      socket.leave(`${entity}_${id}`);
    });

    socket.on('disconnect', () => {
      if (socket.userId) {
        users.delete(socket.userId);
        io.emit('presence_update', Array.from(users.keys()));
      }
      console.log('User disconnected:', socket.id);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

const sendNotification = (userId, notification) => {
  const socketId = users.get(userId);
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  } else {
    // Broadcast if no specific user
    io.emit('notification', notification);
  }
};

module.exports = { initSocket, getIO, sendNotification };
