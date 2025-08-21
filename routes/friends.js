const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Send friend request
router.post('/request/:userId', auth, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user.id);

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.params.userId === req.user.id) {
      return res.status(400).json({ message: 'Cannot send friend request to yourself' });
    }

    // Check if already friends
    if (currentUser.friends.includes(req.params.userId)) {
      return res.status(400).json({ message: 'Already friends with this user' });
    }

    // Check if request already sent
    const existingRequest = targetUser.friendRequests.find(
      request => request.from.toString() === req.user.id
    );

    if (existingRequest) {
      return res.status(400).json({ message: 'Friend request already sent' });
    }

    // Add friend request
    targetUser.friendRequests.push({ from: req.user.id });
    currentUser.sentFriendRequests.push({ to: req.params.userId });

    await targetUser.save();
    await currentUser.save();

    // Create notification
    targetUser.notifications.push({
      type: 'friend_request',
      from: req.user.id,
      message: 'sent you a friend request'
    });
    await targetUser.save();

    res.json({ message: 'Friend request sent successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Accept friend request
router.post('/accept/:userId', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    const requesterUser = await User.findById(req.params.userId);

    if (!requesterUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find the friend request
    const requestIndex = currentUser.friendRequests.findIndex(
      request => request.from.toString() === req.params.userId
    );

    if (requestIndex === -1) {
      return res.status(400).json({ message: 'No friend request found from this user' });
    }

    // Add to friends list
    currentUser.friends.push(req.params.userId);
    requesterUser.friends.push(req.user.id);

    // Remove friend request
    currentUser.friendRequests.splice(requestIndex, 1);

    // Remove from sent requests
    const sentRequestIndex = requesterUser.sentFriendRequests.findIndex(
      request => request.to.toString() === req.user.id
    );
    if (sentRequestIndex > -1) {
      requesterUser.sentFriendRequests.splice(sentRequestIndex, 1);
    }

    await currentUser.save();
    await requesterUser.save();

    res.json({ message: 'Friend request accepted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Reject friend request
router.post('/reject/:userId', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    const requesterUser = await User.findById(req.params.userId);

    if (!requesterUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find and remove the friend request
    const requestIndex = currentUser.friendRequests.findIndex(
      request => request.from.toString() === req.params.userId
    );

    if (requestIndex === -1) {
      return res.status(400).json({ message: 'No friend request found from this user' });
    }

    currentUser.friendRequests.splice(requestIndex, 1);

    // Remove from sent requests
    const sentRequestIndex = requesterUser.sentFriendRequests.findIndex(
      request => request.to.toString() === req.user.id
    );
    if (sentRequestIndex > -1) {
      requesterUser.sentFriendRequests.splice(sentRequestIndex, 1);
    }

    await currentUser.save();
    await requesterUser.save();

    res.json({ message: 'Friend request rejected' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Remove friend
router.delete('/:userId', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    const friendUser = await User.findById(req.params.userId);

    if (!friendUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove from friends list
    currentUser.friends = currentUser.friends.filter(
      friendId => friendId.toString() !== req.params.userId
    );
    friendUser.friends = friendUser.friends.filter(
      friendId => friendId.toString() !== req.user.id
    );

    await currentUser.save();
    await friendUser.save();

    res.json({ message: 'Friend removed successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get friend requests
router.get('/requests', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('friendRequests.from', 'firstName lastName profilePicture');

    res.json(user.friendRequests);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get friends list
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('friends', 'firstName lastName profilePicture isOnline lastSeen');

    res.json(user.friends);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
