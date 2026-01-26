const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/auth');
const googleDrive = require('../utils/googleDrive');
const User = require('../models/User');

const upload = multer({ storage: multer.memoryStorage() });

// @route   GET /api/google-drive/auth-url
// @desc    Get Google Drive authorization URL
// @access  Private
router.get('/auth-url', protect, async (req, res) => {
  try {
    if (!googleDrive.isConfigured()) {
      return res.status(400).json({
        success: false,
        message: 'Google Drive is not configured. Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
      });
    }

    const authUrl = googleDrive.getAuthUrl();
    res.json({ success: true, authUrl });
  } catch (error) {
    console.error('Error getting auth URL:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/google-drive/callback
// @desc    Handle Google OAuth callback (redirects to frontend)
// @access  Public
router.get('/callback', async (req, res) => {
  try {
    const getClientUrl = require('../utils/getClientUrl');
    const clientUrl = getClientUrl();
    
    const { code } = req.query;
    if (!code) {
      return res.redirect(`${clientUrl}/media?googleDriveError=no_code`);
    }
    
    // Exchange code for tokens and redirect to frontend callback page
    try {
      const tokens = await googleDrive.getTokensFromCode(code);
      // Redirect to frontend callback page with code
      res.redirect(`${clientUrl}/auth/google/callback?code=${code}`);
    } catch (tokenError) {
      console.error('Error exchanging code for tokens:', tokenError);
      res.redirect(`${clientUrl}/media?googleDriveError=token_exchange_failed`);
    }
  } catch (error) {
    console.error('Error in OAuth callback:', error);
    res.redirect(`${clientUrl}/media?googleDriveError=true`);
  }
});

// @route   POST /api/google-drive/authorize
// @desc    Exchange authorization code for tokens (automatic, no passcode required)
// @access  Private
router.post('/authorize', protect, async (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ success: false, message: 'Authorization code not provided' });
    }
    
    // No passcode verification - automatic connection
    const tokens = await googleDrive.getTokensFromCode(code);
    await User.findByIdAndUpdate(req.user._id, { googleDriveTokens: tokens });
    
    res.json({ success: true, message: 'Google Drive connected successfully' });
  } catch (error) {
    console.error('Error authorizing Google Drive:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/google-drive/status
// @desc    Check if user has connected Google Drive
// @access  Private
router.get('/status', protect, async (req, res) => {
  try {
    // Check if user exists
    if (!req.user || !req.user._id) {
      return res.json({
        success: true,
        isConnected: false,
        isConfigured: googleDrive.isConfigured()
      });
    }

    const user = await User.findById(req.user._id).select('googleDriveTokens');
    
    // Handle case where user is not found
    if (!user) {
      return res.json({
        success: true,
        isConnected: false,
        isConfigured: googleDrive.isConfigured()
      });
    }

    const isConnected = !!(user.googleDriveTokens && user.googleDriveTokens.access_token);
    
    res.json({
      success: true,
      isConnected,
      isConfigured: googleDrive.isConfigured()
    });
  } catch (error) {
    console.error('Error checking Google Drive status:', error);
    // Return success: false but don't crash - let the frontend handle it gracefully
    res.json({
      success: true,
      isConnected: false,
      isConfigured: false,
      error: error.message
    });
  }
});

// @route   POST /api/google-drive/upload
// @desc    Upload file to Google Drive (multipart/form-data with file field)
// @access  Private
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('googleDriveTokens');
    
    if (!user.googleDriveTokens || !user.googleDriveTokens.access_token) {
      return res.status(401).json({
        success: false,
        message: 'Google Drive not connected. Please connect your Google Drive account first.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Use form-data field name: file'
      });
    }

    googleDrive.setCredentials(user.googleDriveTokens);

    // Get optional parameters
    const folderId = req.body.folderId || null;
    const eventName = req.body.eventName || null; // Event name for folder structure

    // Upload to Google Drive with folder structure
    // If eventName is provided, creates: fami -> eventName -> file
    // Otherwise: fami -> file
    const result = await googleDrive.uploadToDrive(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      folderId,
      eventName
    );

    res.json({ 
      success: true, 
      provider: 'GOOGLE_DRIVE',
      fileId: result.fileId,
      name: result.name,
      webViewLink: result.webViewLink,
      storageUri: `gdrive://${result.fileId}`,
      data: result
    });
  } catch (error) {
    console.error('Error uploading to Google Drive:', error);
    
    // Check if token expired
    if (error.message && (error.message.includes('invalid_grant') || error.message.includes('invalid_token'))) {
      return res.status(401).json({
        success: false,
        message: 'Google Drive token expired. Please reconnect your account.',
        requiresReauth: true
      });
    }

    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/google-drive/files
// @desc    List files from Google Drive
// @access  Private
router.get('/files', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('googleDriveTokens');
    
    if (!user.googleDriveTokens || !user.googleDriveTokens.access_token) {
      return res.status(401).json({
        success: false,
        message: 'Google Drive not connected'
      });
    }

    googleDrive.setCredentials(user.googleDriveTokens);

    const { folderId, pageSize } = req.query;
    const files = await googleDrive.listDriveFiles(folderId, parseInt(pageSize) || 50);

    res.json({ success: true, files });
  } catch (error) {
    console.error('Error listing Google Drive files:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/google-drive/files/:fileId
// @desc    Delete file from Google Drive
// @access  Private
router.delete('/files/:fileId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('googleDriveTokens');
    
    if (!user.googleDriveTokens || !user.googleDriveTokens.access_token) {
      return res.status(401).json({
        success: false,
        message: 'Google Drive not connected'
      });
    }

    googleDrive.setCredentials(user.googleDriveTokens);
    await googleDrive.deleteFromDrive(req.params.fileId);

    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting from Google Drive:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/google-drive/disconnect
// @desc    Disconnect Google Drive
// @access  Private
router.post('/disconnect', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $unset: { googleDriveTokens: 1 }
    });

    res.json({ success: true, message: 'Google Drive disconnected successfully' });
  } catch (error) {
    console.error('Error disconnecting Google Drive:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
