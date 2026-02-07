const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    prefix: { type: String, required: true, uppercase: true }, // e.g., 'A' for Accounts
    description: { type: String },
    category: { type: String, default: 'General' }, // e.g., 'Consultations', 'Diagnostics', 'Pharmacy'
    icon: { type: String, default: '🏥' }, // emoji or icon identifier
    estimatedServiceTime: { type: Number, default: 15 }, // minutes per patient
    averageWaitTime: { type: Number, default: 10 }, // in minutes
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Service', ServiceSchema);
