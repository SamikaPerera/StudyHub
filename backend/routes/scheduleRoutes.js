const router   = require('express').Router();
const { body } = require('express-validator');
const ctrl     = require('../controllers/scheduleController');
const { protect } = require('../middleware/authMiddleware');

const rules = [
  body('title').trim().notEmpty().withMessage('Title required'),
  body('day_of_week').notEmpty().withMessage('Day required'),
  body('start_time').notEmpty().withMessage('Start time required'),
  body('end_time').notEmpty().withMessage('End time required'),
];

router.use(protect);

router.get('/',      ctrl.list);
router.get('/:id',   ctrl.get);
router.post('/',     rules, ctrl.create);
router.put('/:id',   ctrl.update);
router.delete('/:id',ctrl.remove);

module.exports = router;
