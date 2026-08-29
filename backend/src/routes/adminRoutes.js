const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const {
  createUserValidation,
  createStoreValidation,
  handleValidation,
} = require('../validators/validators');

router.use(protect, authorize('admin'));

router.get('/dashboard', ctrl.dashboard);

router.post('/users', createUserValidation, handleValidation, ctrl.createUser);
router.get('/users', ctrl.listUsers);
router.get('/users/:id', ctrl.getUserDetails);

router.post('/stores', createStoreValidation, handleValidation, ctrl.createStore);
router.get('/stores', ctrl.listStores);

module.exports = router;
