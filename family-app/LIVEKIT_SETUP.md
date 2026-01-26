# LiveKit Video Call Setup Guide

## What is LiveKit?

LiveKit is a real-time video/audio infrastructure that provides WebRTC-based video calling capabilities. It's perfect for family video calls with features like:
- HD video and audio
- Screen sharing
- Recording capabilities
- Low latency
- Free tier available

## Setup Steps

### 1. Create LiveKit Account

1. Go to https://livekit.io
2. Click "Sign Up" or "Get Started"
3. Create a free account (no credit card required for development)
4. Create a new project

### 2. Get Your Credentials

After creating a project, you'll receive:
- **API Key** (looks like: `APIxxxxxxxxxxxxx`)
- **API Secret** (looks like: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
- **WebSocket URL** (looks like: `wss://your-project.livekit.cloud`)

### 3. Add Credentials to .env File

Open `family-app/server/.env` and add:

```env
# LiveKit Configuration
LIVEKIT_API_KEY=your_api_key_here
LIVEKIT_API_SECRET=your_api_secret_here
LIVEKIT_URL=wss://your-project.livekit.cloud
```

### 4. Install LiveKit Packages

The packages are already configured in package.json. Just run:

```bash
# In the client directory
cd family-app/client
npm install

# In the server directory
cd ../server
npm install
```

### 5. Restart Both Servers

```bash
# Stop both servers (Ctrl+C)
# Then restart using:
cd family-app
start.bat
```

## Features Included

✅ Create video call rooms
✅ Join existing rooms
✅ Camera on/off toggle
✅ Microphone mute/unmute
✅ Screen sharing
✅ Participant grid view
✅ Leave call functionality
✅ Room name display
✅ Participant count

## Testing

1. Open the app in two different browsers (or incognito mode)
2. Login with different accounts
3. Go to "Video Calls" section
4. Create a room with a name (e.g., "Family Meeting")
5. Join the same room from the other browser
6. You should see both video feeds!

## Free Tier Limits

LiveKit free tier includes:
- Up to 10,000 participant minutes per month
- Unlimited rooms
- All features enabled
- Perfect for family use!

## Troubleshooting

**Issue**: "Failed to connect to room"
- Check that your credentials are correct in .env
- Make sure you restarted the server after adding credentials
- Verify your LiveKit project is active

**Issue**: "Camera/Microphone not working"
- Browser needs permission to access camera/mic
- Check browser settings
- Try HTTPS (LiveKit works best with HTTPS)

**Issue**: "No video showing"
- Check that camera is not being used by another app
- Try refreshing the page
- Check browser console for errors

## Production Deployment

For production:
1. Upgrade to LiveKit paid plan if needed
2. Use HTTPS (required for camera/mic access)
3. Configure TURN servers for better connectivity
4. Enable recording if desired

## Support

- LiveKit Docs: https://docs.livekit.io
- LiveKit Discord: https://livekit.io/discord
- GitHub Issues: https://github.com/livekit/livekit
