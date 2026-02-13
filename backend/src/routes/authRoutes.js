const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register-tenant', authController.registerTenant);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);
// logout is client-side only for JWT, or blacklist token (not implemented for simplicity)

module.exports = router;
