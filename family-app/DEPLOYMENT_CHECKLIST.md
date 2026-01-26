# ✅ Deployment Checklist - AWS EC2 + S3

## 📋 Pre-Deployment

### **1. Update Frontend Config**
- [ ] Open: `client/public/config.js`
- [ ] Verify: `window.REACT_APP_API_URL = 'http://34.229.219.184:5000/api';`
- [ ] Save file

### **2. Build Frontend**
```bash
cd family-app/client
npm run build
```
- [ ] Build completes successfully
- [ ] `build/` folder created

### **3. Update Backend .env**
- [ ] Open: `server/.env`
- [ ] Update `CLIENT_URL=http://fami-live.s3-website-us-east-1.amazonaws.com`
- [ ] Update `GOOGLE_REDIRECT_URI=http://fami-live.s3-website-us-east-1.amazonaws.com/auth/google/callback`
- [ ] Verify all other values are correct
- [ ] Save file

### **4. Google Cloud Console**
- [ ] Add redirect URI: `http://fami-live.s3-website-us-east-1.amazonaws.com/auth/google/callback`
- [ ] Save changes
- [ ] Wait 2-5 minutes

---

## 📤 Upload to EC2 (Backend)

### **Using WinSCP:**

**Connection:**
- [ ] Host: `34.229.219.184`
- [ ] Port: `22`
- [ ] User: `ec2-user` (or `ubuntu`)
- [ ] Connected successfully

**Upload Files:**
- [ ] `server.js`
- [ ] `package.json`
- [ ] `.env` (with production values)
- [ ] `routes/` folder (all files)
- [ ] `utils/` folder (all files, including `googleDrive.js`)
- [ ] `models/` folder
- [ ] `middleware/` folder
- [ ] Other server files

**NOT Upload:**
- [ ] `node_modules/` (skip)
- [ ] `.git/` (skip)

---

## 📤 Upload to S3 (Frontend)

### **Using AWS Console:**

**Build Folder Contents:**
- [ ] All files from `client/build/` folder
- [ ] `index.html`
- [ ] `static/` folder (css and js)
- [ ] `config.js` (with EC2 IP)
- [ ] All other build files

**Upload Method:**
- [ ] Go to AWS S3 Console
- [ ] Select bucket: `fami-live`
- [ ] Upload all files from `build/` folder
- [ ] Set permissions (public read for static files)

---

## 🔌 Setup on EC2 (PuTTY)

### **Connect:**
- [ ] Open PuTTY
- [ ] Host: `34.229.219.184`
- [ ] Port: `22`
- [ ] Connected successfully

### **Commands to Run:**
```bash
# Navigate to server directory
cd ~/fami-server  # or your server path

# Install dependencies
npm install

# Restart server
pm2 restart fami-backend
# OR if not using PM2:
# pm2 start server.js --name fami-backend

# Check status
pm2 status

# View logs
pm2 logs fami-backend
```

- [ ] Dependencies installed
- [ ] Server restarted
- [ ] Server running (check `pm2 status`)

---

## ✅ Verification

### **Backend (EC2):**
- [ ] Server running on port 5000
- [ ] MongoDB connected
- [ ] Google Drive configured (check logs)
- [ ] CORS allows S3 URL
- [ ] Health check works: `http://34.229.219.184:5000/api/health`

### **Frontend (S3):**
- [ ] Site loads: `http://fami-live.s3-website-us-east-1.amazonaws.com`
- [ ] No console errors
- [ ] API calls go to EC2 backend
- [ ] Login works
- [ ] Media Gallery loads

### **Google Drive:**
- [ ] "Connect Drive" button visible
- [ ] Clicking opens Google OAuth
- [ ] OAuth redirects correctly
- [ ] Connection succeeds
- [ ] Upload to Google Drive works

---

## 🔗 Connection Verification

### **Frontend → Backend:**
- [ ] Frontend `config.js` points to: `http://34.229.219.184:5000/api`
- [ ] Backend CORS allows: `http://fami-live.s3-website-us-east-1.amazonaws.com`
- [ ] API calls succeed (check browser network tab)

### **Google OAuth:**
- [ ] Redirect URI in `.env`: S3 URL
- [ ] Redirect URI in Google Cloud Console: S3 URL
- [ ] OAuth flow completes successfully

---

## 📝 Files Summary

### **EC2 Files (Backend):**
```
server/
├── server.js
├── package.json
├── .env (production)
├── routes/
│   ├── googleDrive.js ✅ NEW
│   ├── media.js ✅ UPDATED
│   └── ... (all routes)
└── utils/
    ├── googleDrive.js ✅ NEW
    └── ... (all utils)
```

### **S3 Files (Frontend):**
```
build/
├── index.html
├── config.js (with EC2 IP)
├── static/
│   ├── css/
│   └── js/
└── ... (all build files)
```

---

## 🎯 Quick Commands Reference

### **WinSCP (Upload):**
- Connect to: `34.229.219.184:22`
- Upload server files to EC2

### **PuTTY (SSH):**
```bash
cd ~/fami-server
npm install
pm2 restart fami-backend
pm2 logs fami-backend
```

### **AWS Console:**
- S3 → `fami-live` bucket
- Upload `build/` folder contents

---

## ✅ Deployment Complete When:

- [ ] All files uploaded
- [ ] Server running on EC2
- [ ] Frontend accessible on S3
- [ ] API calls working
- [ ] Google Drive connection working
- [ ] No errors in logs

**Status: Ready to Deploy!** 🚀
