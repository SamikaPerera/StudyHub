const router = require('express').Router();
const { body } = require('express-validator');
const authCtrl = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
];

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

router.post('/register', registerRules, authCtrl.register);
router.post('/login',    loginRules,    authCtrl.login);
router.get('/me',        protect,       authCtrl.getMe);

module.exports = router;
