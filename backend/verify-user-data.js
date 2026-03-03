const mongoose = require('mongoose');
const User = require('./models/User');
const Department = require('./models/Department');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/seminar_hall_booking';

async function verifyUserData() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to MongoDB\n');

    const users = await User.find().sort({ createdAt: -1 });
    const departments = await Department.find();
    
    console.log('='.repeat(80));
    console.log('📋 USER DATA VERIFICATION REPORT');
    console.log('='.repeat(80));
    
    console.log(`\n📊 Database Statistics:`);
    console.log(`   Total Users: ${users.length}`);
    console.log(`   Total Departments: ${departments.length}\n`);

    // Check each user
    let allValid = true;
    const issues = [];

    for (const user of users) {
      console.log(`\n👤 Checking User: ${user.name} (${user.email})`);
      console.log(`   Role: ${user.role}`);
      
      // Check required fields
      const userIssues = [];
      
      if (!user.name || user.name.trim() === '') {
        userIssues.push('❌ Name is missing or empty');
        allValid = false;
      } else {
        console.log(`   ✅ Name: "${user.name}"`);
      }
      
      if (!user.email || user.email.trim() === '') {
        userIssues.push('❌ Email is missing or empty');
        allValid = false;
      } else {
        console.log(`   ✅ Email: "${user.email}"`);
      }
      
      if (!user.role || !['admin', 'hod'].includes(user.role)) {
        userIssues.push('❌ Invalid or missing role');
        allValid = false;
      } else {
        console.log(`   ✅ Role: "${user.role}"`);
      }
      
      // Check password (should be hashed)
      if (!user.password) {
        userIssues.push('❌ Password is missing');
        allValid = false;
      } else if (user.password.length < 20) {
        userIssues.push('⚠️  Password might not be hashed (too short)');
        console.log(`   ⚠️  Password length: ${user.password.length} (should be ~60 for bcrypt hash)`);
      } else {
        console.log(`   ✅ Password: Hashed (${user.password.length} chars)`);
      }
      
      // Check department for HOD users
      if (user.role === 'hod') {
        if (!user.department || user.department.trim() === '') {
          userIssues.push('❌ Department is missing (required for HOD)');
          allValid = false;
          console.log(`   ❌ Department: MISSING`);
        } else {
          console.log(`   ✅ Department: "${user.department}"`);
          
          // Verify department exists in Department collection
          const dept = departments.find(d => 
            d.name.toLowerCase() === user.department.toLowerCase() ||
            d.code.toLowerCase() === user.department.toLowerCase()
          );
          
          if (!dept) {
            userIssues.push(`⚠️  Department "${user.department}" not found in Department collection`);
            console.log(`   ⚠️  Department "${user.department}" not found in departments table`);
          } else {
            console.log(`   ✅ Department exists: "${dept.name}" (Code: ${dept.code})`);
            // Check if department name matches exactly
            if (dept.name.toLowerCase() !== user.department.toLowerCase()) {
              userIssues.push(`⚠️  Department name mismatch: User has "${user.department}" but Department has "${dept.name}"`);
              console.log(`   ⚠️  Name mismatch: User="${user.department}" vs Department="${dept.name}"`);
            }
          }
        }
      } else {
        console.log(`   ✅ Department: N/A (Admin user)`);
      }
      
      // Check timestamps
      if (!user.createdAt) {
        userIssues.push('❌ Created timestamp is missing');
        allValid = false;
      } else {
        console.log(`   ✅ Created: ${user.createdAt}`);
      }
      
      if (!user.updatedAt) {
        userIssues.push('❌ Updated timestamp is missing');
        allValid = false;
      } else {
        console.log(`   ✅ Updated: ${user.updatedAt}`);
      }
      
      if (userIssues.length > 0) {
        issues.push({
          user: user.email,
          issues: userIssues
        });
        console.log(`\n   ⚠️  Issues found:`);
        userIssues.forEach(issue => console.log(`      ${issue}`));
      } else {
        console.log(`\n   ✅ All fields are valid and properly stored`);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('📊 SUMMARY');
    console.log('='.repeat(80));
    
    const admins = users.filter(u => u.role === 'admin');
    const hods = users.filter(u => u.role === 'hod');
    
    console.log(`\n   Total Users: ${users.length}`);
    console.log(`   - Admins: ${admins.length}`);
    console.log(`   - HODs: ${hods.length}`);
    
    if (issues.length === 0) {
      console.log(`\n✅ SUCCESS: All user information is stored perfectly in the database!`);
      console.log(`   - All required fields are present`);
      console.log(`   - All passwords are properly hashed`);
      console.log(`   - All HOD users have valid departments`);
      console.log(`   - All timestamps are set correctly`);
    } else {
      console.log(`\n⚠️  WARNING: Found ${issues.length} user(s) with issues:`);
      issues.forEach(({ user, issues: userIssues }) => {
        console.log(`\n   User: ${user}`);
        userIssues.forEach(issue => console.log(`      ${issue}`));
      });
      allValid = false;
    }

    // Check for orphaned users (HODs without matching departments)
    const orphanedHods = hods.filter(hod => {
      if (!hod.department) return true;
      return !departments.find(d => 
        d.name.toLowerCase() === hod.department.toLowerCase() ||
        d.code.toLowerCase() === hod.department.toLowerCase()
      );
    });
    
    if (orphanedHods.length > 0) {
      console.log(`\n⚠️  Found ${orphanedHods.length} HOD user(s) with departments that don't exist:`);
      orphanedHods.forEach(hod => {
        console.log(`   - ${hod.name} (${hod.email}): Department "${hod.department}" not found`);
      });
    }

    process.exit(allValid ? 0 : 1);
  } catch (error) {
    console.error('❌ Error verifying user data:', error);
    process.exit(1);
  }
}

verifyUserData();

