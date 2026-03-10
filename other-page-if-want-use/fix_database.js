const mongoose = require('mongoose');
require('dotenv').config();

async function fixDatabase() {
  try {
    console.log('🔧 Starting database fix...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Fix users collection
    const usersCollection = db.collection('users');
    
    // Drop and recreate email index with sparse option
    try {
      await usersCollection.dropIndex('email_1');
      console.log('✅ Dropped old email index');
    } catch (e) {
      console.log('ℹ️ Email index not found or already dropped');
    }
    
    // Create new sparse index for email
    await usersCollection.createIndex({ email: 1 }, { unique: true, sparse: true });
    console.log('✅ Created new sparse email index');
    
    // Ensure other indexes exist
    await usersCollection.createIndex({ mobile: 1 }, { unique: true });
    await usersCollection.createIndex({ uid: 1 }, { unique: true });
    console.log('✅ Ensured mobile and uid indexes exist');
    
    // Clean up expired OTPs
    const otpsCollection = db.collection('otps');
    const expiredOtps = await otpsCollection.deleteMany({
      expiresAt: { $lt: new Date() }
    });
    console.log(`✅ Cleaned up ${expiredOtps.deletedCount} expired OTPs`);
    
    // List all indexes to verify
    const userIndexes = await usersCollection.indexes();
    console.log('📋 User collection indexes:');
    userIndexes.forEach(idx => {
      console.log(`   - ${idx.name}: ${JSON.stringify(idx.key)} ${idx.unique ? '(unique)' : ''} ${idx.sparse ? '(sparse)' : ''}`);
    });
    
    // Get collection stats
    const userCount = await usersCollection.countDocuments();
    const otpCount = await otpsCollection.countDocuments();
    
    console.log(`📊 Database stats:`);
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Active OTPs: ${otpCount}`);
    
    await mongoose.disconnect();
    console.log('✅ Database fix completed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing database:', error);
    process.exit(1);
  }
}

// Run the fix
fixDatabase();