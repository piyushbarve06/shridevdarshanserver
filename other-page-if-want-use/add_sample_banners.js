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

// Sample banner data
const sampleBanners = [
  {
    uid: '1001',
    title: 'Welcome to Dev Darshan',
    subtitle: 'Your spiritual journey begins here',
    image: 'assets/images/homecarousal01.png',
    link: '',
    position: 'top',
    order: 1,
    isActive: true
  },
  {
    uid: '1002',
    title: 'Daily Aarti Live',
    subtitle: 'Join us for daily prayers and spiritual connection',
    image: 'assets/images/homecarousal02.png',
    link: '',
    position: 'top',
    order: 2,
    isActive: true
  },
  {
    uid: '1003',
    title: 'Spiritual Content',
    subtitle: 'Discover divine wisdom and sacred teachings',
    image: 'assets/images/homecarousal03.png',
    link: '',
    position: 'top',
    order: 3,
    isActive: true
  },
  {
    uid: '1004',
    title: 'Temple Darshan',
    subtitle: 'Experience virtual temple visits',
    image: 'assets/images/homecarousal04.png',
    link: '',
    position: 'top',
    order: 4,
    isActive: true
  }
];

// Add sample banners
const addSampleBanners = async () => {
  try {
    // Clear existing banners (optional)
    await Banner.deleteMany({});
    console.log('🗑️ Cleared existing banners');

    // Add sample banners
    const createdBanners = await Banner.insertMany(sampleBanners);
    console.log(`✅ Successfully added ${createdBanners.length} sample banners:`);
    
    createdBanners.forEach((banner, index) => {
      console.log(`   ${index + 1}. ${banner.title} (${banner.position})`);
    });

  } catch (error) {
    console.error('❌ Error adding sample banners:', error);
  }
};

// Main function
const main = async () => {
  console.log('🚀 Starting banner setup...');
  await connectDB();
  await addSampleBanners();
  
  console.log('✅ Banner setup completed!');
  process.exit(0);
};

// Run the script
main().catch((error) => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});