const { Server } = require('socket.io');

let io;

const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // Join test room
        socket.on('join-test', (testId) => {
            socket.join(`test-${testId}`);
            console.log(`User ${socket.id} joined test ${testId}`);
        });

        // Send message
        socket.on('send-message', (data) => {
            const { testId, message, sender, senderRole } = data;
            io.to(`test-${testId}`).emit('new-message', {
                message,
                sender,
                senderRole,
                timestamp: new Date()
            });
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};

module.exports = { initializeSocket, getIO };
