# 🚀 Quick Deployment Guide

## Event Validation Error - FIXED ✅

**Problem:** `attendees.0.status: 'going' is not a valid enum value`

**Solution:** Updated Event model to use lowercase status values:
- `'Going'` → `'going'`
- `'Maybe'` → `'maybe'`
- `'Not Going'` → `'not-going'`
- `'Pending'` → `'pending'`

**File Changed:** `server/models/Event.js`

**Server restarted** - Event creation now works!

---

## AWS Deployment - Complete Guide Created ✅

### Architecture:
```
Frontend (React) → S3 Bucket
Backend (Node.js) → EC2 Instance
Database → MongoDB Atlas
```

### What Goes Where:

#### **S3 Bucket** (Frontend):
- All files from `client/build/` folder
- Upload via AWS Console or WinSCP
- Enable static website hosting
- Make bucket public

#### **EC2 Instance** (Backend):
- Upload via WinSCP to `/home/ubuntu/fami/server/`:
  - middleware/
  - models/
  - routes/
  - utils/
  - server.js
  - package.json
  - .env (create on server)
- Connect via PuTTY for commands
- Use PM2 to run Node.js server

#### **MongoDB Atlas** (Database):
- No files to upload
- Just use connection string in .env

---

## Quick Steps:

### 1. MongoDB Atlas (5 minutes)
1. Create free cluster at mongodb.com/cloud/atlas
2. Create database user
3. Whitelist all IPs (0.0.0.0/0)
4. Copy connection string

### 2. EC2 Instance (10 minutes)
1. Launch Ubuntu t2.micro instance
2. Download `.ppk` key file
3. Open ports: 22, 80, 443, 5000
4. Note public IP address

### 3. Connect with PuTTY (2 minutes)
1. Host: `ubuntu@YOUR_EC2_IP`
2. Load `.ppk` key file
3. Connect and install Node.js

### 4. Upload Backend with WinSCP (5 minutes)
1. Connect to EC2 with `.ppk` key
2. Upload server files to `/home/ubuntu/fami/server/`
3. Create .env file with MongoDB connection
4. Run: `npm install && pm2 start server.js`

### 5. S3 Bucket (5 minutes)
1. Create bucket
2. Enable static website hosting
3. Make public with bucket policy
4. Upload `client/build/` files

### 6. Update Frontend (2 minutes)
1. Edit `client/src/config/api.ts`
2. Set API_URL to `http://YOUR_EC2_IP:5000/api`
3. Run `npm run build`
4. Upload to S3

---

## Tools Needed:
- **PuTTY:** For SSH connection to EC2
- **WinSCP:** For file transfer to EC2
- **AWS Account:** For EC2 and S3
- **MongoDB Atlas:** For database

---

## Access URLs:
- **Frontend:** http://your-bucket.s3-website-region.amazonaws.com
- **Backend:** http://YOUR_EC2_IP:5000/api

---

## Cost:
- **Free Tier:** $0/month (first 12 months)
- **After:** ~$10-15/month

---

**See AWS_DEPLOYMENT_GUIDE.md for complete step-by-step instructions!**
