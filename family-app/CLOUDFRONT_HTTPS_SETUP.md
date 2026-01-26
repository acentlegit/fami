# 🔒 HTTPS Setup for S3 + LiveKit Video Calls

## ⚠️ The Problem

**LiveKit video calls require HTTPS** because:
1. **Browser Security:** Modern browsers **block camera/microphone access** on HTTP sites
2. **WebRTC Requirement:** WebRTC (used by LiveKit) requires secure context (HTTPS)
3. **S3 Limitation:** S3 static website hosting only provides **HTTP URLs**

**Your current setup:**
```
❌ http://your-bucket.s3-website-region.amazonaws.com
   └─ Camera/Mic access BLOCKED by browser
   └─ LiveKit video calls WON'T WORK
```

**What you need:**
```
✅ https://your-bucket.cloudfront.net (or custom domain)
   └─ Camera/Mic access ALLOWED
   └─ LiveKit video calls WORK
```

---

## ✅ Solution: CloudFront + SSL Certificate

**CloudFront** is AWS's CDN service that can:
- ✅ Provide HTTPS for your S3 bucket
- ✅ Use free SSL certificate (AWS Certificate Manager)
- ✅ Improve performance (CDN caching)
- ✅ Cost: **FREE** (within free tier limits)

---

## 🚀 Step-by-Step: Setup CloudFront + HTTPS

### Step 1: Request SSL Certificate (5 minutes)

1. **Go to AWS Certificate Manager:**
   - AWS Console → Search "Certificate Manager" → Click "Certificate Manager"
   - **Region:** Must be **us-east-1** (N. Virginia) for CloudFront

2. **Request Certificate:**
   - Click "Request certificate"
   - Choose: **Request a public certificate**
   - Click "Next"

3. **Domain Names:**
   - **Option A:** Use CloudFront domain (easiest)
     - Domain: `*.cloudfront.net` (wildcard)
     - Or: `d1234567890.cloudfront.net` (your specific CloudFront domain)
   - **Option B:** Use custom domain (if you have one)
     - Domain: `yourdomain.com`
     - Additional: `*.yourdomain.com` (for subdomains)

4. **Validation:**
   - Choose: **DNS validation** (recommended)
   - Click "Request"

5. **Wait for Validation:**
   - Status will show "Pending validation"
   - If using CloudFront domain: Usually auto-validated
   - If using custom domain: Add DNS records as shown
   - Wait 5-30 minutes for validation

---

### Step 2: Create CloudFront Distribution (10 minutes)

1. **Go to CloudFront:**
   - AWS Console → Search "CloudFront" → Click "CloudFront"

2. **Create Distribution:**
   - Click "Create distribution"

3. **Origin Settings:**
   ```
   Origin Domain: your-bucket.s3-website-us-east-1.amazonaws.com
                  ⚠️ IMPORTANT: Use S3 website endpoint, NOT bucket name!
   
   Origin Path: (leave empty)
   
   Name: (auto-filled, or customize)
   ```

   **How to find S3 website endpoint:**
   - Go to S3 → Your bucket → Properties → Static website hosting
   - Copy the "Bucket website endpoint" URL
   - Example: `fami-live.s3-website-us-east-1.amazonaws.com`
   - **Remove** `http://` prefix when entering in CloudFront

4. **Default Cache Behavior:**
   ```
   Viewer Protocol Policy: Redirect HTTP to HTTPS ✅
   Allowed HTTP Methods: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
   Cache Policy: CachingDisabled (for React Router to work)
   ```

5. **Distribution Settings:**
   ```
   Price Class: Use only North America and Europe (cheaper)
   
   Alternate Domain Names (CNAMEs): (leave empty for now)
   
   SSL Certificate: 
     - Custom SSL Certificate: Select your certificate from Step 1
     - Or: Default CloudFront Certificate (if using *.cloudfront.net)
   
   Default Root Object: index.html
   
   Custom Error Responses: 
     - Click "Add custom error response"
     - HTTP Error Code: 403
     - Customize Error Response: Yes
     - Response Page Path: /index.html
     - HTTP Response Code: 200
     - Click "Add"
     
     - Click "Add custom error response" again
     - HTTP Error Code: 404
     - Customize Error Response: Yes
     - Response Page Path: /index.html
     - HTTP Response Code: 200
     - Click "Add"
   ```

6. **Create Distribution:**
   - Click "Create distribution"
   - **Wait 10-15 minutes** for deployment (status: "In Progress" → "Deployed")

7. **Note Your CloudFront URL:**
   - After deployment, you'll see: `d1234567890.cloudfront.net`
   - This is your **HTTPS URL**! ✅

---

### Step 3: Update Your Application

#### Update Frontend API Configuration

**File:** `client/src/config/api.ts` (or `client/public/config.js`)

```typescript
// Change from HTTP S3 URL:
export const API_URL = 'http://your-bucket.s3-website-region.amazonaws.com/api';

// To HTTPS CloudFront URL:
export const API_URL = 'https://d1234567890.cloudfront.net/api';
```

**Or if backend is on EC2:**
```typescript
export const API_URL = 'http://YOUR-EC2-IP:5000/api';
// (Backend can stay HTTP, but frontend needs HTTPS)
```

#### Rebuild Frontend

```bash
cd family-app/client
npm run build
```

#### Upload to S3

Upload the new `build/` folder to your S3 bucket (same as before).

---

### Step 4: Update Backend CORS

**On your EC2 server:**

```bash
cd ~/fami-backend
nano .env
```

**Update CLIENT_URL:**
```env
CLIENT_URL=https://d1234567890.cloudfront.net
```

**Update server.js CORS:**
```bash
nano server.js
```

**Find CORS section and update:**
```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://d1234567890.cloudfront.net',  // ✅ Add HTTPS CloudFront URL
    'http://your-bucket.s3-website-region.amazonaws.com'  // Keep HTTP for fallback
  ],
  credentials: true
}));
```

**Restart server:**
```bash
pm2 restart fami-backend
```

---

### Step 5: Test HTTPS + LiveKit

1. **Open your CloudFront URL:**
   ```
   https://d1234567890.cloudfront.net
   ```

2. **Verify HTTPS:**
   - Check browser address bar shows 🔒 lock icon
   - URL starts with `https://`

3. **Test Video Calls:**
   - Login to your app
   - Go to Video Calls section
   - Create a room
   - **Browser should now request camera/mic permission!** ✅
   - Video should work! ✅

---

## 🎯 Quick Setup Summary

```
1. Request SSL Certificate (ACM) → 5 minutes
2. Create CloudFront Distribution → 10 minutes
3. Wait for deployment → 15 minutes
4. Update frontend API URL → 2 minutes
5. Update backend CORS → 2 minutes
6. Test → 1 minute

Total: ~35 minutes
```

---

## 💰 Cost

**CloudFront Free Tier (First 12 months):**
- ✅ 50 GB data transfer out
- ✅ 2,000,000 HTTP/HTTPS requests
- ✅ **FREE SSL certificate**

**After Free Tier:**
- Data transfer: ~$0.085 per GB
- Requests: ~$0.0075 per 10,000 requests
- **Very affordable** for small/medium apps

**Example:** 10GB/month + 100,000 requests = ~$1-2/month

---

## 🔄 Alternative: Custom Domain (Optional)

If you have a custom domain:

1. **Request certificate for your domain:**
   - Domain: `yourdomain.com`
   - Additional: `*.yourdomain.com`

2. **Add CNAME record in DNS:**
   ```
   Type: CNAME
   Name: www (or @ for root domain)
   Value: d1234567890.cloudfront.net
   ```

3. **Add CNAME in CloudFront:**
   - CloudFront → Distribution → Settings → Edit
   - Alternate Domain Names: `www.yourdomain.com`
   - SSL Certificate: Select your custom domain certificate

4. **Access via:** `https://www.yourdomain.com` ✅

---

## ❌ What Works/Doesn't Work

### With HTTP (S3 Direct):
- ✅ App loads
- ✅ Login/Register works
- ✅ Dashboard works
- ✅ All features work
- ❌ **Camera/Microphone access BLOCKED**
- ❌ **LiveKit video calls DON'T WORK**

### With HTTPS (CloudFront):
- ✅ App loads
- ✅ Login/Register works
- ✅ Dashboard works
- ✅ All features work
- ✅ **Camera/Microphone access ALLOWED**
- ✅ **LiveKit video calls WORK** ✅

---

## 🧪 Testing Checklist

After CloudFront setup:

- [ ] CloudFront distribution status: "Deployed"
- [ ] Can access: `https://d1234567890.cloudfront.net`
- [ ] Browser shows 🔒 lock icon
- [ ] App loads correctly
- [ ] Login works
- [ ] Video Calls page loads
- [ ] Browser requests camera/mic permission
- [ ] Video feed displays
- [ ] Can create/join video rooms

---

## 🐛 Troubleshooting

### Issue: "Distribution not deployed yet"
**Solution:** Wait 15-20 minutes. CloudFront takes time to deploy.

### Issue: "Certificate not showing in CloudFront"
**Solution:** 
- Certificate must be in **us-east-1** region
- Wait a few minutes after certificate validation

### Issue: "403 Forbidden error"
**Solution:**
- Check CloudFront custom error responses (404 → index.html, 403 → index.html)
- Verify S3 bucket policy allows public read

### Issue: "Camera still blocked"
**Solution:**
- Clear browser cache
- Make sure URL starts with `https://`
- Check browser console for errors
- Try incognito mode

### Issue: "React Router routes return 404"
**Solution:**
- Add custom error responses in CloudFront (404 → index.html, 403 → index.html)
- Set HTTP Response Code to 200

---

## 📝 Important Notes

1. **CloudFront Cache:**
   - Changes to S3 files take 5-15 minutes to appear
   - Use "Invalidation" to clear cache immediately (if needed)

2. **S3 Website Endpoint:**
   - Must use S3 website endpoint in CloudFront origin
   - Format: `bucket-name.s3-website-region.amazonaws.com`
   - NOT: `bucket-name.s3.amazonaws.com`

3. **SSL Certificate:**
   - Must be in **us-east-1** region for CloudFront
   - Free certificates from AWS Certificate Manager

4. **Cost Optimization:**
   - Use "Price Class: Use only North America and Europe" if users are there
   - Enable compression in CloudFront
   - Set appropriate cache policies

---

## ✅ Final Checklist

Before going live with LiveKit:

- [ ] SSL certificate requested and validated
- [ ] CloudFront distribution created and deployed
- [ ] Frontend API URL updated to CloudFront HTTPS URL
- [ ] Backend CORS updated to include CloudFront URL
- [ ] Frontend rebuilt and uploaded to S3
- [ ] Backend restarted
- [ ] Tested HTTPS access (🔒 lock icon visible)
- [ ] Tested video calls (camera/mic permission requested)
- [ ] Verified LiveKit credentials in `.env`

---

## 🎉 Success!

Once CloudFront is set up, you'll have:
- ✅ **HTTPS URL** for your app
- ✅ **Camera/Mic access** enabled
- ✅ **LiveKit video calls working**
- ✅ **Better performance** (CDN caching)
- ✅ **Professional setup** ready for production

**Your app will be accessible at:**
```
https://d1234567890.cloudfront.net
```

**LiveKit will work perfectly!** 🎥🎉

---

## 📚 Additional Resources

- **CloudFront Docs:** https://docs.aws.amazon.com/cloudfront/
- **Certificate Manager:** https://docs.aws.amazon.com/acm/
- **CloudFront Pricing:** https://aws.amazon.com/cloudfront/pricing/
- **LiveKit HTTPS Requirements:** https://docs.livekit.io/client-sdk-js/

---

**Last Updated:** January 2026  
**Status:** ✅ Complete HTTPS Setup Guide
