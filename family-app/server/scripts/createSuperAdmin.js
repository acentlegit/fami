/**
 * Script to create or promote a user to Super Admin
 * 
 * Usage:
 * node scripts/createSuperAdmin.js <email>
 * 
 * Example:
 * node scripts/createSuperAdmin.js admin@example.com
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');

const createSuperAdmin = async (email) => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/family-app');
    console.log('✅ Connected to MongoDB');

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.error(`❌ User with email "${email}" not found`);
      console.log('\n💡 Please register the user first, then run this script again.');
      process.exit(1);
    }

    // Check if already super admin
    if (user.isSuperAdmin) {
      console.log(`ℹ️  User "${user.firstName} ${user.lastName}" (${email}) is already a Super Admin`);
      process.exit(0);
    }

    // Promote to super admin
    user.isSuperAdmin = true;
    await user.save();

    console.log(`\n🎉 Success! User promoted to Super Admin:`);
    console.log(`   Name: ${user.firstName} ${user.lastName}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Super Admin: ${user.isSuperAdmin}`);
    console.log(`\n✅ You can now log in and access the Super Admin Dashboard at /super-admin`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.error('❌ Error: Email address is required');
  console.log('\nUsage: node scripts/createSuperAdmin.js <email>');
  console.log('Example: node scripts/createSuperAdmin.js admin@example.com');
  process.exit(1);
}

createSuperAdmin(email);
