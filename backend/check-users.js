const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/seminar_hall_booking';

async function checkUsers() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB\n');

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    console.log(`📊 Total Users: ${users.length}\n`);
    console.log('='.repeat(80));
    
    if (users.length === 0) {
      console.log('⚠️  No users found in the database.');
      process.exit(0);
    }

    users.forEach((user, index) => {
      console.log(`\n👤 User ${index + 1}:`);
      console.log(`   ID: ${user._id}`);
      console.log(`   Name: ${user.name || '❌ MISSING'}`);
      console.log(`   Email: ${user.email || '❌ MISSING'}`);
      console.log(`   Role: ${user.role || '❌ MISSING'}`);
      console.log(`   Department: ${user.department || (user.role === 'hod' ? '❌ MISSING (Required for HOD)' : 'N/A (Admin)')}`);
      console.log(`   Created: ${user.createdAt || '❌ MISSING'}`);
      console.log(`   Updated: ${user.updatedAt || '❌ MISSING'}`);
      
      // Validation checks
      const issues = [];
      if (!user.name) issues.push('Name is missing');
      if (!user.email) issues.push('Email is missing');
      if (!user.role) issues.push('Role is missing');
      if (user.role === 'hod' && !user.department) issues.push('Department is missing (required for HOD)');
      if (!user.createdAt) issues.push('Created timestamp is missing');
      if (!user.updatedAt) issues.push('Updated timestamp is missing');
      
      if (issues.length > 0) {
        console.log(`   ⚠️  Issues: ${issues.join(', ')}`);
      } else {
        console.log(`   ✅ All fields are properly stored`);
      }
    });

    console.log('\n' + '='.repeat(80));
    
    // Summary
    const admins = users.filter(u => u.role === 'admin');
    const hods = users.filter(u => u.role === 'hod');
    const hodsWithoutDept = hods.filter(u => !u.department);
    
    console.log('\n📈 Summary:');
    console.log(`   Admins: ${admins.length}`);
    console.log(`   HODs: ${hods.length}`);
    if (hodsWithoutDept.length > 0) {
      console.log(`   ⚠️  HODs without department: ${hodsWithoutDept.length}`);
    }
    
    const usersWithIssues = users.filter(u => {
      return !u.name || !u.email || !u.role || 
             (u.role === 'hod' && !u.department) ||
             !u.createdAt || !u.updatedAt;
    });
    
    if (usersWithIssues.length === 0) {
      console.log('\n✅ All user information is stored perfectly in the database!');
    } else {
      console.log(`\n⚠️  ${usersWithIssues.length} user(s) have missing or incomplete information.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking users:', error);
    process.exit(1);
  }
}

checkUsers();

