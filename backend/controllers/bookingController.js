const Booking = require('../models/Booking');
const Event = require('../models/Event');

exports.createBooking = async (req, res) => {
  try {
    const { eventId, numberOfTickets, message } = req.body;
    if (!eventId || !numberOfTickets) return res.status(400).json({ message: 'Missing fields' });
    
    const booking = await Booking.create({ 
      userId: req.user.id, 
      eventId, 
      numberOfTickets,
      message: message || '',
      status: 'pending'
    });
    
    return res.status(201).json({ 
      message: 'Booking request sent to organizer. You will be notified once approved.', 
      booking 
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate('eventId')
      .populate('userId', 'name email');
    return res.status(200).json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Get bookings for organizer's events
exports.getOrganizerBookings = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user.id });
    const eventIds = events.map(event => event._id);
    
    const bookings = await Booking.find({ eventId: { $in: eventIds } })
      .populate('eventId', 'title')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    
    return res.status(200).json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// Update booking status (confirm/cancel)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, organizerResponse } = req.body;
    
    if (!['confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const booking = await Booking.findById(bookingId)
      .populate('eventId', 'createdBy')
      .populate('userId', 'name email');
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    // Check if user is the organizer of this event
    if (String(booking.eventId.createdBy) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    booking.status = status;
    booking.organizerResponse = organizerResponse || '';
    await booking.save();
    
    return res.status(200).json({ 
      message: `Booking ${status} successfully`, 
      booking 
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
