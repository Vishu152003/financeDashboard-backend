const router = require('express').Router();
const { getAllUsers, updateUserRole, toggleUserStatus } = require('../controller/userController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard').default;

router.use(protect)
router.use(roleGuard('admin'));

router.get('/', getAllUsers);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', toggleUserStatus);

module.exports = router;