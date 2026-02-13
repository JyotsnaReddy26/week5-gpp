const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');
const tenantMiddleware = require('../middleware/tenantMiddleware');

router.use(authMiddleware);
router.use(tenantMiddleware);

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.patch('/:taskId/status', taskController.updateTaskStatus);

module.exports = router;
