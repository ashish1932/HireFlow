import { io } from 'socket.io-client';

let socket;

export const initSocket = (userId) => {
  socket = io('http://localhost:5000');
  
  if (userId) {
    socket.emit('register', userId);
  }
  
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) socket.disconnect();
};
