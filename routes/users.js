const express = require('express');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for profile uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/profiles/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// Get user profile
router.get('/:userId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password')
      .populate('friends', 'firstName lastName profilePicture')
      .populate('followers', 'firstName lastName profilePicture')
      .populate('following', 'firstName lastName profilePicture');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Update user profile
router.put('/profile', auth, upload.fields([
  { name: 'profilePicture', maxCount: 1 },
  { name: 'coverPhoto', maxCount: 1 }
]), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    const updateData = { ...req.body };
    
    // Handle file uploads
    if (req.files) {
      if (req.files.profilePicture) {
        updateData.profilePicture = `/uploads/profiles/${req.files.profilePicture[0].filename}`;
      }
      if (req.files.coverPhoto) {
        updateData.coverPhoto = `/uploads/profiles/${req.files.coverPhoto[0].filename}`;
      }
    }

    // Update user fields
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'password') {
        user[key] = updateData[key];
      }
    });

    await user.save();

    res.json({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profilePicture: user.profilePicture,
      coverPhoto: user.coverPhoto,
      bio: user.bio,
      location: user.location,
      work: user.work,
      education: user.education,
      relationship: user.relationship
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Search users
router.get('/search/:query', auth, async (req, res) => {
  try {
    const query = req.params.query;
    const users = await User.find({
      $or: [
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    })
    .select('firstName lastName profilePicture email isVerified')
    .limit(20);

    res.json(users);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get user suggestions
router.get('/suggestions/friends', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const friendIds = user.friends;
    friendIds.push(req.user.id);

    // Find users who are friends with current user's friends but not friends with current user
    const suggestions = await User.find({
      _id: { $nin: friendIds },
      friends: { $in: user.friends }
    })
    .select('firstName lastName profilePicture')
    .limit(10);

    res.json(suggestions);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
