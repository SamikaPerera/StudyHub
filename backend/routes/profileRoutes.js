const router = require('express').Router();
const ctrl   = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const { avatarUpload } = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/',                     ctrl.getProfile);
router.put('/',                     ctrl.updateProfile);
router.post('/avatar',  avatarUpload.single('avatar'), ctrl.uploadAvatar);
router.put('/password',             ctrl.changePassword);
router.post('/study-session',       ctrl.logSession);
router.get('/stats',                ctrl.getStats);
router.get('/notifications',        ctrl.getNotifications);
router.put('/notifications/read',   ctrl.markNotifRead);

module.exports = router;
