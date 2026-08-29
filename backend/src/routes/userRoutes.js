const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { ratingValidation, handleValidation } = require('../validators/validators');

router.use(protect, authorize('user'));

router.get('/stores', ctrl.listStores);
router.post('/stores/:storeId/rating', ratingValidation, handleValidation, ctrl.submitOrUpdateRating);

module.exports = router;
