const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const propertyController = require('../controllers/propertyController');

/**
 * LAYER 1 — Routes.
 * Only path definitions + middleware wiring. No validation logic,
 * no DB calls — everything delegates straight to the controller.
 */
const router = express.Router();

// Public routes — order matters: '/mine' must be registered before '/:id'
router.get('/', propertyController.listPublic);
router.get('/mine', verifyToken, propertyController.listMine);
router.get('/:id', propertyController.getOne);

// Protected routes
router.post('/', verifyToken, propertyController.create);
router.put('/:id', verifyToken, propertyController.update);
router.delete('/:id', verifyToken, propertyController.remove);

module.exports = router;
