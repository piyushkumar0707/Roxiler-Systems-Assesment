require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Store, Rating } = require('../models');

const hash = (pw) => bcrypt.hash(pw, 10);

const storeOwners = [
  { name: 'David Martinez Store Owner', email: 'david.martinez@storeowner.com', password: 'Owner@1234', address: '45 Oak Avenue, Springfield, IL 62701', role: 'store_owner' },
  { name: 'Priya Sharma Retail Store Owner', email: 'priya.sharma@storeowner.com', password: 'Owner@5678', address: '88 Maple Street, Austin, TX 78701', role: 'store_owner' },
  { name: 'James Wilson Shop Owner Account', email: 'james.wilson@storeowner.com', password: 'Owner@9012', address: '12 Pine Road, Denver, CO 80201', role: 'store_owner' },
  { name: 'Emily Chen Business Owner Account', email: 'emily.chen@storeowner.com', password: 'Owner@3456', address: '200 Birch Lane, Seattle, WA 98101', role: 'store_owner' },
];

const storeData = [
  { name: 'Martinez Fresh Grocery Market Store', email: 'contact@martinezfresh.com', address: '101 Main Street, Springfield, IL 62701', ownerEmail: 'david.martinez@storeowner.com' },
  { name: 'Priya Fashion Boutique and Clothing', email: 'hello@priyafashion.com', address: '55 Congress Avenue, Austin, TX 78702', ownerEmail: 'priya.sharma@storeowner.com' },
  { name: 'Wilson Electronics and Gadgets Store', email: 'support@wilsonelectronics.com', address: '78 Tech Park Blvd, Denver, CO 80202', ownerEmail: 'james.wilson@storeowner.com' },
  { name: 'Emily Chen Organic Wellness Center', email: 'info@chenwellness.com', address: '310 Capitol Hill Ave, Seattle, WA 98102', ownerEmail: 'emily.chen@storeowner.com' },
];

const normalUsers = [
  { name: 'Alice Johnson Regular Customer User', email: 'alice.johnson@example.com', password: 'Alice@1234', address: '5 Elm Street, Chicago, IL 60601', role: 'user' },
  { name: 'Bob Williams Frequent Shopper User', email: 'bob.williams@example.com', password: 'Bob@12345', address: '22 River Road, Houston, TX 77001', role: 'user' },
  { name: 'Carol Davis Shopping Enthusiast User', email: 'carol.davis@example.com', password: 'Carol@1234', address: '9 Valley Drive, Phoenix, AZ 85001', role: 'user' },
  { name: 'Frank Thompson Online Reviewer User', email: 'frank.thompson@example.com', password: 'Frank@1234', address: '67 Hill Terrace, Miami, FL 33101', role: 'user' },
  { name: 'Grace Lee Community Member User One', email: 'grace.lee@example.com', password: 'Grace@1234', address: '14 Sunset Blvd, Los Angeles, CA 90001', role: 'user' },
  { name: 'Henry Brown Local Store Rater User', email: 'henry.brown@example.com', password: 'Henry@1234', address: '33 Harbor View, Boston, MA 02101', role: 'user' },
];

const ratingsMap = {
  'alice.johnson@example.com': { 'contact@martinezfresh.com': 5, 'hello@priyafashion.com': 4, 'support@wilsonelectronics.com': 3, 'info@chenwellness.com': 5 },
  'bob.williams@example.com': { 'contact@martinezfresh.com': 4, 'hello@priyafashion.com': 5, 'support@wilsonelectronics.com': 4 },
  'carol.davis@example.com': { 'contact@martinezfresh.com': 3, 'info@chenwellness.com': 4, 'hello@priyafashion.com': 2 },
  'frank.thompson@example.com': { 'support@wilsonelectronics.com': 5, 'contact@martinezfresh.com': 4, 'info@chenwellness.com': 3 },
  'grace.lee@example.com': { 'hello@priyafashion.com': 3, 'support@wilsonelectronics.com': 4, 'contact@martinezfresh.com': 5 },
  'henry.brown@example.com': { 'info@chenwellness.com': 5, 'hello@priyafashion.com': 4, 'support@wilsonelectronics.com': 2 },
};

(async () => {
  try {
    await sequelize.sync();
    console.log('Starting seed...\n');

    // Admin
    const adminEmail = 'admin@storerating.com';
    if (!await User.findOne({ where: { email: adminEmail } })) {
      await User.create({ name: 'System Administrator Account User', email: adminEmail, password: await hash('Admin@1234'), address: 'HQ Office', role: 'admin' });
      console.log('Admin created');
    } else { console.log('Admin already exists'); }

    // Store Owners
    const ownerMap = {};
    for (const o of storeOwners) {
      const ex = await User.findOne({ where: { email: o.email } });
      ownerMap[o.email] = ex || await User.create({ ...o, password: await hash(o.password) });
      console.log((ex ? 'Exists' : 'Created') + ': ' + o.email);
    }

    // Stores
    const storeMap = {};
    for (const s of storeData) {
      const ex = await Store.findOne({ where: { email: s.email } });
      storeMap[s.email] = ex || await Store.create({ name: s.name, email: s.email, address: s.address, ownerId: ownerMap[s.ownerEmail]?.id || null });
      console.log((ex ? 'Exists' : 'Created') + ': ' + s.name);
    }

    // Normal Users
    const userMap = {};
    for (const u of normalUsers) {
      const ex = await User.findOne({ where: { email: u.email } });
      userMap[u.email] = ex || await User.create({ ...u, password: await hash(u.password) });
      console.log((ex ? 'Exists' : 'Created') + ': ' + u.email);
    }

    // Ratings
    let ratingCount = 0;
    for (const [userEmail, stores] of Object.entries(ratingsMap)) {
      const user = userMap[userEmail];
      if (!user) continue;
      for (const [storeEmail, value] of Object.entries(stores)) {
        const store = storeMap[storeEmail];
        if (!store) continue;
        const [, created] = await Rating.findOrCreate({ where: { userId: user.id, storeId: store.id }, defaults: { value } });
        if (created) ratingCount++;
      }
    }

    console.log('\nSeed complete!');
    console.log('Users:  ', await User.count());
    console.log('Stores: ', await Store.count());
    console.log('Ratings:', await Rating.count());
    console.log('\nCredentials:');
    console.log('  admin@storerating.com          / Admin@1234');
    console.log('  david.martinez@storeowner.com  / Owner@1234');
    console.log('  priya.sharma@storeowner.com    / Owner@5678');
    console.log('  james.wilson@storeowner.com    / Owner@9012');
    console.log('  emily.chen@storeowner.com      / Owner@3456');
    console.log('  alice.johnson@example.com      / Alice@1234');
    console.log('  bob.williams@example.com       / Bob@12345');
    console.log('  carol.davis@example.com        / Carol@1234');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
})();
