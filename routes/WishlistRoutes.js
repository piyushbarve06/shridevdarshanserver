const express = require('express');
const router = express.Router();

const {
  addToWishlist,
  removeFromWishlist,
  getWishlistByUser,
  fullUpdateorCreatewishlist,
  getWishlistByIds
} = require('../controller/WishlistController');

// Add to wishlist
router.post('/add', addToWishlist);

// Remove from wishlist
router.post('/remove', removeFromWishlist);

router.post('/setup', fullUpdateorCreatewishlist);

// Get wishlist by user
router.get('/:userId', getWishlistByUser);

router.post('/by-ids', getWishlistByIds);

module.exports = router;
