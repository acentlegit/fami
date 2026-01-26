# Family Application - Complete Setup Guide

## 🚀 Quick Start

This guide will help you set up and run the Family Application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **npm** or **yarn** package manager
- **Git** (optional, for version control)

## Step 1: MongoDB Setup

### Option A: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/family-app`)

## Step 2: Backend Setup

1. Navigate to the server directory:
   ```bash
   cd family-app/server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   # Windows
   copy .env.example .env
   
   # macOS/Linux
   cp .env.example .env
   ```

4. Edit `.env` file with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/family-app
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=7d

   # Cloudinary (for image uploads)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   # Email (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password

   CLIENT_URL=http://localhost:3000
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

   You should see:
   ```
   ✅ MongoDB Connected
   🚀 Server running on port 5000
   ```

## Step 3: Frontend Setup

1. Open a new terminal and navigate to the client directory:
   ```bash
   cd family-app/client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   # Windows
   copy .env.example .env
   
   # macOS/Linux
   cp .env.example .env
   ```

4. Edit `.env` file:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. Start the frontend development server:
   ```bash
   npm start
   ```

   The application will open at `http://localhost:3000`

## Step 4: Cloudinary Setup (for Image Uploads)

1. Create a free account at [Cloudinary](https://cloudinary.com/)
2. Go to Dashboard
3. Copy your:
   - Cloud Name
   - API Key
   - API Secret
4. Add these to your backend `.env` file

## Step 5: Email Setup (for Invitations)

### Using Gmail:

1. Enable 2-Factor Authentication on your Google Account
2. Generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password
3. Use this app password in your `.env` file

## 🎯 Testing the Application

1. **Register a new account:**
   - Go to `http://localhost:3000/register`
   - Fill in your details
   - Click "Create Account"

2. **Create a family:**
   - After login, click "Create Family"
   - Enter family name and description
   - Click "Create"

3. **Add members:**
   - Go to "Manage Members"
   - Click "Add Member"
   - Enter email and send invitation

4. **Upload family tree:**
   - Go to "Family Tree"
   - Download the Excel template
   - Fill it with family member data
   - Upload the file

5. **Create memories:**
   - Go to "Family Memories"
   - Click "Add Memory"
   - Upload photos and add description

## 📱 Features to Test

### ✅ Authentication
- [x] User registration
- [x] User login
- [x] JWT token authentication
- [x] Protected routes

### ✅ Family Management
- [x] Create family
- [x] View families
- [x] Update family details
- [x] Delete family

### ✅ Member Management
- [x] View members
- [x] Add members via invitation
- [x] Update member roles
- [x] Remove members
- [x] Upload members via Excel

### ✅ Family Tree
- [x] Upload Excel file
- [x] Upload tree image
- [x] View uploaded data
- [x] Import members

### ✅ Memories
- [x] Create memories
- [x] Upload photos/videos
- [x] Like memories
- [x] Comment on memories
- [x] View all memories

### ✅ Media Gallery
- [x] View all media
- [x] Filter by type (photos/videos)
- [x] Download media

### ✅ Events
- [x] Create events
- [x] RSVP to events
- [x] View event details
- [x] Virtual event support

### ✅ Video Calls
- [x] Start video call
- [x] Join call room
- [x] Call controls

### ✅ Settings
- [x] Update profile
- [x] Notification preferences
- [x] Privacy settings
- [x] Change password

## 🎨 UI Features

- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Gradient sidebar with icons
- ✅ Color scheme matching specifications
- ✅ Smooth animations and transitions
- ✅ Loading states
- ✅ Error handling
- ✅ Toast notifications

## 🔧 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Make sure MongoDB is running. Start it with:
```bash
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change the PORT in your `.env` file or kill the process using that port.

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:** Make sure your backend is running and the CLIENT_URL in backend `.env` matches your frontend URL.

### Module Not Found
```
Error: Cannot find module 'express'
```
**Solution:** Run `npm install` in the respective directory (server or client).

## 📦 Production Deployment

### Backend (Heroku/Railway)

1. Create a new app on Heroku or Railway
2. Set environment variables
3. Deploy from Git:
   ```bash
   git push heroku main
   ```

### Frontend (Vercel/Netlify)

1. Build the project:
   ```bash
   cd client
   npm run build
   ```

2. Deploy the `build` folder to Vercel or Netlify
3. Set environment variable:
   ```
   REACT_APP_API_URL=https://your-backend-url.com/api
   ```

## 🔐 Security Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Use environment variables for all sensitive data
- [ ] Enable HTTPS in production
- [ ] Set up proper CORS configuration
- [ ] Use strong passwords
- [ ] Enable rate limiting
- [ ] Validate all user inputs
- [ ] Sanitize data before storing

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [MongoDB Manual](https://docs.mongodb.com/)
- [Socket.IO Documentation](https://socket.io/docs/)
- [Cloudinary Documentation](https://cloudinary.com/documentation)

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure all services (MongoDB, backend, frontend) are running
4. Check the troubleshooting section above

## 🎉 Success!

If everything is set up correctly, you should now have a fully functional Family Application running locally!

Visit `http://localhost:3000` and start managing your family network! 👨‍👩‍👧‍👦
