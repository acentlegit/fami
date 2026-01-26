# 🚀 Quick Start Guide - Family Application

Get your Family Application up and running in 5 minutes!

## ⚡ Super Quick Setup (For Developers)

```bash
# 1. Install MongoDB (if not installed)
# Download from: https://www.mongodb.com/try/download/community

# 2. Clone or navigate to the project
cd family-app

# 3. Install all dependencies
npm run install-all

# 4. Setup environment files
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and other settings

cd ../client
cp .env.example .env
# Edit .env with API URL

# 5. Start MongoDB
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# 6. Run the application (from root directory)
cd ..
npm run dev
```

That's it! Open http://localhost:3000 🎉

## 📋 Detailed Step-by-Step

### Step 1: Prerequisites Check

Make sure you have:
- ✅ Node.js v16+ installed (`node --version`)
- ✅ npm installed (`npm --version`)
- ✅ MongoDB installed or MongoDB Atlas account

### Step 2: Backend Configuration

1. **Navigate to server:**
   ```bash
   cd family-app/server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

4. **Edit .env file** (minimum required):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/family-app
   JWT_SECRET=your_secret_key_here_change_this
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:3000
   ```

5. **Start backend:**
   ```bash
   npm run dev
   ```

   ✅ Success message: "MongoDB Connected" and "Server running on port 5000"

### Step 3: Frontend Configuration

1. **Open new terminal, navigate to client:**
   ```bash
   cd family-app/client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

4. **Edit .env file:**
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. **Start frontend:**
   ```bash
   npm start
   ```

   ✅ Browser opens at http://localhost:3000

## 🎯 First Steps in the App

### 1. Register Your Account
- Click "Sign Up"
- Enter your details
- Click "Create Account"

### 2. Create Your First Family
- Click "Create Family" button
- Enter family name (e.g., "Smith Family")
- Add description (optional)
- Click "Create"

### 3. Add Family Members
- Go to "Manage Members"
- Click "Add Member"
- Enter email address
- Click "Send Invitation"

### 4. Upload Family Tree
- Go to "Family Tree"
- Click "Download Template"
- Fill Excel with family data
- Click "Upload Excel"
- Review data and click "Import Members"

### 5. Create a Memory
- Go to "Family Memories"
- Click "Add Memory"
- Upload photos
- Add title and description
- Click "Create"

## 🔧 Optional: Cloudinary Setup (for Image Uploads)

1. **Create account:** https://cloudinary.com/
2. **Get credentials** from Dashboard
3. **Add to server/.env:**
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

## 📧 Optional: Email Setup (for Invitations)

### Using Gmail:

1. **Enable 2FA** on Google Account
2. **Generate App Password:**
   - Google Account → Security → 2-Step Verification → App passwords
3. **Add to server/.env:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_16_char_app_password
   ```

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:**
```bash
# Start MongoDB
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Issue: Port 5000 Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in server/.env to 5001 or kill the process:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Issue: Module Not Found
```
Error: Cannot find module 'express'
```
**Solution:**
```bash
# In server directory
npm install

# In client directory
npm install
```

### Issue: CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:** Make sure:
1. Backend is running on port 5000
2. CLIENT_URL in server/.env is http://localhost:3000
3. REACT_APP_API_URL in client/.env is http://localhost:5000/api

## 📱 Testing Checklist

After setup, test these features:

- [ ] Register new account
- [ ] Login with credentials
- [ ] Create a family
- [ ] View family dashboard
- [ ] Add a member
- [ ] Upload family tree Excel
- [ ] Create a memory
- [ ] Upload photos
- [ ] Like a memory
- [ ] Comment on memory
- [ ] Create an event
- [ ] RSVP to event
- [ ] Browse media gallery
- [ ] Update profile settings
- [ ] Start video call

## 🎨 UI Preview

Your app should look like this:

- **Sidebar:** Blue gradient (#0EA5E9 → #2563EB)
- **Background:** Light gray (#F8FAFC)
- **Cards:** White with subtle shadows
- **Buttons:** Blue (#2563EB)
- **Icons:** React Icons throughout

## 📚 Next Steps

1. **Read FEATURES.md** - See all available features
2. **Read SETUP.md** - Detailed setup guide
3. **Read README.md** - Complete documentation
4. **Customize** - Modify colors, add features
5. **Deploy** - Deploy to production

## 🆘 Need Help?

1. Check console for errors (F12 in browser)
2. Verify all environment variables
3. Ensure MongoDB is running
4. Check both backend and frontend are running
5. Review error messages carefully

## 🎉 Success!

If you see the login page at http://localhost:3000 with the blue gradient sidebar design, you're all set!

**Welcome to your Family Application!** 👨‍👩‍👧‍👦

---

## 🚀 Production Deployment

### Backend (Railway/Heroku)
```bash
# Set environment variables in dashboard
# Deploy from Git repository
```

### Frontend (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy build folder
# Set REACT_APP_API_URL to production backend URL
```

## 📊 Project Structure

```
family-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context
│   │   ├── config/        # Configuration
│   │   └── styles/        # Styles and colors
│   └── package.json
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   ├── utils/            # Utility functions
│   └── server.js         # Entry point
├── README.md             # Main documentation
├── SETUP.md              # Detailed setup guide
├── FEATURES.md           # Feature list
└── QUICKSTART.md         # This file
```

Happy coding! 🎊
