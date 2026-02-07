const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    ticketNumber: { type: String, required: true }, // e.g., 'A-101'
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional (Guest vs Registered)
    status: {
        type: String,
        enum: ['pending', 'serving', 'completed', 'cancelled', 'no-show'],
        default: 'pending'
    },
    assignedCounter: { type: mongoose.Schema.Types.ObjectId, ref: 'Counter', default: null },
    createdAt: { type: Date, default: Date.now },
    calledAt: { type: Date },
    completedAt: { type: Date }
});

module.exports = mongoose.model('Ticket', TicketSchema);
