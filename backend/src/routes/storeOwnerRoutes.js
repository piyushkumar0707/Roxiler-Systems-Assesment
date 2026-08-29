const router = require('express').Router();
const ctrl = require('../controllers/storeOwnerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('store_owner'));

router.get('/dashboard', ctrl.dashboard);

module.exports = router;
