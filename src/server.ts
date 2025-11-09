import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

const PORT = process.env.PORT || 5000;

io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);
    socket.on("message:send", (data) => {
        console.log(`${data.from}->${data.to}: ${data.text}`);
        io.to(data.to).emit("message:recv", data);
    });
    socket.on("disconnect", () => {
        console.log(`Client disconnected: ${socket.id}`);
    })
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
