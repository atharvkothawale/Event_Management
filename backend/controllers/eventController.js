const Event = require('../models/Event');
const { uploadToLocal } = require('../utils/uploader');

exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, location, price, category } = req.body;
    if (!title || !description || !date || !location || !price || !category) {
      return res.status(400).json({ message: 'Missing fields' });
    }
    if (!req.file) return res.status(400).json({ message: 'Image is required' });

    const uploadResult = await uploadToLocal(req.file);

    const event = await Event.create({
      title,
      description,
      date,
      location,
      price,
      category,
      imageUrl: uploadResult.secure_url,
      createdBy: req.user.id,
    });

    return res.status(201).json({ message: 'Event created', event });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const { q, category, date } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: 'i' };
    if (category) filter.category = category;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }

    const events = await Event.find(filter).populate('createdBy', 'name');
    return res.status(200).json({ events });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    return res.status(200).json({ event });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (String(event.createdBy) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updates = (({ title, description, date, location, price, category }) => ({ title, description, date, location, price, category }))(req.body);
    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

    if (req.file) {
      const uploadResult = await uploadToLocal(req.file);
      updates.imageUrl = uploadResult.secure_url;
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, updates, { new: true }).populate('createdBy', 'name');
    return res.status(200).json({ message: 'Event updated', event: updated });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (String(event.createdBy) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await event.deleteOne();
    return res.status(200).json({ message: 'Event deleted' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
