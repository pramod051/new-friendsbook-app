const express = require('express');
const Event = require('../models/Event');
const auth = require('../middleware/auth');

const router = express.Router();

// Create an event
router.post('/', auth, async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user.id,
      attendees: [{
        user: req.user.id,
        status: 'going'
      }]
    };

    const event = new Event(eventData);
    await event.save();
    await event.populate('organizer', 'firstName lastName profilePicture');

    res.status(201).json(event);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get events
router.get('/', auth, async (req, res) => {
  try {
    const events = await Event.find({
      isActive: true,
      startDate: { $gte: new Date() }
    })
    .populate('organizer', 'firstName lastName profilePicture')
    .populate('attendees.user', 'firstName lastName profilePicture')
    .sort({ startDate: 1 });

    res.json(events);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
