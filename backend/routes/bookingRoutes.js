const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { createBooking, getMyBookings, getOrganizerBookings, updateBookingStatus } = require('../controllers/bookingController');

router.post('/', auth(true), createBooking);
router.get('/me', auth(true), getMyBookings);
router.get('/organizer', auth(true), getOrganizerBookings);
router.put('/:bookingId/status', auth(true), updateBookingStatus);

module.exports = router;
