require("dotenv").config();
const mongoose = require('mongoose');
const Puja = require('../models/pujaModel');
const PujaCategory = require('../models/PujaCategory');
const PujaTag = require('../models/pujaTag');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const sampleCategories = [
  {
    uid: 'cat_001',
    name: 'Festival Pujas',
    description: 'Special pujas for festivals and celebrations',
    image: 'https://example.com/festival.jpg',
    isActive: true
  },
  {
    uid: 'cat_002',
    name: 'Daily Pujas',
    description: 'Regular daily worship and prayers',
    image: 'https://example.com/daily.jpg',
    isActive: true
  },
  {
    uid: 'cat_003',
    name: 'Special Occasions',
    description: 'Pujas for special life events',
    image: 'https://example.com/special.jpg',
    isActive: true
  }
];

const sampleTags = [
  {
    uid: 'tag_001',
    name: 'Peace in home',
    color: '#4CAF50',
    isActive: true
  },
  {
    uid: 'tag_002',
    name: 'Family harmony',
    color: '#2196F3',
    isActive: true
  },
  {
    uid: 'tag_003',
    name: 'Prosperity',
    color: '#FF9800',
    isActive: true
  },
  {
    uid: 'tag_004',
    name: 'Health & Wellness',
    color: '#9C27B0',
    isActive: true
  },
  {
    uid: 'tag_005',
    name: 'Success',
    color: '#F44336',
    isActive: true
  }
];

const samplePujas = [
  {
    uid: 'puja_001',
    title: 'Ujjain Mahakal Darshan',
    subtitle: 'Shringaar Darshan',
    description: 'Experience the divine blessings of Lord Mahakal with special Shringaar Darshan. This sacred ritual brings peace, prosperity and removes obstacles from your life.',
    category: 'Festival Pujas',
    price: 351,
    discount: 100,
    tags: ['Peace in home', 'Family harmony', 'Prosperity'],
    images: [
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=500',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500'
    ],
    duration: '2 hours',
    isActive: true
  },
  {
    uid: 'puja_002',
    title: 'Somnath Shringar Darshan',
    subtitle: 'Divine Blessings',
    description: 'Seek the divine blessings of Lord Somnath with this special Shringar Darshan. Perfect for bringing harmony and peace to your family.',
    category: 'Daily Pujas',
    price: 251,
    discount: 0,
    tags: ['Peace in home', 'Family harmony'],
    images: [
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500'
    ],
    duration: '1.5 hours',
    isActive: true
  },
  {
    uid: 'puja_003',
    title: 'Satyanarayan Puja',
    subtitle: 'Complete Ritual',
    description: 'Traditional Satyanarayan Puja performed with all rituals and mantras. Brings prosperity, success and removes all obstacles.',
    category: 'Special Occasions',
    price: 501,
    discount: 51,
    tags: ['Prosperity', 'Success', 'Family harmony'],
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500'
    ],
    duration: '3 hours',
    isActive: true
  },
  {
    uid: 'puja_004',
    title: 'Ganesh Puja',
    subtitle: 'Obstacle Remover',
    description: 'Invoke the blessings of Lord Ganesh to remove obstacles and bring success in all endeavors.',
    category: 'Festival Pujas',
    price: 301,
    discount: 50,
    tags: ['Success', 'Prosperity'],
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500'
    ],
    duration: '2 hours',
    isActive: true
  },
  {
    uid: 'puja_005',
    title: 'Lakshmi Puja',
    subtitle: 'Wealth & Prosperity',
    description: 'Special Lakshmi Puja for wealth, prosperity and abundance. Perfect for business success and financial growth.',
    category: 'Festival Pujas',
    price: 401,
    discount: 0,
    tags: ['Prosperity', 'Success'],
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500'
    ],
    duration: '2.5 hours',
    isActive: true
  }
];

async function addSampleData() {
  try {
    console.log('Adding sample categories...');
    await PujaCategory.deleteMany({}); // Clear existing
    await PujaCategory.insertMany(sampleCategories);
    console.log('Categories added successfully!');

    console.log('Adding sample tags...');
    await PujaTag.deleteMany({}); // Clear existing
    await PujaTag.insertMany(sampleTags);
    console.log('Tags added successfully!');

    console.log('Adding sample pujas...');
    await Puja.deleteMany({}); // Clear existing
    await Puja.insertMany(samplePujas);
    console.log('Pujas added successfully!');

    console.log('Sample data added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding sample data:', error);
    process.exit(1);
  }
}

addSampleData();