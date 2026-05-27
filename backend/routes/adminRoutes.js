const router = require('express').Router();
const ctrl   = require('../controllers/adminController');
const { protect }    = require('../middleware/authMiddleware');
const { adminOnly }  = require('../middleware/adminMiddleware');

router.use(protect, adminOnly);

router.get('/stats',            ctrl.getDashboardStats);
router.get('/users',            ctrl.listUsers);
router.put('/users/:id/toggle', ctrl.toggleUser);
router.delete('/users/:id',     ctrl.deleteUser);
router.get('/resources',        ctrl.listResources);

module.exports = router;
