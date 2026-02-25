const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  generatePlan,
  generateActivity,
  generateExplanation,
} = require('../controllers/aiController');

router.post('/plan', authMiddleware, generatePlan);
router.post('/activity', authMiddleware, generateActivity);
router.post('/explain', authMiddleware, generateExplanation);

module.exports = router;
