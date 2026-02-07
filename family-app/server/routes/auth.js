const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const sendEmail = require('../utils/email');
const crypto = require('crypto');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password, firstName, lastName } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    user = await User.create({
      email,
      password,
      firstName,
      lastName
    });

    const token = generateToken(user._id);

    // Send welcome email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Welcome to Fami - Registration Successful!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #6366f1;">Welcome to Fami, ${user.firstName}!</h2>
            <p>Thank you for registering with Fami - Your Family Connection Platform.</p>
            <p>Your account has been successfully created with the following details:</p>
            <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Name:</strong> ${user.firstName} ${user.lastName}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${user.email}</p>
            </div>
            <p>You can now:</p>
            <ul>
              <li>Create or join families</li>
              <li>Add family members</li>
              <li>Share memories and photos</li>
              <li>Organize family events</li>
              <li>Connect with your loved ones</li>
            </ul>
            <p>Get started by logging in to your account and creating your first family!</p>
            <p style="margin-top: 30px;">Best regards,<br>The Fami Team</p>
          </div>
        `
      });
      console.log('✅ Welcome email sent to:', user.email);
    } catch (emailError) {
      console.error('❌ Error sending welcome email:', emailError);
      // Don't fail registration if email fails
    }

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    // Check MongoDB connection - wait if connecting
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
      return res.status(503).json({ 
        success: false, 
        message: 'Database connection unavailable. Please try again in a moment.' 
      });
    }
    
    // If connecting (state 2), wait a bit for connection
    if (mongoose.connection.readyState === 2) {
      // Wait up to 5 seconds for connection
      let attempts = 0;
      while (mongoose.connection.readyState !== 1 && attempts < 10) {
        await new Promise(resolve => setTimeout(resolve, 500));
        attempts++;
      }
      
      if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ 
          success: false, 
          message: 'Database connection is still establishing. Please try again in a moment.' 
        });
      }
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile (including hobbies, occupation, bio, address, city, country)
// @access  Private
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { firstName, lastName, phone, dateOfBirth, gender, hobbies, occupation, bio, address, city, country } = req.body;

    // Prepare update data - convert empty strings to undefined for optional fields
    const updateData = {
      firstName,
      lastName,
      phone: phone || undefined,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || undefined, // Don't send empty string for enum field
      hobbies: hobbies || undefined,
      occupation: occupation || undefined,
      bio: bio || undefined,
      address: address || undefined,
      city: city || undefined,
      country: country || undefined
    };

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({ success: true, user });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Setup multer for avatar uploads
const multer = require('multer');
const path = require('path');

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, 'avatar-' + Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const avatarUpload = multer({ 
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// @route   POST /api/auth/upload-avatar
// @desc    Upload user avatar
// @access  Private
router.post('/upload-avatar', protect, avatarUpload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const getBaseUrl = require('../utils/getBaseUrl');
    const baseUrl = getBaseUrl();
    const avatarUrl = `${baseUrl}/uploads/${req.file.filename}`;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');
    
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error uploading avatar:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/update-notifications
// @desc    Update notification preferences
// @access  Private
router.put('/update-notifications', protect, async (req, res) => {
  try {
    const { emailNotifications, pushNotifications, eventReminders, newMemories } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 
        notifications: {
          emailNotifications,
          pushNotifications,
          eventReminders,
          newMemories
        }
      },
      { new: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/update-privacy
// @desc    Update privacy settings
// @access  Private
router.put('/update-privacy', protect, async (req, res) => {
  try {
    const { profileVisibility } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { privacy: { profileVisibility } },
      { new: true }
    );

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', [
  body('email').isEmail().withMessage('Please provide a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists for security
      return res.json({ 
        success: true, 
        message: 'If an account exists with that email, a password reset link has been sent.' 
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpire = resetPasswordExpire;
    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const getClientUrl = require('../utils/getClientUrl');
    const clientUrl = getClientUrl();
    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    // Send email
    const message = `
      <h2>Password Reset Request</h2>
      <p>You requested a password reset for your Fami account.</p>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: #6366f1; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">
        Reset Password
      </a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p style="margin-top: 30px; color: #666; font-size: 12px;">
        Fami - Your Family Connection Platform
      </p>
    `;

    try {
      const emailResult = await sendEmail({
        email: user.email,
        subject: 'Password Reset Request - Fami',
        html: message,
        text: `You requested a password reset. Click this link: ${resetUrl}`
      });

      if (!emailResult) {
        console.warn('⚠️  Email service not configured - password reset email not sent');
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });
        
        return res.status(503).json({ 
          success: false, 
          message: 'Email service is not available. The SendGrid API key may be invalid or expired.',
          hint: 'Please regenerate the SendGrid API key at https://app.sendgrid.com/ and update the SENDGRID_API_KEY in the .env file.'
        });
      }

      console.log(`✅ Password reset email sent to: ${user.email}`);
    } catch (emailError) {
      console.error('❌ Error sending password reset email:', emailError);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
      
      return res.status(503).json({ 
        success: false, 
        message: 'Email service is not available. The SendGrid API key may be invalid or expired.',
        hint: 'Please regenerate the SendGrid API key at https://app.sendgrid.com/ and update the SENDGRID_API_KEY in the .env file.'
      });
    }

    res.json({ 
      success: true, 
      message: 'If an account exists with that email, a password reset link has been sent.' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/reset-password/:token
// @desc    Reset password with token
// @access  Public
router.post('/reset-password/:token', [
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { token } = req.params;
    const { password } = req.body;

    // Hash token to compare with stored token
    const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid or expired reset token' 
      });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    // Send confirmation email
    const message = `
      <h2>Password Reset Successful</h2>
      <p>Your password has been successfully reset.</p>
      <p>If you didn't make this change, please contact support immediately.</p>
      <p style="margin-top: 30px; color: #666; font-size: 12px;">
        Fami - Your Family Connection Platform
      </p>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Successful - Fami',
        html: message,
        text: 'Your password has been successfully reset.'
      });
      console.log(`✅ Password reset confirmation email sent to: ${user.email}`);
    } catch (emailError) {
      console.error('❌ Error sending password reset confirmation email:', emailError);
      // Don't fail the request if email fails
    }

    res.json({ 
      success: true, 
      message: 'Password reset successful. You can now login with your new password.' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/update-s3-config
// @desc    Update user's S3 configuration
// @access  Private
router.put('/update-s3-config', protect, async (req, res) => {
  try {
    const { accessKeyId, secretAccessKey, bucket, region, enabled } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update S3 configuration
    user.s3Config = {
      accessKeyId: accessKeyId || user.s3Config?.accessKeyId || '',
      secretAccessKey: secretAccessKey || user.s3Config?.secretAccessKey || '',
      bucket: bucket || user.s3Config?.bucket || '',
      region: region || user.s3Config?.region || 'us-east-1',
      enabled: enabled !== undefined ? enabled : (user.s3Config?.enabled || false)
    };

    await user.save();

    // Return user without sensitive data
    const updatedUser = await User.findById(user._id).select('-password -s3Config.secretAccessKey');

    res.json({
      success: true,
      message: 'S3 configuration updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Error updating S3 config:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/auth/s3-config
// @desc    Get user's S3 configuration (without secret key)
// @access  Private
router.get('/s3-config', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('s3Config');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Return config without secret key
    const config = {
      accessKeyId: user.s3Config?.accessKeyId || '',
      bucket: user.s3Config?.bucket || '',
      region: user.s3Config?.region || 'us-east-1',
      enabled: user.s3Config?.enabled || false,
      hasSecretKey: !!(user.s3Config?.secretAccessKey)
    };

    res.json({
      success: true,
      config
    });
  } catch (error) {
    console.error('Error fetching S3 config:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/test-s3-config
// @desc    Test S3 configuration
// @access  Private
router.post('/test-s3-config', protect, async (req, res) => {
  try {
    const { accessKeyId, secretAccessKey, bucket, region } = req.body;

    if (!accessKeyId || !secretAccessKey || !bucket) {
      return res.status(400).json({ 
        success: false, 
        message: 'Access Key ID, Secret Access Key, and Bucket are required' 
      });
    }

    // Test S3 connection
    const { S3Client, HeadBucketCommand } = require('@aws-sdk/client-s3');
    
    const s3Client = new S3Client({
      region: region || 'us-east-1',
      credentials: {
        accessKeyId,
        secretAccessKey
      }
    });

    const command = new HeadBucketCommand({ Bucket: bucket });
    await s3Client.send(command);

    res.json({
      success: true,
      message: 'S3 configuration is valid and bucket is accessible'
    });
  } catch (error) {
    console.error('Error testing S3 config:', error);
    
    let message = 'Failed to connect to S3';
    if (error.name === 'NoSuchBucket') {
      message = 'Bucket does not exist';
    } else if (error.name === 'InvalidAccessKeyId') {
      message = 'Invalid Access Key ID';
    } else if (error.name === 'SignatureDoesNotMatch') {
      message = 'Invalid Secret Access Key';
    } else if (error.name === 'AccessDenied') {
      message = 'Access denied - check your credentials and bucket permissions';
    }

    res.status(400).json({ 
      success: false, 
      message,
      error: error.message 
    });
  }
});

module.exports = router;
