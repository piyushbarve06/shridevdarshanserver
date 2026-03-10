const express = require('express');
const router = express.Router();
const {
  addToReview,
  getReview
} = require('../controller/ReviewController');

router.get('/:itemType/:itemId', getReview);

router.post('/add-reviews', addToReview);


module.exports = router;