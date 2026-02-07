# 📁 Project Structure

## Clean, Organized Folder Structure

```
family-app/
├── client/                          # React Frontend Application
│   ├── build/                       # Production build output
│   ├── node_modules/                # Frontend dependencies
│   ├── public/                      # Static assets
│   │   ├── config.js               # Runtime configuration
│   │   ├── index.html              # HTML template
│   │   └── favicon.ico             # App icon
│   ├── src/                        # Source code
│   │   ├── components/             # Reusable React components
│   │   │   ├── FamilyHierarchy.tsx
│   │   │   ├── Layout.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── config/                 # Configuration
│   │   │   └── api.ts              # API client setup
│   │   ├── context/                # React Context
│   │   │   └── AuthContext.tsx     # Authentication context
│   │   ├── pages/                  # Page components
│   │   │   ├── AdminPanel.tsx
│   │   │   ├── Albums.tsx
│   │   │   ├── AlbumDetail.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Events.tsx
│   │   │   ├── Families.tsx
│   │   │   ├── FamilyTree.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── MediaGallery.tsx
│   │   │   ├── Members.tsx
│   │   │   ├── Memories.tsx
│   │   │   ├── Messages.tsx
│   │   │   ├── Notifications.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── VideoCalls.tsx
│   │   ├── styles/                 # Style utilities
│   │   │   └── colors.ts
│   │   ├── App.tsx                 # Main App component
│   │   ├── index.tsx               # Entry point
│   │   └── index.css               # Global styles
│   ├── .env                        # Environment variables
│   ├── .env.example                # Environment template
│   ├── package.json                # Frontend dependencies
│   ├── tsconfig.json               # TypeScript config
│   └── README.md                   # Frontend documentation
│
├── server/                          # Node.js Backend Application
│   ├── middleware/                  # Express middleware
│   │   └── auth.js                 # JWT authentication
│   ├── models/                     # MongoDB models
│   │   ├── Album.js
│   │   ├── Event.js
│   │   ├── Family.js
│   │   ├── FamilyTree.js
│   │   ├── Invitation.js
│   │   ├── Member.js
│   │   ├── Memory.js
│   │   ├── Message.js
│   │   ├── Notification.js
│   │   └── User.js
│   ├── node_modules/               # Backend dependencies
│   ├── routes/                     # API routes
│   │   ├── auth.js                 # Authentication routes
│   │   ├── events.js               # Events routes
│   │   ├── families.js             # Families routes
│   │   ├── invitations.js          # Invitations routes
│   │   ├── media.js                # Media upload routes
│   │   ├── members.js              # Members routes
│   │   ├── memories.js             # Memories routes
│   │   ├── messages.js             # Messages routes
│   │   ├── notifications.js        # Notifications routes
│   │   └── videoCalls.js           # Video calls routes
│   ├── uploads/                    # Local file storage
│   │   └── [uploaded files]        # User uploaded media
│   ├── utils/                      # Utility functions
│   │   ├── cloudinary.js           # Cloudinary integration
│   │   ├── createNotification.js   # Notification helper
│   │   ├── email.js                # Email service
│   │   ├── getBaseUrl.js           # URL helper
│   │   ├── getClientUrl.js         # Client URL helper
│   │   ├── googleDrive.js          # Google Drive integration
│   │   ├── localStorage.js         # Local storage handler
│   │   └── s3Storage.js            # AWS S3 integration
│   ├── .env                        # Environment variables
│   ├── .env.example                # Environment template
│   ├── Dockerfile                  # Docker configuration
│   ├── ecosystem.config.js         # PM2 configuration
│   ├── package.json                # Backend dependencies
│   └── server.js                   # Main server file
│
├── docs/                           # Documentation
│   ├── archive/                    # Archived documentation
│   ├── deployment/                 # Deployment guides
│   └── MONGODB_SETUP.md            # MongoDB setup guide
│
├── .dockerignore                   # Docker ignore rules
├── .gitignore                      # Git ignore rules
├── docker-compose.yml              # Docker Compose config
├── package.json                    # Root package.json
├── PROJECT_STRUCTURE.md            # This file
└── README.md                       # Main documentation

```

## Key Files

### Configuration Files

| File | Purpose |
|------|---------|
| `server/.env` | Backend environment variables (MongoDB, AWS, etc.) |
| `client/.env` | Frontend environment variables (API URL) |
| `server/.env.example` | Template for backend configuration |
| `client/.env.example` | Template for frontend configuration |
| `docker-compose.yml` | Docker multi-container setup |
| `server/ecosystem.config.js` | PM2 process manager configuration |

### Entry Points

| File | Purpose |
|------|---------|
| `server/server.js` | Backend server entry point |
| `client/src/index.tsx` | Frontend application entry point |
| `client/src/App.tsx` | Main React component |

### Build Outputs

| Directory | Purpose |
|-----------|---------|
| `client/build/` | Production-ready frontend files |
| `server/uploads/` | User-uploaded media files |

## Important Notes

### Environment Variables

**Backend (`server/.env`):**
- Required: `MONGODB_URI`, `JWT_SECRET`, `PORT`
- Optional: AWS S3, SendGrid, LiveKit, Google Drive

**Frontend (`client/.env`):**
- Optional: `REACT_APP_API_URL` (defaults to http://localhost:5000/api)

### Storage Options

The app supports multiple storage backends:

1. **Local Storage** (default)
   - Files stored in `server/uploads/`
   - No configuration needed

2. **AWS S3** (recommended for production)
   - Configure in `server/.env`
   - Automatic folder organization by family/event
   - Public read access via bucket policy

3. **Google Drive** (optional)
   - Configure OAuth credentials
   - Requires Google Cloud project

### Production Deployment

**Current Setup:**
- Frontend: AWS S3 (http://fami-app.s3-website-us-east-1.amazonaws.com)
- Backend: AWS EC2 (http://100.31.88.16:5000)
- Database: MongoDB Atlas
- Media: AWS S3 (fami-app-media bucket)

See `README.md` for detailed deployment instructions.

## Clean Structure Benefits

✅ **Organized:** Clear separation of frontend, backend, and documentation  
✅ **Maintainable:** Easy to find and update files  
✅ **Scalable:** Modular structure supports growth  
✅ **Professional:** Production-ready organization  
✅ **Clean:** No temporary or duplicate files  

---

**Last Updated:** February 2026  
**Status:** ✅ Clean and Organized
