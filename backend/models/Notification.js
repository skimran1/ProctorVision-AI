const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    sender: { type: String, default: 'HR' }, // 'HR' or 'System'
    message: { type: String, required: true },
    type: { type: String, enum: ['info', 'alert', 'success'], default: 'info' },
    isRead: { type: Boolean, default: false },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
