# 🌐 Open Application in Browser

## 🚀 Quick Start

### Option 1: Use Start Script (Easiest)
1. **Double-click:** `start.bat` in the `family-app` folder
2. **Wait:** Servers will start automatically
3. **Browser opens:** Automatically at `http://localhost:3000`

### Option 2: Manual Start

#### Step 1: Start Backend Server
```bash
cd family-app/server
npm start
```
**Wait for:** `🚀 Server running on http://0.0.0.0:5000`

#### Step 2: Start Frontend Server (New Terminal)
```bash
cd family-app/client
npm start
```
**Wait for:** Browser opens automatically at `http://localhost:3000`

---

## 📍 URLs

- **Frontend (React App):** http://localhost:3000
- **Backend API:** http://localhost:5000/api

---

## ✅ What You'll See

### Login Page
- Navy sidebar (if logged in)
- Very Light Green background (#F3FFF5)
- Space Grotesk font for headings
- Inter font for body text
- Modern glassmorphism design

### Dashboard (After Login)
- Navy sidebar with gradient
- Very Light Green main background
- Light Blue accent colors
- All updated colors from the HTML file

---

## 🎨 Color Scheme Applied

✅ **Navy (#001F3F):** Sidebar, buttons, text accents  
✅ **Very Light Green (#F3FFF5):** Main background  
✅ **Light Blue (#ADD8E6):** Hero gradient, icon backgrounds  
✅ **Text Colors:** #0B2239 (main), #5C6A7A (muted)  
✅ **Fonts:** Space Grotesk (headings), Inter (body)  

---

## 🔧 Troubleshooting

### Port Already in Use
**Error:** `Port 3000 is already in use`

**Solution:**
```bash
# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F

# Or use different port
set PORT=3001
npm start
```

### Backend Not Starting
**Check:**
1. MongoDB is running
2. `.env` file exists in `server/` folder
3. All dependencies installed: `npm install`

### Browser Doesn't Open
**Manual:** Open browser and go to `http://localhost:3000`

---

## 📸 Expected Visual Output

### Sidebar
- **Background:** Navy gradient (#001F3F → #012a55)
- **Text:** White
- **Active items:** White background with opacity
- **Logo:** "F" in white circle

### Main Content
- **Background:** Very Light Green (#F3FFF5)
- **Cards:** White with glass effect (rgba(255,255,255,0.75))
- **Text:** Dark navy (#0B2239)
- **Buttons:** Navy (#001F3F)

### Typography
- **Headings (h1-h6):** Space Grotesk font
- **Body text:** Inter font
- **Letter spacing:** 0.2px on headings

---

## 🎯 Next Steps After Opening

1. **Register/Login** to your account
2. **Create a Family** or join existing one
3. **Upload Media** to test Google Drive (with new folder structure)
4. **Test Video Calls** (if LiveKit configured)
5. **Explore Features** with the new color scheme

---

**Ready to view!** Open `http://localhost:3000` in your browser! 🎉
