const router = require('express').Router();
const { getSummary, getMonthlyTrends } = require('../controller/dashboardController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard').default;

router.use(protect);
router.use(roleGuard('analyst', 'admin'));

router.get('/summary', getSummary);
router.get('/trends', getMonthlyTrends);

module.exports = router;