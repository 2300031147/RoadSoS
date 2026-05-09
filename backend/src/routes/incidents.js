const router = require('express').Router();
const { body, query, param } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { triggerSOS, getIncident, getHistory, updateStatus, postLocation, updateResponderStatus, updateVitals } = require('../controllers/incidentController');

router.post(
  '/sos',
  authenticate,
  [
    body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('notes').optional().isString()
  ],
  validate,
  triggerSOS
);

router.get(
  '/history',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  getHistory
);

router.get('/:id', authenticate, [param('id').isInt()], validate, getIncident);

router.patch(
  '/:id/status',
  authenticate,
  [
    param('id').isInt(),
    body('status').isIn(['open', 'active', 'resolved'])
  ],
  validate,
  updateStatus
);

router.post(
  '/:id/location',
  authenticate,
  [
    param('id').isInt(),
    body('serviceId').isInt(),
    body('lat').isFloat({ min: -90, max: 90 }),
    body('lng').isFloat({ min: -180, max: 180 })
  ],
  validate,
  postLocation
);

router.patch(
  '/:id/responder/:responderId/status',
  authenticate,
  [
    param('id').isInt(),
    param('responderId').isInt(),
    body('status').isIn(['dispatched', 'en_route', 'arrived'])
  ],
  validate,
  updateResponderStatus
);

router.post(
  '/:id/vitals',
  authenticate,
  [
    param('id').isInt(),
    body('heartRate').optional().isInt(),
    body('bloodPressureSys').optional().isInt(),
    body('bloodPressureDia').optional().isInt(),
    body('oxygenLevel').optional().isInt(),
    body('consciousness').optional().isString(),
    body('traumaDetails').optional().isString()
  ],
  validate,
  updateVitals
);

module.exports = router;
