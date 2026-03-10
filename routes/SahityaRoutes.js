const express = require('express');
const router = express.Router();
const { sahityaCategoryController, sahityaController } = require('../controller/SahityaController');
const { uploadConfigs } = require('../middleware/uploadMiddleware');

// Sahitya Category Routes
router.get('/categories', sahityaCategoryController.getAllCategories);
router.get('/categories/:id', sahityaCategoryController.getCategoryById);
router.post('/categories', sahityaCategoryController.createCategory);
router.put('/categories/:id', sahityaCategoryController.updateCategory);
router.delete('/categories/:id', sahityaCategoryController.deleteCategory);

// Convenience endpoints for fetching items by category and search
router.get('/category/:categoryId', sahityaController.getItemsByCategory);
router.get('/search', sahityaController.searchSahitya);
router.get('/item/:itemId', sahityaController.getSahityaById);

// Sahitya Routes
router.get('/', sahityaController.getAllSahitya);
router.get('/:id', sahityaController.getSahityaById);
router.post('/', uploadConfigs.mixedFiles, sahityaController.createSahitya);
router.put('/:id', uploadConfigs.mixedFiles, sahityaController.updateSahitya);
router.delete('/:id', sahityaController.deleteSahitya);

module.exports = router;