const express = require('express');
const router = express.Router();
const Album = require('../models/Album');
const Family = require('../models/Family');
const { protect } = require('../middleware/auth');

// Try to use Cloudinary if configured, otherwise use local storage
let upload, uploadHandler;
try {
  const cloudinary = require('../utils/cloudinary');
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name') {
    upload = cloudinary.upload;
    uploadHandler = async (files) => {
      const mediaFiles = [];
      for (const file of files) {
        const result = await cloudinary.uploadToCloudinary(file.buffer, 'family-albums');
        mediaFiles.push({
          filename: result.public_id,
          url: result.secure_url,
          description: ''
        });
      }
      return mediaFiles;
    };
  } else {
    throw new Error('Cloudinary not configured');
  }
} catch (error) {
  // Fallback to local storage
  const multer = require('multer');
  const path = require('path');
  const fs = require('fs');
  
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + '-' + file.originalname);
    }
  });
  
  upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
  });
  
  uploadHandler = async (files) => {
    const getBaseUrl = require('../utils/getBaseUrl');
    const baseUrl = getBaseUrl();
    const mediaFiles = [];
    for (const file of files) {
      const url = `${baseUrl}/uploads/${file.filename}`;
      mediaFiles.push({
        filename: file.filename,
        url: url,
        description: ''
      });
    }
    return mediaFiles;
  };
}

// @route   GET /api/albums/family/:familyId
// @desc    Get all albums for a family
// @access  Private
router.get('/family/:familyId', protect, async (req, res) => {
  try {
    const family = await Family.findById(req.params.familyId);
    if (!family) {
      return res.status(404).json({ success: false, message: 'Family not found' });
    }

    // Check if user is a member
    const isMember = family.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const albums = await Album.find({ family: req.params.familyId })
      .populate('createdBy', 'firstName lastName avatar')
      .populate('photos.uploadedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({ success: true, albums });
  } catch (error) {
    console.error('Get albums error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/albums/:albumId
// @desc    Get album by ID with all photos
// @access  Private
router.get('/:albumId', protect, async (req, res) => {
  try {
    const album = await Album.findById(req.params.albumId)
      .populate('family', 'name')
      .populate('createdBy', 'firstName lastName avatar')
      .populate('photos.uploadedBy', 'firstName lastName avatar')
      .populate('photos.tags', 'firstName lastName')
      .populate('photos.comments.user', 'firstName lastName avatar');

    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Check if user is a member of the family
    const family = await Family.findById(album.family);
    const isMember = family.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, album });
  } catch (error) {
    console.error('Get album error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/albums
// @desc    Create a new album
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, familyId } = req.body;

    if (!name || !familyId) {
      return res.status(400).json({ success: false, message: 'Name and familyId are required' });
    }

    const family = await Family.findById(familyId);
    if (!family) {
      return res.status(404).json({ success: false, message: 'Family not found' });
    }

    // Check if user is a member
    const isMember = family.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const album = await Album.create({
      family: familyId,
      name,
      description,
      createdBy: req.user._id
    });

    const populatedAlbum = await Album.findById(album._id)
      .populate('createdBy', 'firstName lastName avatar');

    res.status(201).json({ success: true, album: populatedAlbum });
  } catch (error) {
    console.error('Create album error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/albums/:albumId
// @desc    Update album
// @access  Private
router.put('/:albumId', protect, async (req, res) => {
  try {
    const { name, description, coverPhoto } = req.body;
    const album = await Album.findById(req.params.albumId);

    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Check if user is a member
    const family = await Family.findById(album.family);
    const isMember = family.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (name) album.name = name;
    if (description !== undefined) album.description = description;
    if (coverPhoto) album.coverPhoto = coverPhoto;
    album.updatedAt = new Date();

    await album.save();

    const populatedAlbum = await Album.findById(album._id)
      .populate('createdBy', 'firstName lastName avatar');

    res.json({ success: true, album: populatedAlbum });
  } catch (error) {
    console.error('Update album error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/albums/:albumId/photos
// @desc    Upload photos to album
// @access  Private
router.post('/:albumId/photos', protect, upload.array('photos', 20), async (req, res) => {
  try {
    const album = await Album.findById(req.params.albumId);
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Check if user is a member
    const family = await Family.findById(album.family);
    const isMember = family.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }

    const photos = await uploadHandler(req.files);
    const photosWithUser = photos.map(photo => ({
      ...photo,
      uploadedBy: req.user._id
    }));

    album.photos.push(...photosWithUser);
    album.updatedAt = new Date();
    await album.save();

    const populatedAlbum = await Album.findById(album._id)
      .populate('photos.uploadedBy', 'firstName lastName avatar');

    res.status(201).json({ success: true, album: populatedAlbum });
  } catch (error) {
    console.error('Upload photos error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/albums/:albumId
// @desc    Delete album (Admin only)
// @access  Private
router.delete('/:albumId', protect, async (req, res) => {
  try {
    const album = await Album.findById(req.params.albumId);
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Check if user is admin
    const family = await Family.findById(album.family);
    const member = family.members.find(m => m.user.toString() === req.user._id.toString());
    if (!member || member.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    await Album.findByIdAndDelete(req.params.albumId);
    res.json({ success: true, message: 'Album deleted' });
  } catch (error) {
    console.error('Delete album error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
