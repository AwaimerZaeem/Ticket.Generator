const Ticket = require('../models/Ticket');
const Service = require('../models/Service');
const Counter = require('../models/Counter');

// @desc    Create a new ticket
// @route   POST /api/queue/ticket
// @access  Public/Private
const createTicket = async (req, res) => {
    const { serviceId, userId } = req.body;

    try {
        const service = await Service.findById(serviceId);
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        // Generate Ticket Number (e.g., A-101)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const count = await Ticket.countDocuments({
            serviceId,
            createdAt: { $gte: today }
        });

        const ticketNumber = `${service.prefix}-${100 + count + 1}`;

        const ticket = await Ticket.create({
            ticketNumber,
            serviceId,
            userId: userId || null,
            status: 'pending'
        });

        // Notify via Socket.io
        req.io.emit('queue_update', { serviceId, type: 'new_ticket' });

        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Queue Status for a Service
// @route   GET /api/queue/status/:serviceId
// @access  Public
const getQueueStatus = async (req, res) => {
    try {
        const { serviceId } = req.params;

        const pendingTickets = await Ticket.countDocuments({
            serviceId,
            status: 'pending'
        });

        const servingTicket = await Ticket.findOne({
            serviceId,
            status: 'serving'
        });

        // Estimate waiting time (simple logic: pending * avgTime / activeCounters)
        // For now, just pending * avgTime
        const service = await Service.findById(serviceId);
        const estimatedTime = pendingTickets * (service ? service.averageWaitTime : 10);

        res.json({
            serviceId,
            pendingCount: pendingTickets,
            currentlyServing: servingTicket ? servingTicket.ticketNumber : null,
            estimatedWaitTime: estimatedTime
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Call Next Ticket (For Counter Staff)
// @route   POST /api/queue/next
// @access  Private (Staff/Admin)
const callNextTicket = async (req, res) => {
    const { counterId } = req.body; // Or get from Staff profile

    try {
        const counter = await Counter.findById(counterId).populate('services');
        if (!counter) {
            return res.status(404).json({ message: 'Counter not found' });
        }

        // Find first pending ticket for any service this counter supports
        // Priority logic: can be enhanced. For now, FIFO across all supported services.
        const serviceIds = counter.services.map(s => s._id);

        const nextTicket = await Ticket.findOne({
            serviceId: { $in: serviceIds },
            status: 'pending'
        }).sort({ createdAt: 1 });

        if (!nextTicket) {
            return res.status(200).json({ message: 'No pending tickets' });
        }

        nextTicket.status = 'serving';
        nextTicket.assignedCounter = counter._id;
        nextTicket.calledAt = Date.now();
        await nextTicket.save();

        counter.currentTicket = nextTicket._id;
        counter.status = 'open'; // Ensure counter is open
        await counter.save();

        req.io.emit('queue_update', { serviceId: nextTicket.serviceId, type: 'status_change' });

        res.json(nextTicket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update Ticket Status (Complete/No-show)
// @route   PUT /api/queue/ticket/:id
// @access  Private (Staff/Admin)
const updateTicketStatus = async (req, res) => {
    const { status } = req.body; // completed, no-show
    const { id } = req.params;

    try {
        const ticket = await Ticket.findById(id);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        ticket.status = status;
        if (status === 'completed') {
            ticket.completedAt = Date.now();
        }
        await ticket.save();

        // Clear counter if it was serving this ticket
        const counter = await Counter.findOne({ currentTicket: ticket._id });
        if (counter) {
            counter.currentTicket = null;
            await counter.save();
        }

        req.io.emit('queue_update', { serviceId: ticket.serviceId, type: 'status_change' });

        res.json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getServices = async (req, res) => {
    try {
        const services = await Service.find({});
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getServicesByCategory = async (req, res) => {
    try {
        const services = await Service.find({});

        // Group by category
        const grouped = services.reduce((acc, service) => {
            if (!acc[service.category]) {
                acc[service.category] = [];
            }
            acc[service.category].push(service);
            return acc;
        }, {});

        res.json(grouped);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    createTicket,
    getQueueStatus,
    callNextTicket,
    updateTicketStatus,
    getServices,
    getServicesByCategory
};
