const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();

// Placeholder for pages functionality
router.get('/', auth, async (req, res) => {
  try {
    res.json({ message: 'Pages feature coming soon' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
