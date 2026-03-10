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

// Banner management functions
class BannerManager {
  
  // List all banners
  static async listBanners() {
    try {
      const banners = await Banner.find().sort({ position: 1, order: 1 });
      console.log(`📊 Found ${banners.length} banners:`);
      console.log('');
      
      banners.forEach((banner, index) => {
        console.log(`${index + 1}. ${banner.title}`);
        console.log(`   ID: ${banner._id}`);
        console.log(`   Position: ${banner.position}`);
        console.log(`   Order: ${banner.order}`);
        console.log(`   Active: ${banner.isActive ? '✅' : '❌'}`);
        console.log(`   Image: ${banner.image}`);
        console.log(`   Link: ${banner.link || 'No link'}`);
        console.log('');
      });
      
      return banners;
    } catch (error) {
      console.error('❌ Error listing banners:', error);
      return [];
    }
  }

  // Add a new banner
  static async addBanner(bannerData) {
    try {
      const uid = Math.floor(1000000 + Math.random() * 9000000);
      
      const newBanner = new Banner({
        uid: uid.toString(),
        title: bannerData.title,
        subtitle: bannerData.subtitle || '',
        image: bannerData.image,
        link: bannerData.link || '',
        position: bannerData.position || 'top',
        order: bannerData.order || 0,
        isActive: bannerData.isActive !== undefined ? bannerData.isActive : true
      });

      const savedBanner = await newBanner.save();
      console.log(`✅ Banner "${savedBanner.title}" added successfully`);
      console.log(`   ID: ${savedBanner._id}`);
      
      return savedBanner;
    } catch (error) {
      console.error('❌ Error adding banner:', error);
      return null;
    }
  }

  // Update banner status
  static async toggleBannerStatus(bannerId) {
    try {
      const banner = await Banner.findById(bannerId);
      if (!banner) {
        console.log('❌ Banner not found');
        return null;
      }

      banner.isActive = !banner.isActive;
      await banner.save();
      
      console.log(`✅ Banner "${banner.title}" ${banner.isActive ? 'activated' : 'deactivated'}`);
      return banner;
    } catch (error) {
      console.error('❌ Error updating banner status:', error);
      return null;
    }
  }

  // Delete banner
  static async deleteBanner(bannerId) {
    try {
      const banner = await Banner.findById(bannerId);
      if (!banner) {
        console.log('❌ Banner not found');
        return false;
      }

      await Banner.findByIdAndDelete(bannerId);
      console.log(`✅ Banner "${banner.title}" deleted successfully`);
      return true;
    } catch (error) {
      console.error('❌ Error deleting banner:', error);
      return false;
    }
  }

  // Reset to default banners
  static async resetToDefaults() {
    try {
      // Clear all banners
      await Banner.deleteMany({});
      console.log('🗑️ Cleared all existing banners');

      // Add default banners
      const defaultBanners = [
        {
          title: 'Welcome to Dev Darshan',
          subtitle: 'Your spiritual journey begins here',
          image: 'assets/images/homecarousal01.png',
          position: 'top',
          order: 1
        },
        {
          title: 'Daily Aarti Live',
          subtitle: 'Join us for daily prayers and spiritual connection',
          image: 'assets/images/homecarousal02.png',
          position: 'top',
          order: 2
        },
        {
          title: 'Spiritual Content',
          subtitle: 'Discover divine wisdom and sacred teachings',
          image: 'assets/images/homecarousal03.png',
          position: 'top',
          order: 3
        }
      ];

      for (const bannerData of defaultBanners) {
        await this.addBanner(bannerData);
      }

      console.log('✅ Default banners restored');
    } catch (error) {
      console.error('❌ Error resetting banners:', error);
    }
  }
}

// Command line interface
const main = async () => {
  await connectDB();
  
  const command = process.argv[2];
  const param = process.argv[3];

  switch (command) {
    case 'list':
      await BannerManager.listBanners();
      break;
      
    case 'add':
      if (!param) {
        console.log('❌ Please provide banner title');
        console.log('Usage: node banner_manager.js add "Banner Title"');
        break;
      }
      await BannerManager.addBanner({
        title: param,
        subtitle: 'Added via banner manager',
        image: 'assets/images/homecarousal01.png'
      });
      break;
      
    case 'toggle':
      if (!param) {
        console.log('❌ Please provide banner ID');
        console.log('Usage: node banner_manager.js toggle <banner_id>');
        break;
      }
      await BannerManager.toggleBannerStatus(param);
      break;
      
    case 'delete':
      if (!param) {
        console.log('❌ Please provide banner ID');
        console.log('Usage: node banner_manager.js delete <banner_id>');
        break;
      }
      await BannerManager.deleteBanner(param);
      break;
      
    case 'reset':
      await BannerManager.resetToDefaults();
      break;
      
    default:
      console.log('🛠️ Banner Manager Commands:');
      console.log('  list                    - List all banners');
      console.log('  add "Title"            - Add a new banner');
      console.log('  toggle <banner_id>     - Toggle banner active status');
      console.log('  delete <banner_id>     - Delete a banner');
      console.log('  reset                  - Reset to default banners');
      console.log('');
      console.log('Examples:');
      console.log('  node banner_manager.js list');
      console.log('  node banner_manager.js add "New Banner Title"');
      console.log('  node banner_manager.js reset');
  }
  
  process.exit(0);
};

// Run the manager
main().catch((error) => {
  console.error('❌ Banner manager failed:', error);
  process.exit(1);
});