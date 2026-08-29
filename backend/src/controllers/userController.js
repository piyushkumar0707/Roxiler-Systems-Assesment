const { Op, fn, col } = require('sequelize');
const { Store, Rating } = require('../models');

// GET /api/stores?name=&address=&sortBy=&order=
// Lists stores with overall rating + this user's own submitted rating
exports.listStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const stores = await Store.findAll({ where, order: [[sortBy, order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']] });

    const results = await Promise.all(
      stores.map(async (s) => {
        const avg = await Rating.findOne({
          where: { storeId: s.id },
          attributes: [[fn('AVG', col('value')), 'avgRating']],
          raw: true,
        });
        const myRating = await Rating.findOne({
          where: { storeId: s.id, userId: req.user.id },
        });
        return {
          id: s.id,
          name: s.name,
          address: s.address,
          overallRating: avg && avg.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null,
          myRating: myRating ? myRating.value : null,
        };
      })
    );

    res.json({ stores: results });
  } catch (err) {
    res.status(500).json({ message: 'Failed to list stores', error: err.message });
  }
};

// POST /api/stores/:storeId/rating  { value }
// Creates or updates (upsert) the logged-in user's rating for a store
exports.submitOrUpdateRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { value } = req.body;

    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const [rating, created] = await Rating.findOrCreate({
      where: { userId: req.user.id, storeId },
      defaults: { value },
    });

    if (!created) {
      rating.value = value;
      await rating.save();
    }

    res.status(created ? 201 : 200).json({ rating });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit rating', error: err.message });
  }
};
