# 🌟 Friendbook - Social Media Application

A comprehensive social media platform built with React, Node.js, Express, MongoDB, and Socket.io. Friendbook provides all the essential features of a modern social networking application with a beautiful, responsive design.

## ✨ Features

### 🔐 Authentication & Security
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting and security headers
- Input validation and sanitization

### 📱 Core Social Features
- **Posts & Feed**: Create, like, comment, and share posts
- **Real-time Messaging**: Chat with friends using Socket.io
- **Friends System**: Send/accept friend requests, manage friends
- **Groups**: Create and join groups, group discussions
- **Events**: Create and manage events, RSVP functionality
- **Stories**: Share temporary stories (coming soon)
- **Notifications**: Real-time notifications for interactions

### 🎨 User Interface
- Modern, responsive Material-UI design
- Facebook-inspired layout and styling
- Dark mode support
- Mobile-friendly interface
- Smooth animations and transitions
- Colorful and engaging design

### 📸 Media & Content
- Image and video uploads
- File sharing in messages
- Profile pictures and cover photos
- Media galleries
- Image compression and optimization

### 🔍 Discovery & Social
- User search functionality
- Friend suggestions
- Trending topics and hashtags
- People you may know
- Online status indicators

## 🚀 Technology Stack

### Frontend
- **React 18** - Modern React with hooks
- **Material-UI (MUI)** - Beautiful, accessible components
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Socket.io Client** - Real-time communication
- **Moment.js** - Date and time handling

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Tokens for authentication
- **Multer** - File upload handling
- **Bcrypt** - Password hashing

### DevOps & Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy and load balancing
- **Redis** - Session management and caching

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB
- Docker and Docker Compose (for containerized deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd friendbook-new
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Start MongoDB**
   ```bash
   # Using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   
   # Or use your local MongoDB installation
   mongod
   ```

6. **Start the development servers**
   ```bash
   # Terminal 1: Start backend server
   npm run dev
   
   # Terminal 2: Start React development server
   npm run client
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Docker Deployment

1. **Build and start all services**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   - Application: http://localhost
   - Direct backend: http://localhost:5000

3. **View logs**
   ```bash
   docker-compose logs -f friendbook-app
   ```

4. **Stop services**
   ```bash
   docker-compose down
   ```

## 📁 Project Structure

```
friendbook-new/
├── client/                 # React frontend application
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React contexts (Auth, Socket)
│   │   └── App.js         # Main App component
├── models/                # MongoDB schemas
├── routes/                # Express API routes
├── middleware/            # Custom middleware
├── uploads/               # File upload storage
├── server.js              # Express server entry point
├── docker-compose.yml     # Docker services configuration
├── Dockerfile             # Docker image configuration
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/friendbook
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:3000

# Optional: Cloudinary for image uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional: Email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Posts
- `GET /api/posts/feed` - Get user feed
- `POST /api/posts` - Create new post
- `POST /api/posts/:id/like` - Like/unlike post
- `POST /api/posts/:id/comment` - Comment on post
- `POST /api/posts/:id/share` - Share post

### Friends
- `GET /api/friends` - Get friends list
- `POST /api/friends/request/:userId` - Send friend request
- `POST /api/friends/accept/:userId` - Accept friend request
- `DELETE /api/friends/:userId` - Remove friend

### Messages
- `GET /api/messages/conversations` - Get conversations
- `GET /api/messages/conversation/:userId` - Get conversation with user
- `POST /api/messages` - Send message

## 🎨 Design Features

- **Modern UI**: Clean, Facebook-inspired design with Material-UI
- **Responsive**: Works perfectly on desktop, tablet, and mobile
- **Colorful**: Vibrant gradients and engaging visual elements
- **Animations**: Smooth transitions and hover effects
- **Accessibility**: WCAG compliant with proper ARIA labels
- **Dark Mode**: Automatic dark mode support based on system preference

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS protection
- Helmet.js security headers
- File upload restrictions
- XSS and injection protection

## 🚀 Performance Optimizations

- Image compression and optimization
- Lazy loading for posts and media
- Pagination for large datasets
- Database indexing for fast queries
- Redis caching for sessions
- Nginx reverse proxy with gzip compression
- CDN-ready static file serving

## 🧪 Demo Accounts

The application comes with pre-configured demo accounts:

- **Email**: demo@friendbook.com | **Password**: demo123
- **Email**: user@friendbook.com | **Password**: user123

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Material-UI for the beautiful component library
- Socket.io for real-time communication
- MongoDB for the flexible database
- React team for the amazing framework
- All the open-source contributors who made this possible

## 📞 Support

If you have any questions or need help with setup, please create an issue in the repository or contact the development team.

---

**Made with ❤️ by the Friendbook Team**

🌟 **Star this repository if you found it helpful!** 🌟
