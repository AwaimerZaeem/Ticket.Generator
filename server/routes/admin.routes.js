const express = require('express');
const router = express.Router();
const { createService, createCounter, getCounters, deleteService, deleteCounter } = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/services', protect, authorize('admin'), createService);
router.delete('/services/:id', protect, authorize('admin'), deleteService);

router.post('/counters', protect, authorize('admin'), createCounter);
router.delete('/counters/:id', protect, authorize('admin'), deleteCounter);
router.get('/counters', protect, authorize('admin', 'staff'), getCounters);

module.exports = router;
