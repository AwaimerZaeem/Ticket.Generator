const express = require('express');
const router = express.Router();
const {
    createTicket,
    getQueueStatus,
    callNextTicket,
    updateTicketStatus,
    getServices,
    getServicesByCategory
} = require('../controllers/queue.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/services', getServices);
router.get('/services/categories', getServicesByCategory);
router.post('/ticket', createTicket);
router.get('/status/:serviceId', getQueueStatus);

// Staff routes
router.post('/next', protect, authorize('admin', 'staff'), callNextTicket);
router.put('/ticket/:id', protect, authorize('admin', 'staff'), updateTicketStatus);

module.exports = router;
