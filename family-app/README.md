# Family Application

A full-stack family management application built with React, Node.js, Express, and MongoDB.

## Features

### 🟣 FAMILY (Main)
- ✅ My Families - View and manage all your family groups
- ✅ Manage Members - Add, edit, and remove family members
- ✅ Family Tree - Visual graph view with Excel upload support

### 🟦 MEMORIES & MEDIA
- ✅ Family Memories - Share and cherish special moments
- ✅ Media Gallery - Browse all family photos and videos
- ✅ Albums - Organize media into collections

### 🟩 EVENTS & CALLS
- ✅ Family Events - Plan and manage gatherings
- ✅ Video Calls - Connect with family members virtually

### ⚙️ SETTINGS & SUPPORT
- ✅ Roles & Permissions - Admin-only access control
- ✅ Invitations - Invite new family members
- ✅ Settings - Customize your experience
- ✅ Help / Support - Get assistance

## Tech Stack

### Frontend
- React 18 with TypeScript
- React Router for navigation
- Axios for API calls
- Socket.IO for real-time features
- React Icons for UI icons
- XLSX for Excel file handling

### Backend
- Node.js & Express
- MongoDB with Mongoose
- JWT authentication
- Socket.IO for real-time communication
- Cloudinary for media storage
- Nodemailer for email notifications

## Color Scheme

```
Primary: #2563EB (Blue)
Primary Hover: #1D4ED8
Primary Soft: #DBEAFE

Accent Teal: #14B8A6
Accent Soft: #CCFBF1

App BG: #F8FAFC
Card BG: #FFFFFF
Section BG: #F1F5F9

Title: #0F172A
Body: #334155
Muted: #64748B

Border: #E2E8F0

Sidebar Gradient: #0EA5E9 → #2563EB
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd family-app/server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
- MongoDB URI
- JWT Secret
- Cloudinary credentials
- Email configuration

5. Start the server:
```bash
npm run dev
```

Server will run on http://localhost:5000

### Frontend Setup

1. Navigate to client directory:
```bash
cd family-app/client
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm start
```

Application will open on http://localhost:3000

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Families
- GET `/api/families` - Get all families
- POST `/api/families` - Create family
- GET `/api/families/:id` - Get single family
- PUT `/api/families/:id` - Update family
- DELETE `/api/families/:id` - Delete family

### Members
- GET `/api/members/:familyId` - Get family members
- PUT `/api/members/:familyId/:memberId` - Update member
- DELETE `/api/members/:familyId/:memberId` - Remove member
- POST `/api/members/upload-excel/:familyId` - Upload members via Excel

### Memories
- GET `/api/memories/:familyId` - Get family memories
- POST `/api/memories/:familyId` - Create memory
- PUT `/api/memories/:id` - Update memory
- DELETE `/api/memories/:id` - Delete memory
- POST `/api/memories/:id/like` - Like/unlike memory
- POST `/api/memories/:id/comment` - Add comment

### Events
- GET `/api/events/:familyId` - Get family events
- POST `/api/events/:familyId` - Create event
- PUT `/api/events/:id` - Update event
- DELETE `/api/events/:id` - Delete event
- POST `/api/events/:id/rsvp` - RSVP to event

### Invitations
- GET `/api/invitations/:familyId` - Get invitations
- POST `/api/invitations/:familyId` - Send invitation
- POST `/api/invitations/accept/:token` - Accept invitation
- DELETE `/api/invitations/:id` - Cancel invitation

## Features Implementation

### Real-time Updates
- Socket.IO integration for live updates
- Real-time notifications for new memories, events, and messages

### File Upload
- Excel file upload for family tree
- Image/video upload for memories
- Cloudinary integration for media storage

### Responsive Design
- Mobile-friendly sidebar with collapsible menu
- Responsive grid layouts
- Touch-friendly UI elements

### Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Input validation

## Development

### Running Tests
```bash
# Backend
cd server
npm test

# Frontend
cd client
npm test
```

### Building for Production

Backend:
```bash
cd server
npm start
```

Frontend:
```bash
cd client
npm run build
```

## Deployment

### Backend (Heroku/Railway)
1. Set environment variables
2. Deploy from Git repository
3. Ensure MongoDB connection string is set

### Frontend (Vercel/Netlify)
1. Build the project
2. Deploy build folder
3. Set REACT_APP_API_URL environment variable

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License

## Support

For support, email support@familyapp.com or join our Slack channel.
