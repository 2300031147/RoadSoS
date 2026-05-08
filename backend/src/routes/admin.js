const router = require('express').Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getAllIncidents, getAllServices, createService, updateService, deleteService, getAnalytics, dispatchService } = require('../controllers/adminController');

router.use(authenticate, requireAdmin);

router.get('/incidents', getAllIncidents);
router.get('/services', getAllServices);
router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);
router.get('/analytics', getAnalytics);
router.post('/dispatch', dispatchService);

module.exports = router;
