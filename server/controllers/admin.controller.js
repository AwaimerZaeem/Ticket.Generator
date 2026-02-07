const Service = require('../models/Service');
const Counter = require('../models/Counter');

// @desc    Create a Service
// @route   POST /api/admin/services
const createService = async (req, res) => {
    const { name, prefix, description, category, icon, estimatedServiceTime } = req.body;
    try {
        const service = await Service.create({
            name,
            prefix,
            description,
            category,
            icon,
            estimatedServiceTime
        });
        res.status(201).json(service);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a Counter
// @route   POST /api/admin/counters
const createCounter = async (req, res) => {
    const { name, serviceIds } = req.body;
    try {
        const counter = await Counter.create({
            name,
            services: serviceIds
        });
        res.status(201).json(counter);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all Counters
// @route   GET /api/admin/counters
const getCounters = async (req, res) => {
    try {
        const counters = await Counter.find({}).populate('services').populate('currentTicket');
        res.json(counters);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a Service
// @route   DELETE /api/admin/services/:id
const deleteService = async (req, res) => {
    const { id } = req.params;
    try {
        // Check if service is used in any counter
        const countersUsingService = await Counter.find({ services: id });

        if (countersUsingService.length > 0) {
            return res.status(400).json({
                message: `Cannot delete service. It is currently assigned to ${countersUsingService.length} counter(s).`,
                counters: countersUsingService.map(c => c.name)
            });
        }

        const service = await Service.findByIdAndDelete(id);

        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        res.json({ message: 'Service deleted successfully', service });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a Counter
// @route   DELETE /api/admin/counters/:id
const deleteCounter = async (req, res) => {
    const { id } = req.params;
    try {
        const counter = await Counter.findByIdAndDelete(id);

        if (!counter) {
            return res.status(404).json({ message: 'Counter not found' });
        }

        res.json({ message: 'Counter deleted successfully', counter });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createService, createCounter, getCounters, deleteService, deleteCounter };
