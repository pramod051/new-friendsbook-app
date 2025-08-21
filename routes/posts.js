const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const Post = require('../models/Post');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/posts/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and videos are allowed'));
    }
  }
});

// Create a new post
router.post('/', auth, upload.array('media', 5), [
  body('content.text').optional().isLength({ max: 5000 }).withMessage('Post content too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, privacy, location, taggedUsers, type } = req.body;
    
    const postData = {
      author: req.user.id,
      content: {
        text: content?.text || ''
      },
      privacy: privacy || 'friends',
      type: type || 'text'
    };

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      const images = [];
      const videos = [];

      req.files.forEach(file => {
        const fileUrl = `/uploads/posts/${file.filename}`;
        if (file.mimetype.startsWith('image/')) {
          images.push({ url: fileUrl });
          postData.type = 'image';
        } else if (file.mimetype.startsWith('video/')) {
          videos.push({ url: fileUrl });
          postData.type = 'video';
        }
      });

      if (images.length > 0) {
        postData.content.images = images;
      }
      if (videos.length > 0) {
        postData.content.video = videos[0]; // Only one video per post
      }
    }

    // Handle location
    if (location) {
      postData.location = JSON.parse(location);
    }

    // Handle tagged users
    if (taggedUsers) {
      postData.taggedUsers = JSON.parse(taggedUsers);
    }

    const post = new Post(postData);
    await post.save();

    // Populate the post with author details
    await post.populate('author', 'firstName lastName profilePicture');
    await post.populate('taggedUsers', 'firstName lastName profilePicture');

    res.status(201).json(post);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get posts for feed
router.get('/feed', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id);
    const friendIds = user.friends;
    friendIds.push(req.user.id); // Include user's own posts

    const posts = await Post.find({
      author: { $in: friendIds },
      isDeleted: false,
      $or: [
        { privacy: 'public' },
        { privacy: 'friends', author: { $in: friendIds } },
        { privacy: 'private', author: req.user.id }
      ]
    })
    .populate('author', 'firstName lastName profilePicture isVerified')
    .populate('taggedUsers', 'firstName lastName profilePicture')
    .populate('likes.user', 'firstName lastName profilePicture')
    .populate('comments.user', 'firstName lastName profilePicture')
    .populate('comments.replies.user', 'firstName lastName profilePicture')
    .populate('shares.user', 'firstName lastName profilePicture')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json(posts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get user's posts
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({
      author: req.params.userId,
      isDeleted: false
    })
    .populate('author', 'firstName lastName profilePicture isVerified')
    .populate('taggedUsers', 'firstName lastName profilePicture')
    .populate('likes.user', 'firstName lastName profilePicture')
    .populate('comments.user', 'firstName lastName profilePicture')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json(posts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Like/Unlike a post
router.post('/:postId/like', auth, async (req, res) => {
  try {
    const { reactionType } = req.body; // like, love, haha, wow, sad, angry
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingLikeIndex = post.likes.findIndex(
      like => like.user.toString() === req.user.id
    );

    if (existingLikeIndex > -1) {
      // Update existing reaction or remove if same type
      if (post.likes[existingLikeIndex].type === reactionType) {
        post.likes.splice(existingLikeIndex, 1);
      } else {
        post.likes[existingLikeIndex].type = reactionType;
      }
    } else {
      // Add new reaction
      post.likes.push({
        user: req.user.id,
        type: reactionType || 'like'
      });
    }

    await post.save();

    // Create notification for post author
    if (post.author.toString() !== req.user.id) {
      const postAuthor = await User.findById(post.author);
      postAuthor.notifications.push({
        type: 'like',
        from: req.user.id,
        post: post._id,
        message: `reacted to your post`
      });
      await postAuthor.save();
    }

    res.json(post.likes);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Comment on a post
router.post('/:postId/comment', auth, [
  body('text').trim().isLength({ min: 1, max: 1000 }).withMessage('Comment text is required and must be less than 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { text, image } = req.body;
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const newComment = {
      user: req.user.id,
      text,
      image: image || ''
    };

    post.comments.push(newComment);
    await post.save();

    // Populate the new comment
    await post.populate('comments.user', 'firstName lastName profilePicture');

    // Create notification for post author
    if (post.author.toString() !== req.user.id) {
      const postAuthor = await User.findById(post.author);
      postAuthor.notifications.push({
        type: 'comment',
        from: req.user.id,
        post: post._id,
        message: `commented on your post`
      });
      await postAuthor.save();
    }

    res.json(post.comments[post.comments.length - 1]);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Share a post
router.post('/:postId/share', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const originalPost = await Post.findById(req.params.postId);

    if (!originalPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Create a new shared post
    const sharedPost = new Post({
      author: req.user.id,
      content: {
        text: text || ''
      },
      type: 'shared',
      originalPost: originalPost._id,
      privacy: 'friends'
    });

    await sharedPost.save();

    // Add to original post's shares
    originalPost.shares.push({
      user: req.user.id,
      text: text || ''
    });
    await originalPost.save();

    // Populate the shared post
    await sharedPost.populate('author', 'firstName lastName profilePicture');
    await sharedPost.populate('originalPost');

    res.status(201).json(sharedPost);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete a post
router.delete('/:postId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    post.isDeleted = true;
    await post.save();

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
