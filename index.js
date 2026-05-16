import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import router from './router/index.js';
import Message from './models/Message.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" }
});

// Middleware
app.use(express.json());
app.use(cors());
app.use('/api', router);

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', (userId) => {
        if (!userId) {
            console.log('Join event: userId is missing');
            return;
        }
        socket.join(userId);
        console.log(`User ${userId} joined room`);
    });

    socket.on('send_message', async (data) => {
        try {
            const { senderId, receiverId, text } = data;

            if (!senderId || !receiverId || !text) {
                socket.emit('error', { message: "Missing required fields" });
                return;
            }

            const msg = await Message.create({
                sender: senderId,
                receiver: receiverId,
                text: text.trim()
            });

            io.to(receiverId).emit('new_message', msg);
            io.to(senderId).emit('new_message', msg);

            console.log(`Message sent from ${senderId} to ${receiverId}`);
        } catch (e) {
            console.error('Socket error:', e.message);
            socket.emit('error', { message: e.message });
        }
    });

    socket.on('mark_as_read', async (data) => {
        try {
            const { messageId } = data;
            await Message.findByIdAndUpdate(messageId, { isRead: true });
            socket.emit('message_read', { messageId });
        } catch (e) {
            console.error('Error marking message as read:', e.message);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const start = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        const PORT = process.env.PORT || 5000;
        httpServer.listen(PORT, () => {
            console.log(`✓ MESSENGER RUNNING ON PORT ${PORT}`);
        });
    } catch (e) {
        console.error('Server startup error:', e);
        process.exit(1);
    }
};

start();
