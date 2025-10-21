# MBSTU Research Gate

A social media platform for MBSTU (Mawlana Bhashani Science and Technology University) students and researchers to share research papers, articles, and collaborate.

## Features

- **User Registration & Authentication**: MBSTU email-based registration with email verification
- **Home Feed**: View all posts from the community (research articles, text, images)
- **My Account**: Personal dashboard to manage your own posts
- **Post Creation**: Share text, images, or research files
- **Social Interactions**: Like and comment on posts
- **Notifications**: Get notified when others interact with your posts
- **Search**: Search for posts and articles

## Tech Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer for file uploads
- Nodemailer for email verification
- CORS enabled

### Frontend
- React.js
- React Router for navigation
- Axios for API calls
- React Icons for UI icons

## Project Structure

```
Project - 2/
├── app.js                 # Main Express server
├── models/               # Database models
│   ├── User.js
│   ├── Post.js
│   └── Notification.js
├── routes/               # API routes
│   ├── auth.js          # Authentication routes
│   ├── post.js          # Post CRUD operations
│   ├── user.js          # User profile routes
│   ├── upload.js        # File upload routes
│   └── notification.js  # Notification routes
├── middleware/
│   └── auth.js          # JWT authentication middleware
├── uploads/             # Uploaded files directory
├── client/              # React frontend
│   ├── src/
│   │   ├── App.js       # Main App component
│   │   ├── pages/       # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── AccountPage.jsx
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── NotificationPage.jsx
│   │   │   ├── ProfileEdit.jsx
│   │   │   ├── Logout.jsx
│   │   │   └── Verify.js
│   │   └── components/  # Reusable components
│   └── public/
└── .env                 # Environment variables
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Gmail account for email verification

### Backend Setup

1. Clone the repository
2. Install backend dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mbstu-research-gate
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:3000
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
NODE_ENV=development
```

4. Start MongoDB service (if using local MongoDB)

5. Start the backend server:
```bash
npm start
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install frontend dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `GET /api/auth/verify/:token` - Verify email
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/my-posts` - Get user's posts
- `POST /api/posts/:postId/like` - Like/unlike post
- `POST /api/posts/:postId/comment` - Add comment
- `DELETE /api/posts/:postId` - Delete post

### User
- `PUT /api/user/profile` - Update profile
- `POST /api/user/upload` - Upload profile/cover photo

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## Usage

1. **Registration**: 
   - Click on "Registration" in the navigation
   - Enter your details with MBSTU email (@mbstu.ac.bd)
   - Check your email for verification link

2. **Login**:
   - Use your registered email and password
   - After login, you'll be redirected to the home page

3. **Create Posts**:
   - Click "What would you like to share today?" on home page
   - Or go to "My Account" to manage your posts
   - Choose post type: Text, Image, or File
   - Add content and submit

4. **Interact with Posts**:
   - Like posts by clicking the Like button
   - Comment on posts
   - Share posts with others

5. **Notifications**:
   - Click the notification bell to see interactions
   - Get notified when someone likes or comments on your posts

## Important Notes

- Only MBSTU email addresses (@mbstu.ac.bd) are allowed for registration
- Email verification is required before login
- JWT tokens expire after 7 days
- File upload limit is 10MB
- Supported image formats: JPG, PNG, GIF, WebP

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGO_URI in .env file
- For local MongoDB: `mongod` command

### Email Verification Not Working
- Enable "Less secure app access" in Gmail
- Or use App Password for 2FA enabled accounts
- Check EMAIL_USER and EMAIL_PASS in .env

### Port Already in Use
- Backend default: 5000
- Frontend default: 3000
- Change ports in .env or package.json if needed

## Future Enhancements

- Real-time notifications using WebSockets
- Advanced search with filters
- User following system
- Research paper categorization
- File preview for PDFs
- Mobile responsive design improvements
- Dark mode support

## License

This project is developed for educational purposes at MBSTU.

## Contributors

- MBSTU Web Programming Lab Students

## Support

For issues or questions, please contact the development team.
