const router   = require('express').Router();
const { body } = require('express-validator');
const ctrl     = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/',      ctrl.list);
router.get('/:id',   ctrl.get);
router.post('/',     [body('title').trim().notEmpty().withMessage('Title required')], ctrl.create);
router.put('/:id',   ctrl.update);
router.delete('/:id',ctrl.remove);

module.exports = router;
