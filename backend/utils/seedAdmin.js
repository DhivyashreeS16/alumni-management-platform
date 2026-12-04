const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { initDb } = require('../config/db');
const { findByEmail, createUser } = require('../models/userModel');

dotenv.config();

/**
 * Seed initial system Admin user securely
 */
const seedAdmin = async () => {
  await initDb();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@alumninexus.ai';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123!';
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  try {
    const existingAdmin = await findByEmail(adminEmail);
    if (existingAdmin) {
      console.log(`ℹ️ Admin account already exists (${adminEmail}). Seed skipped.`);
      return existingAdmin;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const newAdmin = await createUser({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      department: 'Administration',
      graduation_year: null,
      company: 'Alumni Nexus AI Platform'
    });

    console.log('✅ System Admin Account Seeded Successfully!');
    console.log(`   Email: ${newAdmin.email}`);
    console.log(`   Role: ${newAdmin.role}`);
    return newAdmin;
  } catch (error) {
    console.error('❌ Error seeding admin user:', error.message);
    throw error;
  }
};

if (require.main === module) {
  seedAdmin().then(() => process.exit(0));
}

module.exports = seedAdmin;
