require("dotenv").config();
const mongoose = require('mongoose');
const Banner = require('../models/bannerModel');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Network banner data with real URLs
const networkBanners = [
  {
    uid: '2001',
    title: 'Divine Blessings',
    subtitle: 'Experience the power of prayer and devotion',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=400&fit=crop',
    link: 'https://example.com/divine-blessings',
    position: 'top',
    order: 1,
    isActive: true
  },
  {
    uid: '2002',
    title: 'Temple Architecture',
    subtitle: 'Marvel at the beauty of sacred spaces',
    image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&h=400&fit=crop',
    link: 'https://example.com/temple-architecture',
    position: 'top',
    order: 2,
    isActive: true
  },
  {
    uid: '2003',
    title: 'Spiritual Journey',
    subtitle: 'Begin your path to enlightenment',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
    link: '',
    position: 'top',
    order: 3,
    isActive: true
  }
];

// Add network banners
const addNetworkBanners = async () => {
  try {
    // Clear existing banners
    await Banner.deleteMany({});
    console.log('🗑️ Cleared existing banners');

    // Add network banners
    const createdBanners = await Banner.insertMany(networkBanners);
    console.log(`✅ Successfully added ${createdBanners.length} network banners:`);
    
    createdBanners.forEach((banner, index) => {
      console.log(`   ${index + 1}. ${banner.title}`);
      console.log(`      Image: ${banner.image}`);
      console.log(`      Link: ${banner.link || 'No link'}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error adding network banners:', error);
  }
};

// Main function
const main = async () => {
  console.log('🚀 Adding network banners...');
  await connectDB();
  await addNetworkBanners();
  
  console.log('✅ Network banners setup completed!');
  process.exit(0);
};

// Run the script
main().catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});