# ✅ LiveKit Configuration for AWS Deployment (S3 + EC2)

## 🎯 Quick Answer: YES, LiveKit Works Perfectly on AWS!

**LiveKit is a cloud service** - it doesn't require AWS infrastructure. You just need to configure your API credentials on your EC2 server.

---

## 📋 How LiveKit Works with AWS

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR AWS DEPLOYMENT                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend (S3)          Backend (EC2)                   │
│  React App              Node.js Server                    │
│  ↓                      ↓                                │
│  Connects to            Generates tokens                 │
│  LiveKit Cloud          Connects to LiveKit Cloud       │
│  ↓                      ↓                                │
│         ┌───────────────────────────┐                    │
│         │   LiveKit Cloud Service   │                    │
│         │   (Hosted by LiveKit)    │                    │
│         │   wss://*.livekit.cloud  │                    │
│         └───────────────────────────┘                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Key Points:**
- ✅ LiveKit is a **cloud service** (like SendGrid, Cloudinary)
- ✅ No AWS infrastructure needed for LiveKit
- ✅ Works from anywhere (EC2, localhost, any server)
- ✅ Just needs API credentials in `.env` file

---

## 🚀 Step-by-Step Setup for AWS

### Step 1: Create LiveKit Account (5 minutes)

1. **Go to:** https://livekit.io
2. **Click:** "Sign Up" or "Get Started"
3. **Create account:** Free tier available (no credit card needed)
4. **Create a project:** Give it a name (e.g., "Fami Family App")

### Step 2: Get Your Credentials

After creating a project, you'll see:

```
API Key:     APIxxxxxxxxxxxxx
API Secret: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
WebSocket URL: wss://your-project.livekit.cloud
```

**Copy these values** - you'll need them in Step 3.

### Step 3: Add Credentials to EC2 Server

**On your EC2 instance** (via PuTTY or WinSCP):

```bash
# Navigate to your server directory
cd ~/fami-backend

# Edit .env file
nano .env
```

**Add these lines to your `.env` file:**

```env
# LiveKit Configuration
LIVEKIT_API_KEY=APIxxxxxxxxxxxxx
LIVEKIT_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
LIVEKIT_URL=wss://your-project.livekit.cloud
```

**Save:** Press `Ctrl+X`, then `Y`, then `Enter`

### Step 4: Restart Your Server

```bash
# Restart PM2 process
pm2 restart fami-backend

# Or if using different name:
pm2 restart fami-server

# Check logs to verify
pm2 logs fami-backend --lines 50
```

### Step 5: Test Video Calls

1. **Open your app** (from S3 bucket URL)
2. **Login** to your account
3. **Go to:** Video Calls section
4. **Create a room** with a name
5. **You should see:** Video call interface loads successfully!

---

## ✅ What Happens After Configuration

### Backend (EC2):
- ✅ Server reads `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` from `.env`
- ✅ When user creates video call, backend generates LiveKit token
- ✅ Token is sent to frontend
- ✅ Backend connects to LiveKit Cloud (no AWS needed)

### Frontend (S3):
- ✅ Frontend receives token from backend API
- ✅ Frontend connects to `LIVEKIT_URL` (LiveKit Cloud)
- ✅ Video/audio streams work through LiveKit's infrastructure
- ✅ No direct connection needed between S3 and EC2 for video

### LiveKit Cloud:
- ✅ Handles all WebRTC connections
- ✅ Manages video/audio streams
- ✅ Provides low-latency communication
- ✅ Works globally (not tied to AWS region)

---

## 🔧 Complete .env Example for EC2

Here's a complete `.env` file example for AWS deployment:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fami

# JWT
JWT_SECRET=your-super-secret-production-key-min-32-characters
JWT_EXPIRE=7d

# Frontend URL (S3 Bucket)
CLIENT_URL=http://your-bucket-name.s3-website-region.amazonaws.com

# SendGrid Email
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FROM_EMAIL=your-email@example.com

# Google Drive (if using)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://your-bucket-name.s3-website-region.amazonaws.com/auth/google/callback

# Cloudinary (if using)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# ✅ LiveKit Configuration (Add these!)
LIVEKIT_API_KEY=APIxxxxxxxxxxxxx
LIVEKIT_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
LIVEKIT_URL=wss://your-project.livekit.cloud
```

---

## 🌐 Network Requirements

### EC2 Security Group:
- ✅ **Port 5000** - Already open (for your backend API)
- ✅ **Port 443 (HTTPS)** - Already open (for frontend)
- ✅ **No additional ports needed** for LiveKit!

**Why?** LiveKit uses WebSocket connections (WSS) over HTTPS (port 443), which your frontend already uses.

### S3 Bucket:
- ✅ **No changes needed** - Frontend connects to LiveKit Cloud directly
- ✅ **CORS already configured** - For API calls to EC2

---

## 🧪 Testing Checklist

After configuration, test these:

- [ ] **Backend API responds:** `http://YOUR-EC2-IP:5000/api`
- [ ] **Frontend loads:** `http://YOUR-S3-BUCKET-URL`
- [ ] **Login works:** Can login to app
- [ ] **Video Calls page loads:** No "LiveKit not configured" error
- [ ] **Create room works:** Can create video call room
- [ ] **Camera access:** Browser requests camera/mic permission
- [ ] **Video displays:** Can see your own video feed
- [ ] **Join from another device:** Test with second browser/device

---

## 🆓 Free Tier Limits

LiveKit free tier includes:
- ✅ **10,000 participant minutes/month**
- ✅ **Unlimited rooms**
- ✅ **All features enabled**
- ✅ **Perfect for family use!**

**Example:** If you have 10 family members in a call for 1 hour = 10 × 60 = 600 minutes used.

---

## ❌ Common Issues & Solutions

### Issue 1: "LiveKit is not configured"
**Solution:**
- Check `.env` file has all 3 LiveKit variables
- Restart server: `pm2 restart fami-backend`
- Verify no typos in API key/secret

### Issue 2: "Failed to connect to room"
**Solution:**
- Verify `LIVEKIT_URL` is correct (starts with `wss://`)
- Check API key/secret are correct
- Verify LiveKit project is active in dashboard

### Issue 3: "Camera/Microphone not working"
**Solution:**
- Browser needs HTTPS (S3 static hosting uses HTTP)
- **Fix:** Use CloudFront with SSL certificate for HTTPS
- **See detailed guide:** `CLOUDFRONT_HTTPS_SETUP.md`
- Or test locally with HTTPS

### Issue 4: "Token generation failed"
**Solution:**
- Check backend logs: `pm2 logs fami-backend`
- Verify API key/secret format is correct
- Ensure user is authenticated (token endpoint requires login)

---

## 🔒 Security Best Practices

1. **Never commit `.env` to Git**
   - Already in `.gitignore` ✅

2. **Use strong API secrets**
   - LiveKit generates secure secrets automatically ✅

3. **Restrict CORS origins**
   - Only allow your S3 bucket URL ✅

4. **Use HTTPS in production**
   - Set up CloudFront with SSL certificate
   - Required for camera/mic access
   - **See:** `CLOUDFRONT_HTTPS_SETUP.md` for step-by-step guide

---

## 📊 Architecture Summary

```
User Browser (HTTPS)
    ↓
S3 Bucket (Frontend)
    ↓ (API calls)
EC2 Instance (Backend API)
    ↓ (generates token)
LiveKit Cloud (Video/Audio)
    ↑ (WebSocket connection)
User Browser (Direct connection)
```

**Key Insight:** LiveKit handles video/audio directly with users. Your EC2 server only generates authentication tokens. This means:
- ✅ Low latency (direct connection)
- ✅ No video data through your server
- ✅ Scales automatically
- ✅ Works globally

---

## ✅ Final Checklist

Before going live:

- [ ] LiveKit account created
- [ ] API credentials added to EC2 `.env`
- [ ] Server restarted (`pm2 restart`)
- [ ] Tested video call creation
- [ ] Tested joining from multiple devices
- [ ] Verified camera/mic permissions work
- [ ] HTTPS configured (CloudFront + SSL) for production
  - **See:** `CLOUDFRONT_HTTPS_SETUP.md` for setup instructions

---

## 🎉 Success!

Once configured, LiveKit will work seamlessly with your AWS deployment:
- ✅ **Frontend on S3** - Serves React app
- ✅ **Backend on EC2** - Generates LiveKit tokens
- ✅ **LiveKit Cloud** - Handles all video/audio

**No additional AWS services needed!** LiveKit is a managed cloud service, just like SendGrid or Cloudinary.

---

## 📚 Additional Resources

- **LiveKit Docs:** https://docs.livekit.io
- **LiveKit Dashboard:** https://cloud.livekit.io
- **Free Tier Info:** https://livekit.io/pricing
- **Support:** https://livekit.io/discord

---

**Last Updated:** January 2026  
**Status:** ✅ Ready for AWS Deployment
