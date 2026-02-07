const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' },
  phone: { type: String },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  hobbies: { type: String },
  occupation: { type: String },
  bio: { type: String },
  address: { type: String },
  city: { type: String },
  country: { type: String },
  isVerified: { type: Boolean, default: false },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  notifications: {
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    eventReminders: { type: Boolean, default: true },
    newMemories: { type: Boolean, default: true }
  },
  privacy: {
    profileVisibility: { type: String, enum: ['everyone', 'family', 'private'], default: 'everyone' }
  },
  googleDriveTokens: {
    access_token: String,
    refresh_token: String,
    scope: String,
    token_type: String,
    expiry_date: Number
  },
  googleDrivePasscode: {
    type: String,
    default: function() {
      return Math.floor(1000 + Math.random() * 9000).toString();
    }
  },
  googleDriveRootFolderId: String,
  // User's own S3 configuration (optional)
  s3Config: {
    accessKeyId: String,
    secretAccessKey: String,
    bucket: String,
    region: { type: String, default: 'us-east-1' },
    enabled: { type: Boolean, default: false }
  },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
