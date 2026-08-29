const bcrypt = require('bcryptjs');
const { Op, fn, col } = require('sequelize');
const { User, Store, Rating, sequelize } = require('../models');

// GET /api/admin/dashboard
exports.dashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load dashboard', error: err.message });
  }
};

// POST /api/admin/users -> create admin or normal user (or store_owner)
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, address, role });
    res.status(201).json({ user: { id: user.id, name, email, address, role } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
};

// GET /api/admin/users?name=&email=&address=&role=&sortBy=&order=
exports.listUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[sortBy, order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']],
      include: [{ model: Store, as: 'ownedStore', attributes: ['id'], required: false }],
    });

    // attach average rating for store_owner role users
    const results = await Promise.all(
      users.map(async (u) => {
        const plain = u.toJSON();
        if (u.role === 'store_owner' && u.ownedStore) {
          const avg = await Rating.findOne({
            where: { storeId: u.ownedStore.id },
            attributes: [[fn('AVG', col('value')), 'avgRating']],
            raw: true,
          });
          plain.rating = avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;
        }
        delete plain.ownedStore;
        return plain;
      })
    );

    res.json({ users: results });
  } catch (err) {
    res.status(500).json({ message: 'Failed to list users', error: err.message });
  }
};

// GET /api/admin/users/:id
exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Store, as: 'ownedStore' }],
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const plain = user.toJSON();
    if (user.role === 'store_owner' && user.ownedStore) {
      const avg = await Rating.findOne({
        where: { storeId: user.ownedStore.id },
        attributes: [[fn('AVG', col('value')), 'avgRating']],
        raw: true,
      });
      plain.rating = avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;
    }
    res.json({ user: plain });
  } catch (err) {
    res.status(500).json({ message: 'Failed to get user', error: err.message });
  }
};

// POST /api/admin/stores
exports.createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const existing = await Store.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Store email already exists' });

    if (ownerId) {
      const owner = await User.findByPk(ownerId);
      if (!owner || owner.role !== 'store_owner') {
        return res.status(400).json({ message: 'ownerId must reference a store_owner user' });
      }
    }

    const store = await Store.create({ name, email, address, ownerId: ownerId || null });
    res.status(201).json({ store });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create store', error: err.message });
  }
};

// GET /api/admin/stores?name=&email=&address=&sortBy=&order=
exports.listStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const stores = await Store.findAll({ where, order: [[sortBy, order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']] });

    const results = await Promise.all(
      stores.map(async (s) => {
        const avg = await Rating.findOne({
          where: { storeId: s.id },
          attributes: [[fn('AVG', col('value')), 'avgRating']],
          raw: true,
        });
        return {
          ...s.toJSON(),
          rating: avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null,
        };
      })
    );

    res.json({ stores: results });
  } catch (err) {
    res.status(500).json({ message: 'Failed to list stores', error: err.message });
  }
};
