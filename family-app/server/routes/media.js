const express = require('express');
const router = express.Router();
const Memory = require('../models/Memory');
const { protect } = require('../middleware/auth');
const mongoose = require('mongoose');

// Try to use Cloudinary if configured, otherwise use local storage
let upload, uploadHandler;
try {
  const cloudinary = require('../utils/cloudinary');
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name') {
    upload = cloudinary.upload;
    uploadHandler = async (files) => {
      const mediaFiles = [];
      for (const file of files) {
        const result = await cloudinary.uploadToCloudinary(file.buffer, 'family-media');
        mediaFiles.push({
          _id: new mongoose.Types.ObjectId(),
          type: file.mimetype.startsWith('image') ? 'image' : 'video',
          url: result.secure_url,
          thumbnail: result.secure_url
        });
      }
      return mediaFiles;
    };
  } else {
    throw new Error('Cloudinary not configured');
  }
} catch (error) {
  // Fallback to local storage
  const localStorage = require('../utils/localStorage');
  const getBaseUrl = require('../utils/getBaseUrl');
  upload = localStorage.upload;
  uploadHandler = async (files) => {
    const mediaFiles = [];
    const baseUrl = getBaseUrl();
    for (const file of files) {
      const url = `${baseUrl}/uploads/${file.filename}`;
      mediaFiles.push({
        _id: new mongoose.Types.ObjectId(),
        type: file.mimetype.startsWith('image') ? 'image' : 'video',
        url: url,
        thumbnail: url,
        filename: file.filename
      });
    }
    return mediaFiles;
  };
}

// @route   GET /api/media/:familyId
// @desc    Get all media for a family
// @access  Private
router.get('/:familyId', protect, async (req, res) => {
  try {
    const { type } = req.query;

    const query = { family: req.params.familyId };

    const memories = await Memory.find(query)
      .populate('createdBy', 'firstName lastName avatar')
      .sort('-createdAt');

    let allMedia = [];
    memories.forEach(memory => {
      if (memory.media && memory.media.length > 0) {
        memory.media.forEach(media => {
          if (!type || media.type === type) {
            allMedia.push({
              _id: media._id || `${memory._id}-${Date.now()}`,
              type: media.type,
              url: media.url,
              thumbnail: media.thumbnail || media.url,
              filename: media.filename,
              memoryId: memory._id,
              memoryTitle: memory.title,
              createdBy: memory.createdBy,
              createdAt: memory.createdAt
            });
          }
        });
      }
    });

    res.json({ success: true, count: allMedia.length, data: allMedia });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/media/:familyId
// @desc    Upload media to family (creates a memory) - Google Drive or Local Storage
// @access  Private
router.post('/:familyId', protect, upload.array('media', 10), async (req, res) => {
  try {
    console.log('Upload request received');
    console.log('Files:', req.files);
    console.log('Family ID:', req.params.familyId);
    console.log('Use Google Drive:', req.body.useGoogleDrive);

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const mediaFiles = [];
    const useGoogleDrive = req.body.useGoogleDrive === 'true';

    // Try Google Drive if requested and connected
    if (useGoogleDrive) {
      try {
        const User = require('../models/User');
        const googleDrive = require('../utils/googleDrive');
        const user = await User.findById(req.user._id).select('googleDriveTokens');
        
        if (user.googleDriveTokens && user.googleDriveTokens.access_token) {
          console.log('Using Google Drive for upload');
          googleDrive.setCredentials(user.googleDriveTokens);

          // Create a folder for this family if it doesn't exist
          const Family = require('../models/Family');
          const family = await Family.findById(req.params.familyId);
          const folderName = `Fami - ${family.name}`;
          
          // Get event name if provided (for folder structure: fami -> eventName)
          const eventName = req.body.eventName || null;
          
          // Upload each file to Google Drive
          // Folder structure: fami -> eventName (if provided) -> files
          for (const file of req.files) {
            try {
              const driveResult = await googleDrive.uploadToDrive(
                file.buffer,
                file.originalname,
                file.mimetype,
                null, // folderId - let it create fami folder structure
                eventName // eventName - creates event subfolder if provided
              );
              
              mediaFiles.push({
                _id: new mongoose.Types.ObjectId(),
                type: file.mimetype.startsWith('image') ? 'image' : 'video',
                url: driveResult.webContentLink || driveResult.webViewLink || driveResult.url,
                thumbnail: driveResult.thumbnailLink || driveResult.webViewLink || driveResult.url,
                googleDriveId: driveResult.fileId,
                source: 'googleDrive'
              });
            } catch (driveError) {
              console.error('Error uploading to Google Drive:', driveError);
              // Fall back to local storage on error
              console.log('Falling back to local storage');
              break;
            }
          }
        }
      } catch (error) {
        console.error('Google Drive error:', error);
        // Fall through to local storage
      }
    }

    // Use local storage if Google Drive not used or failed
    if (mediaFiles.length === 0) {
      console.log('Using local storage for upload');
      const getBaseUrl = require('../utils/getBaseUrl');
      const baseUrl = getBaseUrl();
      
      for (const file of req.files) {
        const url = `${baseUrl}/uploads/${file.filename}`;
        mediaFiles.push({
          _id: new mongoose.Types.ObjectId(),
          type: file.mimetype.startsWith('image') ? 'image' : 'video',
          url: url,
          thumbnail: url,
          filename: file.filename,
          source: 'localStorage'
        });
      }
    }
    
    console.log('Media files processed:', mediaFiles.length, 'files');

    // Create a memory for the uploaded media
    const memory = await Memory.create({
      family: req.params.familyId,
      title: `Media Upload - ${new Date().toLocaleDateString()}`,
      description: 'Uploaded from Media Gallery',
      media: mediaFiles,
      createdBy: req.user._id
    });

    const populatedMemory = await Memory.findById(memory._id)
      .populate('createdBy', 'firstName lastName avatar');

    console.log('Memory created successfully:', populatedMemory._id);
    res.status(201).json({ success: true, data: populatedMemory });
  } catch (error) {
    console.error('Error uploading media:', error);
    res.status(500).json({ success: false, message: error.message, error: error.toString() });
  }
});

// @route   DELETE /api/media/:id
// @desc    Delete media item
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    // Find the memory containing this media
    const memory = await Memory.findOne({ 'media._id': req.params.id });

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    // Check authorization
    if (memory.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Find and remove the media item
    const mediaItem = memory.media.find(m => m._id.toString() === req.params.id);
    
    if (mediaItem) {
      // Delete file if using local storage
      if (mediaItem.filename) {
        try {
          const localStorage = require('../utils/localStorage');
          localStorage.deleteFile(mediaItem.filename);
        } catch (err) {
          console.log('Could not delete file:', err.message);
        }
      }

      // Remove from array
      memory.media = memory.media.filter(m => m._id.toString() !== req.params.id);
      
      // If no media left, delete the memory
      if (memory.media.length === 0) {
        await memory.deleteOne();
      } else {
        await memory.save();
      }
    }

    res.json({ success: true, message: 'Media deleted successfully' });
  } catch (error) {
    console.error('Error deleting media:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
