const express = require('express');
const Group = require('../models/Group');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a group
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, privacy, category } = req.body;

    const group = new Group({
      name,
      description,
      privacy: privacy || 'closed',
      category: category || 'general',
      admin: req.user.id,
      members: [{
        user: req.user.id,
        role: 'admin'
      }]
    });

    await group.save();
    await group.populate('admin', 'firstName lastName profilePicture');

    res.status(201).json(group);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get user's groups
router.get('/my-groups', auth, async (req, res) => {
  try {
    const groups = await Group.find({
      'members.user': req.user.id,
      isActive: true
    })
    .populate('admin', 'firstName lastName profilePicture')
    .populate('members.user', 'firstName lastName profilePicture')
    .sort({ createdAt: -1 });

    res.json(groups);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Join a group
router.post('/:groupId/join', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const isMember = group.members.some(member => member.user.toString() === req.user.id);
    if (isMember) {
      return res.status(400).json({ message: 'Already a member of this group' });
    }

    if (group.privacy === 'public') {
      group.members.push({ user: req.user.id });
      await group.save();
      res.json({ message: 'Joined group successfully' });
    } else {
      const hasRequest = group.pendingRequests.some(request => request.user.toString() === req.user.id);
      if (hasRequest) {
        return res.status(400).json({ message: 'Join request already sent' });
      }

      group.pendingRequests.push({ user: req.user.id });
      await group.save();
      res.json({ message: 'Join request sent' });
    }
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
