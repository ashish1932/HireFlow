const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getOffers, createOffer, sendOffer, acceptOffer, withdrawOffer } = require('../controllers/offerController');

router.get('/', protect, authorize('admin', 'manager'), getOffers);
router.post('/', protect, authorize('admin', 'manager'), createOffer);
router.put('/:id/send', protect, authorize('admin', 'manager'), sendOffer);
router.put('/:id/accept', protect, acceptOffer);
router.put('/:id/withdraw', protect, authorize('admin', 'manager'), withdrawOffer);

module.exports = router;