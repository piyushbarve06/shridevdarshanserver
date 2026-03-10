require("dotenv").config();
const mongoose = require("mongoose");
const ContactUsSetting = require("../models/contactUsSettingModel");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
};

const setupContactUsData = async () => {
  try {
    // Check if data already exists
    const existingData = await ContactUsSetting.findOne();
    
    if (existingData) {
      console.log("📝 Contact Us data already exists. Updating...");
      
      existingData.contentEnglish = `
        <h2>Do you need help? We are here for you.</h2>
        <p>Our support team is available 7 days a week for any technical problems, spiritual questions, or order-related queries.</p>
        
        <h3>Email Support</h3>
        <p><strong>Support@astrospiritapp.com</strong></p>
        <p>Response Time: Within 24 hours</p>
        
        <h3>Phone Support</h3>
        <p><strong>+91 98765 43210</strong></p>
        <p>Available: 9 AM - 7 PM IST (Monday to Saturday)</p>
        
        <h3>WhatsApp Support</h3>
        <p>Chat with us directly on WhatsApp for quick assistance.</p>
        
        <h3>In-App Chat Support</h3>
        <p>Use the chat feature inside the app for fast and immediate help.</p>
      `;
      
      existingData.contentHindi = `
        <h2>क्या आपको मदद चाहिए? हम आपके लिए यहाँ हैं।</h2>
        <p>हमारी सहायता टीम किसी भी तकनीकी समस्या, आध्यात्मिक प्रश्न या ऑर्डर संबंधित प्रश्नों के लिए सप्ताह के 7 दिन उपलब्ध है।</p>
        
        <h3>ईमेल सहायता</h3>
        <p><strong>Support@astrospiritapp.com</strong></p>
        <p>प्रतिक्रिया समय: 24 घंटे के भीतर</p>
        
        <h3>फोन सहायता</h3>
        <p><strong>+91 98765 43210</strong></p>
        <p>उपलब्ध: सोमवार से शनिवार 9 AM - 7 PM IST</p>
        
        <h3>व्हाट्सएप सहायता</h3>
        <p>त्वरित सहायता के लिए हमसे सीधे WhatsApp पर बात करें।</p>
        
        <h3>इन-ऐप चैट सहायता</h3>
        <p>तेजी से और तत्काल मदद के लिए ऐप के अंदर चैट सुविधा का उपयोग करें।</p>
      `;
      
      existingData.updatedAt = new Date();
      
      await existingData.save();
      console.log("✅ Contact Us data updated successfully!");
      console.log("\n📄 Updated Content:");
      console.log("English:", existingData.contentEnglish.substring(0, 100) + "...");
      console.log("Hindi:", existingData.contentHindi.substring(0, 100) + "...");
    } else {
      console.log("📝 Creating new Contact Us data...");
      
      const newContactUs = new ContactUsSetting({
        contentEnglish: `
          <h2>Do you need help? We are here for you.</h2>
          <p>Our support team is available 7 days a week for any technical problems, spiritual questions, or order-related queries.</p>
          
          <h3>Email Support</h3>
          <p><strong>Support@astrospiritapp.com</strong></p>
          <p>Response Time: Within 24 hours</p>
          
          <h3>Phone Support</h3>
          <p><strong>+91 98765 43210</strong></p>
          <p>Available: 9 AM - 7 PM IST (Monday to Saturday)</p>
          
          <h3>WhatsApp Support</h3>
          <p>Chat with us directly on WhatsApp for quick assistance.</p>
          
          <h3>In-App Chat Support</h3>
          <p>Use the chat feature inside the app for fast and immediate help.</p>
        `,
        contentHindi: `
          <h2>क्या आपको मदद चाहिए? हम आपके लिए यहाँ हैं।</h2>
          <p>हमारी सहायता टीम किसी भी तकनीकी समस्या, आध्यात्मिक प्रश्न या ऑर्डर संबंधित प्रश्नों के लिए सप्ताह के 7 दिन उपलब्ध है।</p>
          
          <h3>ईमेल सहायता</h3>
          <p><strong>Support@astrospiritapp.com</strong></p>
          <p>प्रतिक्रिया समय: 24 घंटे के भीतर</p>
          
          <h3>फोन सहायता</h3>
          <p><strong>+91 98765 43210</strong></p>
          <p>उपलब्ध: सोमवार से शनिवार 9 AM - 7 PM IST</p>
          
          <h3>व्हाट्सएप सहायता</h3>
          <p>त्वरित सहायता के लिए हमसे सीधे WhatsApp पर बात करें।</p>
          
          <h3>इन-ऐप चैट सहायता</h3>
          <p>तेजी से और तत्काल मदद के लिए ऐप के अंदर चैट सुविधा का उपयोग करें।</p>
        `
      });
      
      await newContactUs.save();
      console.log("✅ Contact Us data created successfully!");
      console.log("\n📄 Created Content:");
      console.log("English:", newContactUs.contentEnglish.substring(0, 100) + "...");
      console.log("Hindi:", newContactUs.contentHindi.substring(0, 100) + "...");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error setting up Contact Us data:", error);
    process.exit(1);
  }
};

connectDB().then(() => {
  setupContactUsData();
});