const router   = require('express').Router();
const { body } = require('express-validator');
const ctrl     = require('../controllers/resourceController');
const { protect } = require('../middleware/authMiddleware');
const { resourceUpload } = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/',                ctrl.list);
router.get('/:id',             ctrl.get);
router.get('/:id/download',    ctrl.download);
router.post('/', resourceUpload.single('file'), [body('title').trim().notEmpty().withMessage('Title required')], ctrl.create);
router.put('/:id',             ctrl.update);
router.delete('/:id',          ctrl.remove);

module.exports = router;
