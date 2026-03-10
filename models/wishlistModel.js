const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },

    productId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ShopProduct',
    }],

    pujaId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Puja',
    }],

    samuhikPujaId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SamuhikPooja',
    }],

    prasadId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prasad',
    }],

    chadhawaId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chadhawa',
    }],

    sahityaId: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sahitya',
    }],
  },
  { timestamps: true }
);

wishlistSchema.index({ userId: 1 });

module.exports = mongoose.model('Wishlist', wishlistSchema);
