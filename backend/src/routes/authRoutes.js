const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const {
  signupValidation,
  loginValidation,
  updatePasswordValidation,
  handleValidation,
} = require('../validators/validators');

router.post('/signup', signupValidation, handleValidation, ctrl.signup);
router.post('/login', loginValidation, handleValidation, ctrl.login);
router.post('/logout', protect, ctrl.logout);
router.get('/me', protect, ctrl.me);
router.put('/update-password', protect, updatePasswordValidation, handleValidation, ctrl.updatePassword);

module.exports = router;
