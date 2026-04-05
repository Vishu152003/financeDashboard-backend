const router = require('express').Router();
const { getRecords, createRecord, updateRecord, deleteRecord } = require('../controller/recordController');
const { protect } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard').default;
const { recordValidation } = require('../validators/recordValidators');

router.use(protect);

router.get('/', roleGuard('viewer', 'analyst', 'admin'), getRecords);
router.post('/', roleGuard('admin'), ...recordValidation, createRecord);
router.patch('/:id', roleGuard('admin'), updateRecord);
router.delete('/:id', roleGuard('admin'), deleteRecord);

module.exports = router;