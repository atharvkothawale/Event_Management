const router = require('express').Router();
const { auth, authorize } = require('../middleware/auth');
const { upload } = require('../utils/uploader');
const { createEvent, getEvents, getEventById, updateEvent, deleteEvent } = require('../controllers/eventController');

router.get('/', getEvents);
router.get('/:id', getEventById);

router.post('/', auth(true), authorize(['organizer', 'admin']), upload.single('image'), createEvent);
router.put('/:id', auth(true), authorize(['organizer', 'admin']), upload.single('image'), updateEvent);
router.delete('/:id', auth(true), authorize(['organizer', 'admin']), deleteEvent);

module.exports = router;
