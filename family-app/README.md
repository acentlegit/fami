# 👨‍👩‍👧‍👦 Fami - Family Management Application

A full-stack family management application built with React, Node.js, and MongoDB. Connect with your family, manage members, build family trees, share memories, and stay connected through events and video calls.

---

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [Production Deployment](#-production-deployment)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

- ✅ **User Authentication** - Secure register/login with JWT
- ✅ **Family Management** - Create and manage multiple families
- ✅ **Member Management** - Add, edit, and organize family members
- ✅ **Family Tree Builder** - Visual family tree with relationships
- ✅ **Family Memories** - Share photos, videos, and stories
- ✅ **Media Gallery** - Organized photo and video galleries with S3 storage
- ✅ **Family Events & Calendar** - Plan and track family events
- ✅ **Video Calls** - Real-time video calls using LiveKit
- ✅ **Notifications** - Real-time notifications system
- ✅ **Admin Panel** - Administrative controls
- ✅ **Google Drive Integration** - Optional cloud storage for photos
- ✅ **AWS S3 Storage** - Scalable media storage with folder organization
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

---

## 📦 Prerequisites

- **Node.js** v16+ ([Download](https://nodejs.org/))
- **MongoDB** v4.4+ ([Download](https://www.mongodb.com/try/download/community)) OR MongoDB Atlas
- **npm** or **yarn**
- **AWS Account** (for S3 storage - optional)

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# From root directory
npm run install-all
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
# Edit .env with your configuration
```

**Minimum required in `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fami
JWT_SECRET=your-secret-key-change-this
CLIENT_URL=http://localhost:3000
```

### 3. Start MongoDB

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 4. Run the Application

```bash
# From root directory
npm run dev
```

**Access:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000/api

---

## 📁 Project Structure

```
family-app/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── config/        # API configuration
│   │   ├── context/       # React Context
│   │   └── styles/        # Styles
│   ├── public/            # Static assets
│   └── build/             # Production build
│
├── server/                # Node.js Backend
│   ├── routes/            # API routes
│   ├── models/            # MongoDB models
│   ├── middleware/        # Express middleware
│   ├── utils/             # Utilities (S3, email, etc.)
│   ├── uploads/           # Local file storage
│   └── server.js          # Main server
│
├── docs/                  # Documentation
└── README.md              # This file
```

See `PROJECT_STRUCTURE.md` for detailed structure.

---

## ⚙️ Configuration

### Backend Environment Variables (`server/.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/fami
# OR MongoDB Atlas:
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fami

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# Client
CLIENT_URL=http://localhost:3000
BASE_URL=http://localhost:5000

# Email (SendGrid)
SENDGRID_API_KEY=SG.your_api_key
FROM_EMAIL=noreply@yourdomain.com

# AWS S3 Storage (Optional - for media uploads)
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1

# LiveKit (Optional - for video calls)
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
LIVEKIT_URL=wss://your-server.livekit.cloud

# Google Drive (Optional - for photo storage)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
```

### Frontend Configuration (`client/.env`)

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🏃 Running the Application

### Development Mode

```bash
# Start both frontend and backend
npm run dev
```

### Production Build

```bash
# Build frontend
cd client
npm run build

# Start backend
cd server
NODE_ENV=production npm start
```

### Available Scripts

```bash
npm run install-all    # Install all dependencies
npm run dev            # Start development servers
npm run build          # Build frontend for production
npm run server         # Start backend only
npm run client         # Start frontend only
```

---

## 🚀 Production Deployment

### Current Production Setup

- **Frontend:** AWS S3 + CloudFront
  - URL: http://fami-app.s3-website-us-east-1.amazonaws.com
  
- **Backend:** AWS EC2
  - URL: http://100.31.88.16:5000
  - Process Manager: PM2

- **Database:** MongoDB Atlas
  - Cluster: cluster0.rn8k391.mongodb.net

- **Media Storage:** AWS S3
  - Bucket: fami-app-media (or your configured bucket)
  - Structure: `uploads/[FamilyName]/[EventName]/filename.ext`

### Frontend Deployment (S3)

```bash
# 1. Build the application
cd client
npm run build

# 2. Upload to S3
aws s3 sync build/ s3://fami-app/ --delete

# 3. Invalidate CloudFront cache (if using CloudFront)
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

### Backend Deployment (EC2)

```bash
# 1. SSH into EC2
ssh ubuntu@100.31.88.16

# 2. Navigate to app directory
cd ~/

# 3. Update code (if using git)
git pull origin main

# 4. Install dependencies
npm install

# 5. Update environment variables
nano .env

# 6. Restart with PM2
pm2 restart fami-api --update-env
pm2 save

# 7. Check logs
pm2 logs fami-api --lines 50
```

### S3 Media Storage Setup

**1. Create S3 Bucket:**
```bash
aws s3 mb s3://fami-app-media --region us-east-1
```

**2. Configure Bucket Policy (for public read):**
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::fami-app-media/*"
  }]
}
```

**3. Enable CORS:**
```json
[{
  "AllowedHeaders": ["*"],
  "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
  "AllowedOrigins": ["*"],
  "ExposeHeaders": ["ETag"]
}]
```

**4. Disable Block Public Access:**
- Go to S3 Console → Bucket → Permissions
- Edit "Block public access" → Uncheck all → Save

**5. Update `.env` on EC2:**
```env
AWS_ACCESS_KEY_ID=AKIA...your-real-key
AWS_SECRET_ACCESS_KEY=wJal...your-real-secret
AWS_S3_BUCKET=fami-app-media
AWS_REGION=us-east-1
```

**6. Restart server:**
```bash
pm2 restart fami-api --update-env
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed

**Error:** `MongoDB Connection Error`

**Solutions:**
- Verify MongoDB is running: `mongosh --eval "db.version()"`
- Check connection string in `.env`
- For Atlas: Whitelist your IP (0.0.0.0/0 for development)
- Test connection: `mongosh "your-connection-string"`

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::5000`

**Solutions:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/macOS
lsof -ti:5000 | xargs kill -9

# Or change PORT in .env
PORT=5001
```

### S3 Upload Errors

**Error:** `The bucket does not allow ACLs`

**Solution:** The code has been updated to not use ACLs. Ensure:
1. Bucket policy allows public read (see S3 setup above)
2. Block public access is disabled
3. CORS is configured
4. Credentials in `.env` are correct

**Error:** `InvalidAccessKeyId`

**Solution:**
- Verify AWS credentials are real (not placeholders)
- Check IAM user has S3 permissions
- Restart server after updating credentials: `pm2 restart fami-api --update-env`

### Frontend Build Errors

**Error:** TypeScript or build errors

**Solutions:**
```bash
# Clear cache and reinstall
cd client
rm -rf node_modules package-lock.json
npm install

# Check for TypeScript errors
npx tsc --noEmit
```

### PM2 Issues on EC2

**Server not starting:**
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs fami-api --lines 50

# Restart with fresh environment
pm2 stop fami-api
pm2 delete fami-api
pm2 start server.js --name fami-api --update-env
pm2 save
```

---

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Families
- `GET /api/families` - Get user's families
- `POST /api/families` - Create family
- `PUT /api/families/:id` - Update family
- `DELETE /api/families/:id` - Delete family

### Members
- `GET /api/members/:familyId` - Get family members
- `POST /api/members` - Add member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member

### Media
- `GET /api/media/:familyId` - Get family media
- `POST /api/media/:familyId` - Upload media (supports S3)
- `DELETE /api/media/:id` - Delete media

### Memories
- `GET /api/memories/:familyId` - Get memories
- `POST /api/memories` - Create memory (with image upload)
- `PUT /api/memories/:id` - Update memory
- `DELETE /api/memories/:id` - Delete memory

### Events
- `GET /api/events/:familyId` - Get events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Health Check
- `GET /api/health` - Server health status

---

## 🛠️ Technology Stack

**Frontend:**
- React 19 + TypeScript
- React Router
- Axios
- LiveKit (Video)
- React Icons

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer (File uploads)
- AWS SDK (S3)
- Socket.IO (Real-time)

**Services:**
- MongoDB Atlas (Database)
- AWS S3 (Media storage)
- AWS EC2 (Backend hosting)
- SendGrid (Email)
- LiveKit (Video calls)
- Google Drive (Optional)

---

## 🎯 Quick Reference

| Command | Description |
|---------|-------------|
| `npm run install-all` | Install dependencies |
| `npm run dev` | Start development |
| `npm run build` | Build for production |
| `pm2 restart fami-api --update-env` | Restart on EC2 |
| `pm2 logs fami-api` | View server logs |

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Local frontend |
| http://localhost:5000/api | Local backend |
| http://fami-app.s3-website-us-east-1.amazonaws.com | Production frontend |
| http://100.31.88.16:5000 | Production backend |

---

## 📄 License

MIT License

---

**Status:** ✅ Production Ready  
**Last Updated:** February 2026  
**Version:** 1.0.0
