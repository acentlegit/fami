# 🔧 Fix Google Drive Redirect URI Mismatch Error

## ❌ Error Message
```
Error 400: redirect_uri_mismatch
Access blocked: This app's request is invalid
```

## 🔍 What This Means

The redirect URI your app is sending to Google doesn't match what's registered in Google Cloud Console.

---

## ✅ Solution: Update Google Cloud Console

### Step 1: Check Your Current CLIENT_URL

**On your server (EC2 or local):**
Check your `server/.env` file:
```env
CLIENT_URL=http://localhost:3000
# OR
CLIENT_URL=http://your-s3-bucket.s3-website-region.amazonaws.com
```

### Step 2: Calculate Your Redirect URI

Your app automatically constructs the redirect URI as:
```
${CLIENT_URL}/auth/google/callback
```

**Examples:**
- If `CLIENT_URL=http://localhost:3000` → Redirect URI: `http://localhost:3000/auth/google/callback`
- If `CLIENT_URL=http://fami-live.s3-website-us-east-1.amazonaws.com` → Redirect URI: `http://fami-live.s3-website-us-east-1.amazonaws.com/auth/google/callback`

### Step 3: Add Redirect URI to Google Cloud Console

1. **Go to:** https://console.cloud.google.com/apis/credentials

2. **Click on your OAuth 2.0 Client** (named "fami" or similar)

3. **Under "Authorized redirect URIs"**, click **"ADD URI"**

4. **Add these URIs** (add ALL that you might use):

   **For Local Development:**
   ```
   http://localhost:3000/auth/google/callback
   ```

   **For Production (S3):**
   ```
   http://fami-live.s3-website-us-east-1.amazonaws.com/auth/google/callback
   ```

   **For Production (CloudFront - if using HTTPS):**
   ```
   https://d1234567890.cloudfront.net/auth/google/callback
   ```

   **For Production (Custom Domain - if you have one):**
   ```
   https://yourdomain.com/auth/google/callback
   ```

5. **Click "SAVE"**

6. **Wait 1-2 minutes** for changes to propagate

---

## 🔍 Verify Your Current Redirect URI

### Check Server Logs

When your server starts, it logs the redirect URI:
```
🔍 Google Drive Configuration Check:
  Redirect URI: http://localhost:3000/auth/google/callback
    (Auto-detected from CLIENT_URL)
```

**Make sure this EXACT URI is in Google Cloud Console!**

---

## ⚠️ Common Mistakes

### Mistake 1: Missing Trailing Slash
❌ **Wrong:** `http://localhost:3000/auth/google/callback/` (with trailing slash)  
✅ **Correct:** `http://localhost:3000/auth/google/callback` (no trailing slash)

### Mistake 2: Wrong Protocol
❌ **Wrong:** `https://localhost:3000/auth/google/callback` (HTTPS on localhost)  
✅ **Correct:** `http://localhost:3000/auth/google/callback` (HTTP on localhost)

### Mistake 3: Wrong Port
❌ **Wrong:** `http://localhost:5000/auth/google/callback` (backend port)  
✅ **Correct:** `http://localhost:3000/auth/google/callback` (frontend port)

### Mistake 4: Missing Path
❌ **Wrong:** `http://localhost:3000`  
✅ **Correct:** `http://localhost:3000/auth/google/callback`

---

## 🧪 Test After Fixing

1. **Restart your server:**
   ```bash
   pm2 restart fami-backend
   # OR
   npm start
   ```

2. **Check server logs** for the redirect URI:
   ```
   Redirect URI: http://localhost:3000/auth/google/callback
   ```

3. **Try connecting Google Drive again**

4. **Should work!** ✅

---

## 📋 Quick Checklist

- [ ] Checked `CLIENT_URL` in `server/.env`
- [ ] Calculated redirect URI: `${CLIENT_URL}/auth/google/callback`
- [ ] Added redirect URI to Google Cloud Console
- [ ] Verified no trailing slash
- [ ] Verified correct protocol (http vs https)
- [ ] Verified correct port (3000 for frontend)
- [ ] Saved changes in Google Cloud Console
- [ ] Waited 1-2 minutes for propagation
- [ ] Restarted server
- [ ] Tested Google Drive connection

---

## 🎯 Exact Steps for Your Setup

Based on your error, you're likely using:
- **Local development:** `http://localhost:3000`
- **OR Production:** `http://fami-live.s3-website-us-east-1.amazonaws.com`

**Add BOTH to Google Cloud Console:**
1. `http://localhost:3000/auth/google/callback`
2. `http://fami-live.s3-website-us-east-1.amazonaws.com/auth/google/callback`

This way it works in both environments!

---

**After fixing, Google Drive connection should work!** ✅
