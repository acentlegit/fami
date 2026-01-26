const express = require('express');
const router = express.Router();
const Memory = require('../models/Memory');
const Family = require('../models/Family');
const Member = require('../models/Member');
const User = require('../models/User');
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
        const result = await cloudinary.uploadToCloudinary(file.buffer, 'family-memories');
        mediaFiles.push({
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
        type: file.mimetype.startsWith('image') ? 'image' : 'video',
        url: url,
        thumbnail: url,
        filename: file.filename
      });
    }
    return mediaFiles;
  };
}

// @route   GET /api/memories/:familyId
// @desc    Get all memories for a family
// @access  Private
router.get('/:familyId', protect, async (req, res) => {
  try {
    const memories = await Memory.find({ family: req.params.familyId })
      .populate('createdBy', 'firstName lastName avatar')
      .populate('comments.user', 'firstName lastName avatar')
      .populate('likes', 'firstName lastName avatar')
      .sort('-createdAt');

    res.json({ success: true, count: memories.length, data: memories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/memories/single/:id
// @desc    Get single memory
// @access  Private
router.get('/single/:id', protect, async (req, res) => {
  try {
    const memory = await Memory.findById(req.params.id)
      .populate('createdBy', 'firstName lastName avatar')
      .populate('comments.user', 'firstName lastName avatar')
      .populate('likes', 'firstName lastName avatar');

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    res.json({ success: true, data: memory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/memories/:familyId
// @desc    Create new memory
// @access  Private
router.post('/:familyId', protect, upload.array('media', 10), async (req, res) => {
  try {
    const { title, description, date, location, tags } = req.body;

    const mediaFiles = req.files && req.files.length > 0 ? await uploadHandler(req.files) : [];

    const memory = await Memory.create({
      family: req.params.familyId,
      title,
      description,
      date: date || new Date(),
      location,
      tags: tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [],
      media: mediaFiles,
      createdBy: req.user._id
    });

    const populatedMemory = await Memory.findById(memory._id)
      .populate('createdBy', 'firstName lastName avatar');

    // Get family details for email notification
    const family = await Family.findById(req.params.familyId);
    
    // Get all family members' emails for notification
    const familyMembers = await Member.find({ family: req.params.familyId }).select('email firstName lastName');
    const familyUsers = await User.find({ _id: { $in: family.members.map(m => m.user) } }).select('email firstName lastName');
    
    // Collect all email addresses
    const notificationEmails = [];
    familyMembers.forEach(m => {
      if (m.email && m.email.includes('@')) {
        notificationEmails.push(m.email);
      }
    });
    familyUsers.forEach(u => {
      if (u.email && u.email.includes('@') && !notificationEmails.includes(u.email)) {
        notificationEmails.push(u.email);
      }
    });

    // Send email notification to family members
    if (notificationEmails.length > 0) {
      const { sendBulkEmail } = require('../utils/email');
      const createdByName = populatedMemory.createdBy ? `${populatedMemory.createdBy.firstName} ${populatedMemory.createdBy.lastName || ''}`.trim() : 'Someone';
      const memoryDate = date ? new Date(date).toLocaleDateString() : new Date().toLocaleDateString();
      
      const emailSubject = `New Family Memory: ${title}`;
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #667eea;">📸 New Family Memory Shared</h2>
          <p>Hello,</p>
          <p><strong>${createdByName}</strong> has shared a new memory with the <strong>${family.name}</strong> family:</p>
          <div style="background: #f7f7f7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Title:</strong> ${title}</p>
            ${description ? `<p style="margin: 5px 0;"><strong>Description:</strong> ${description}</p>` : ''}
            <p style="margin: 5px 0;"><strong>Date:</strong> ${memoryDate}</p>
            ${location ? `<p style="margin: 5px 0;"><strong>Location:</strong> ${location}</p>` : ''}
            ${mediaFiles && mediaFiles.length > 0 ? `<p style="margin: 5px 0;"><strong>Media:</strong> ${mediaFiles.length} ${mediaFiles.length === 1 ? 'file' : 'files'} attached</p>` : ''}
          </div>
          <p style="color: #666; font-size: 14px;">You can view this memory in your Fami app.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px;">This is an automated notification from Fami Family Management App.</p>
        </div>
      `;
      
      sendBulkEmail(notificationEmails, emailSubject, emailHtml).catch(err => {
        console.error('Error sending memory email:', err);
      });
    }

    // Emit socket event for real-time notification
    const io = req.app.get('io');
    if (io) {
      io.to(req.params.familyId).emit('new-memory', populatedMemory);
    }

    res.status(201).json({ success: true, data: populatedMemory });
  } catch (error) {
    console.error('Error creating memory:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/memories/:id
// @desc    Update memory
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    if (memory.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, description, date, location, tags } = req.body;

    memory = await Memory.findByIdAndUpdate(
      req.params.id,
      { title, description, date, location, tags },
      { new: true, runValidators: true }
    ).populate('createdBy', 'firstName lastName avatar');

    res.json({ success: true, data: memory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/memories/:id
// @desc    Delete memory
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    if (memory.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Delete associated files if using local storage
    if (memory.media && memory.media.length > 0) {
      try {
        const localStorage = require('../utils/localStorage');
        memory.media.forEach(media => {
          if (media.filename) {
            localStorage.deleteFile(media.filename);
          }
        });
      } catch (err) {
        console.log('Could not delete files:', err.message);
      }
    }

    await memory.deleteOne();

    res.json({ success: true, message: 'Memory deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/memories/:id/like
// @desc    Like/Unlike memory
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    const likeIndex = memory.likes.indexOf(req.user._id);

    if (likeIndex > -1) {
      memory.likes.splice(likeIndex, 1);
    } else {
      memory.likes.push(req.user._id);
    }

    await memory.save();

    const populatedMemory = await Memory.findById(memory._id)
      .populate('likes', 'firstName lastName avatar');

    res.json({ success: true, data: populatedMemory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/memories/:id/comment
// @desc    Add comment to memory
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;

    const memory = await Memory.findById(req.params.id);

    if (!memory) {
      return res.status(404).json({ success: false, message: 'Memory not found' });
    }

    memory.comments.push({
      user: req.user._id,
      text
    });

    await memory.save();

    const populatedMemory = await Memory.findById(memory._id)
      .populate('comments.user', 'firstName lastName avatar');

    res.json({ success: true, data: populatedMemory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
