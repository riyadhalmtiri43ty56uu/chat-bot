import { Server } from "socket.io";

let io: Server;

// دالة لتعيين مرجع الـ io (نستدعيها مرة واحدة في server.ts)
export const setIO = (serverIO: Server) => {
  io = serverIO;
};

// دالة للحصول على io من أي مكان
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized!");
  }
  return io;
};
