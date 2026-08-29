require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../models');

// Creates a default system administrator account.
// Run with: npm run seed
(async () => {
  try {
    await sequelize.sync();

    const email = 'admin@storerating.com';
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      console.log('Admin already exists:', email);
      process.exit(0);
    }

    const hashed = await bcrypt.hash('Admin@1234', 10);
    await User.create({
      name: 'System Administrator Account User', // >= 20 chars
      email,
      password: hashed,
      address: 'HQ Office',
      role: 'admin',
    });

    console.log('Seeded admin user:');
    console.log('  email:', email);
    console.log('  password: Admin@1234');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();
