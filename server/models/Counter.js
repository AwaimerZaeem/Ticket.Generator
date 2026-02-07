const mongoose = require('mongoose');

const CounterSchema = new mongoose.Schema({
    name: { type: String, required: true }, // e.g., 'Counter 1'
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }], // Services this counter handles
    status: { type: String, enum: ['open', 'closed', 'break'], default: 'closed' },
    currentTicket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', default: null },
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
});

module.exports = mongoose.model('Counter', CounterSchema);
