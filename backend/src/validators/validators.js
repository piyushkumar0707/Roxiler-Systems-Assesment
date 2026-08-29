const { body, validationResult } = require('express-validator');

// name: 20-60 chars, address: max 400, password: 8-16 with 1 uppercase + 1 special, email: standard
const nameRule = body('name')
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters');

const addressRule = body('address')
  .optional({ checkFalsy: true })
  .isLength({ max: 400 })
  .withMessage('Address must be at most 400 characters');

const emailRule = body('email').isEmail().withMessage('Invalid email address');

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*(),.?":{}|<>]/)
  .withMessage('Password must contain at least one special character');

const ratingRule = body('value')
  .isInt({ min: 1, max: 5 })
  .withMessage('Rating value must be between 1 and 5');

exports.signupValidation = [nameRule, emailRule, addressRule, passwordRule];
exports.loginValidation = [emailRule, body('password').notEmpty()];
exports.createUserValidation = [
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  body('role').isIn(['admin', 'user', 'store_owner']),
];
exports.createStoreValidation = [nameRule, emailRule, addressRule];
exports.ratingValidation = [ratingRule];
exports.updatePasswordValidation = [
  body('oldPassword').notEmpty().withMessage('Old password is required'),
  body('newPassword')
    .isLength({ min: 8, max: 16 })
    .withMessage('New password must be 8-16 characters')
    .matches(/[A-Z]/)
    .withMessage('New password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage('New password must contain at least one special character'),
];

exports.handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};
