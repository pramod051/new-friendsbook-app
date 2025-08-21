// MongoDB initialization script
db = db.getSiblingDB('friendbook');

// Create collections with indexes
db.createCollection('users');
db.createCollection('posts');
db.createCollection('messages');
db.createCollection('groups');
db.createCollection('events');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ firstName: 1, lastName: 1 });
db.users.createIndex({ friends: 1 });

db.posts.createIndex({ author: 1, createdAt: -1 });
db.posts.createIndex({ 'likes.user': 1 });
db.posts.createIndex({ 'comments.user': 1 });

db.messages.createIndex({ sender: 1, receiver: 1, createdAt: -1 });
db.messages.createIndex({ receiver: 1, isRead: 1 });

// Insert demo users
db.users.insertMany([
  {
    firstName: 'Demo',
    lastName: 'User',
    email: 'demo@friendbook.com',
    password: '$2a$10$8K1p/a0drtIIR4Nmxu0OKuY4WzKEn5ExcqpsxBLJ5OE8Q5OVeIg4W', // demo123
    profilePicture: '',
    coverPhoto: '',
    bio: 'Welcome to Friendbook! This is a demo account.',
    friends: [],
    friendRequests: [],
    sentFriendRequests: [],
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    firstName: 'Test',
    lastName: 'User',
    email: 'user@friendbook.com',
    password: '$2a$10$8K1p/a0drtIIR4Nmxu0OKuY4WzKEn5ExcqpsxBLJ5OE8Q5OVeIg4W', // user123
    profilePicture: '',
    coverPhoto: '',
    bio: 'Another demo account for testing.',
    friends: [],
    friendRequests: [],
    sentFriendRequests: [],
    isVerified: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print('Database initialized successfully with demo data!');
