const express = require('express');
const { listUsers } = require('../controllers/adminController');
const { requireAuth, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, authorizeRoles('admin'));
router.get('/users', listUsers);

module.exports = router;
