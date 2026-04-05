const router = require('express').Router();
const { register, login, getMe } = require('../controller/authController');
const { protect } = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../validators/authValidators');

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);

module.exports = router;