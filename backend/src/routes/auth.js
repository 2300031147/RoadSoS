const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { register, login } = require('../controllers/authController');

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('phone').trim().notEmpty().isLength({ min: 10, max: 15 }).withMessage('Valid phone required.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('role').optional().isIn(['user', 'hospital', 'police', 'ambulance', 'admin']).withMessage('Invalid role'),
  body('serviceId').optional().isInt().withMessage('Invalid serviceId'),
], validate, register);

router.post('/login', [
  body('phone').trim().notEmpty().withMessage('Phone is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
], validate, login);

module.exports = router;
