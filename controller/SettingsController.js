const RazorpaySettings = require('../models/razorpaySettingsModel');
const SmtpSettings = require('../models/smtpSettingsModel');
const SmsSettings = require('../models/smsSettingsModel');
const PujaNotesSettings = require('../models/pujaNotesSettingsModel');
const ContactUsSetting = require('../models/contactUsSettingModel');
const FaqSetting = require('../models/faqSettingModel');
const PoliciesSetting = require('../models/policiesSettingModel');

// Razorpay Settings Controllers
const getRazorpaySettings = async (req, res) => {
  try {
    const settings = await RazorpaySettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active Razorpay settings found'
      });
    }

    // Check if full credentials are requested (for payment processing)
    const includeSecret = req.query.includeSecret === 'true' || req.query.full === 'true';
    
    if (includeSecret) {
      // Return full credentials for payment processing
      console.log('📡 Returning FULL Razorpay credentials for payment processing');
      res.status(200).json({
        success: true,
        message: 'Razorpay settings with full credentials retrieved successfully',
        data: settings.toObject()
      });
    } else {
      // Don't send the secret key in response for security (default behavior)
      const { secretkey, ...safeSettings } = settings.toObject();
      
      res.status(200).json({
        success: true,
        message: 'Razorpay settings retrieved successfully',
        data: {
          ...safeSettings,
          secretkey: secretkey ? '***HIDDEN***' : ''
        }
      });
    }
  } catch (error) {
    console.error('Error fetching Razorpay settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createOrUpdateRazorpaySettings = async (req, res) => {
  try {
    const { key, secretkey } = req.body;

    // Validation
    if (!key || !secretkey) {
      return res.status(400).json({
        success: false,
        message: 'Key and secret key are required'
      });
    }

    // Check if active settings exist
    const existingSettings = await RazorpaySettings.findOne({ isActive: true });

    let settings;
    if (existingSettings) {
      // Update existing settings
      existingSettings.key = key;
      existingSettings.secretkey = secretkey;
      settings = await existingSettings.save();
    } else {
      // Create new settings
      settings = new RazorpaySettings({
        key,
        secretkey,
        isActive: true
      });
      settings = await settings.save();
    }

    // Don't send the secret key in response
    const { secretkey: _, ...safeSettings } = settings.toObject();

    res.status(200).json({
      success: true,
      message: existingSettings ? 'Razorpay settings updated successfully' : 'Razorpay settings created successfully',
      data: {
        ...safeSettings,
        secretkey: '***HIDDEN***'
      }
    });
  } catch (error) {
    console.error('Error saving Razorpay settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// SMTP Settings Controllers
const getSmtpSettings = async (req, res) => {
  try {
    const settings = await SmtpSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active SMTP settings found'
      });
    }

    // Don't send the password in response for security
    const { smtppassword, ...safeSettings } = settings.toObject();
    
    res.status(200).json({
      success: true,
      message: 'SMTP settings retrieved successfully',
      data: {
        ...safeSettings,
        smtppassword: smtppassword ? '***HIDDEN***' : ''
      }
    });
  } catch (error) {
    console.error('Error fetching SMTP settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createOrUpdateSmtpSettings = async (req, res) => {
  try {
    const {
      fromname,
      fromemail,
      smtphost,
      protocol,
      smtpport,
      smtpusername,
      smtppassword,
      mailtype,
      charset,
      smtptimeout,
      smtpcrypto
    } = req.body;

    // Validation
    const requiredFields = [
      'fromname', 'fromemail', 'smtphost', 'protocol', 
      'smtpport', 'smtpusername', 'smtppassword', 
      'mailtype', 'charset', 'smtptimeout', 'smtpcrypto'
    ];

    const missingFields = requiredFields.filter(field => !req.body[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Email validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(fromemail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // Check if active settings exist
    const existingSettings = await SmtpSettings.findOne({ isActive: true });

    let settings;
    if (existingSettings) {
      // Update existing settings
      Object.assign(existingSettings, {
        fromname,
        fromemail,
        smtphost,
        protocol,
        smtpport,
        smtpusername,
        smtppassword,
        mailtype,
        charset,
        smtptimeout,
        smtpcrypto
      });
      settings = await existingSettings.save();
    } else {
      // Create new settings
      settings = new SmtpSettings({
        fromname,
        fromemail,
        smtphost,
        protocol,
        smtpport,
        smtpusername,
        smtppassword,
        mailtype,
        charset,
        smtptimeout,
        smtpcrypto,
        isActive: true
      });
      settings = await settings.save();
    }

    // Don't send the password in response
    const { smtppassword: _, ...safeSettings } = settings.toObject();

    res.status(200).json({
      success: true,
      message: existingSettings ? 'SMTP settings updated successfully' : 'SMTP settings created successfully',
      data: {
        ...safeSettings,
        smtppassword: '***HIDDEN***'
      }
    });
  } catch (error) {
    console.error('Error saving SMTP settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// SMS Settings Controllers
const getSmsSettings = async (req, res) => {
  try {
    const settings = await SmsSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active SMS settings found'
      });
    }

    // Don't send the token in response for security
    const { smstoken, ...safeSettings } = settings.toObject();
    
    res.status(200).json({
      success: true,
      message: 'SMS settings retrieved successfully',
      data: {
        ...safeSettings,
        smstoken: smstoken ? '***HIDDEN***' : ''
      }
    });
  } catch (error) {
    console.error('Error fetching SMS settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createOrUpdateSmsSettings = async (req, res) => {
  try {
    const { smssid, smstoken, smsfrom, provider } = req.body;

    // Validation
    if (!smssid || !smstoken || !smsfrom) {
      return res.status(400).json({
        success: false,
        message: 'SID, token, and from number are required'
      });
    }

    // Check if active settings exist
    const existingSettings = await SmsSettings.findOne({ isActive: true });

    let settings;
    if (existingSettings) {
      // Update existing settings
      existingSettings.smssid = smssid;
      existingSettings.smstoken = smstoken;
      existingSettings.smsfrom = smsfrom;
      if (provider) existingSettings.provider = provider;
      settings = await existingSettings.save();
    } else {
      // Create new settings
      settings = new SmsSettings({
        smssid,
        smstoken,
        smsfrom,
        provider: provider || 'twilio',
        isActive: true
      });
      settings = await settings.save();
    }

    // Don't send the token in response
    const { smstoken: _, ...safeSettings } = settings.toObject();

    res.status(200).json({
      success: true,
      message: existingSettings ? 'SMS settings updated successfully' : 'SMS settings created successfully',
      data: {
        ...safeSettings,
        smstoken: '***HIDDEN***'
      }
    });
  } catch (error) {
    console.error('Error saving SMS settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete Settings Controllers
const deleteRazorpaySettings = async (req, res) => {
  try {
    const settings = await RazorpaySettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active Razorpay settings found'
      });
    }

    await RazorpaySettings.findByIdAndDelete(settings._id);

    res.status(200).json({
      success: true,
      message: 'Razorpay settings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting Razorpay settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const deleteSmtpSettings = async (req, res) => {
  try {
    const settings = await SmtpSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active SMTP settings found'
      });
    }

    await SmtpSettings.findByIdAndDelete(settings._id);

    res.status(200).json({
      success: true,
      message: 'SMTP settings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting SMTP settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const deleteSmsSettings = async (req, res) => {
  try {
    const settings = await SmsSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active SMS settings found'
      });
    }

    await SmsSettings.findByIdAndDelete(settings._id);

    res.status(200).json({
      success: true,
      message: 'SMS settings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting SMS settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Puja Notes Settings Controllers
const getPujaNotesSettings = async (req, res) => {
  try {
    const settings = await PujaNotesSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active Puja Notes settings found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Puja Notes settings retrieved successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error fetching Puja Notes settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const createOrUpdatePujaNotesSettings = async (req, res) => {
  try {
    const { notesEnglish, notesHindi } = req.body;

    // Validation
    if (!notesEnglish && !notesHindi) {
      return res.status(400).json({
        success: false,
        message: 'At least one of English or Hindi notes is required'
      });
    }

    // Find existing active settings
    let existingSettings = await PujaNotesSettings.findOne({ isActive: true });

    if (existingSettings) {
      // Update existing settings
      existingSettings.notesEnglish = notesEnglish || '';
      existingSettings.notesHindi = notesHindi || '';
      existingSettings.lastModified = new Date();
      
      await existingSettings.save();

      res.status(200).json({
        success: true,
        message: 'Puja Notes settings updated successfully',
        data: existingSettings
      });
    } else {
      // Create new settings
      const newSettings = new PujaNotesSettings({
        notesEnglish: notesEnglish || '',
        notesHindi: notesHindi || ''
      });

      await newSettings.save();

      res.status(201).json({
        success: true,
        message: 'Puja Notes settings created successfully',
        data: newSettings
      });
    }
  } catch (error) {
    console.error('Error creating/updating Puja Notes settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const deletePujaNotesSettings = async (req, res) => {
  try {
    const settings = await PujaNotesSettings.findOne({ isActive: true });
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'No active Puja Notes settings found'
      });
    }

    await PujaNotesSettings.findByIdAndDelete(settings._id);

    res.status(200).json({
      success: true,
      message: 'Puja Notes settings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting Puja Notes settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// ===== CONTACT US SETTINGS =====

const getContactUsSettings = async (req, res) => {
  try {
    let settings = await ContactUsSetting.findOne();
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Contact Us settings not found'
      });
    }

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching Contact Us settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Contact Us settings',
      error: error.message
    });
  }
};

const createOrUpdateContactUsSettings = async (req, res) => {
  try {
    const { contentEnglish, contentHindi } = req.body;

    let settings = await ContactUsSetting.findOne();

    if (settings) {
      // Update existing
      settings.contentEnglish = contentEnglish || settings.contentEnglish;
      settings.contentHindi = contentHindi || settings.contentHindi;
      settings.updatedAt = Date.now();
    } else {
      // Create new
      settings = new ContactUsSetting({
        contentEnglish,
        contentHindi
      });
    }

    await settings.save();

    res.json({
      success: true,
      message: 'Contact Us settings saved successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error saving Contact Us settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save Contact Us settings',
      error: error.message
    });
  }
};

const deleteContactUsSettings = async (req, res) => {
  try {
    const result = await ContactUsSetting.deleteMany({});

    res.json({
      success: true,
      message: 'Contact Us settings deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting Contact Us settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete Contact Us settings',
      error: error.message
    });
  }
};

// ===== FAQ SETTINGS =====

const getFaqSettings = async (req, res) => {
  try {
    let settings = await FaqSetting.findOne();
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'FAQ settings not found'
      });
    }

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching FAQ settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch FAQ settings',
      error: error.message
    });
  }
};

const createOrUpdateFaqSettings = async (req, res) => {
  try {
    const { contentEnglish, contentHindi } = req.body;

    let settings = await FaqSetting.findOne();

    if (settings) {
      // Update existing
      settings.contentEnglish = contentEnglish || settings.contentEnglish;
      settings.contentHindi = contentHindi || settings.contentHindi;
      settings.updatedAt = Date.now();
    } else {
      // Create new
      settings = new FaqSetting({
        contentEnglish,
        contentHindi
      });
    }

    await settings.save();

    res.json({
      success: true,
      message: 'FAQ settings saved successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error saving FAQ settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save FAQ settings',
      error: error.message
    });
  }
};

const deleteFaqSettings = async (req, res) => {
  try {
    const result = await FaqSetting.deleteMany({});

    res.json({
      success: true,
      message: 'FAQ settings deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting FAQ settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete FAQ settings',
      error: error.message
    });
  }
};

// ===== POLICIES SETTINGS =====

const getPoliciesSettings = async (req, res) => {
  try {
    let settings = await PoliciesSetting.findOne();
    
    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Policies settings not found'
      });
    }

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching Policies settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Policies settings',
      error: error.message
    });
  }
};

const createOrUpdatePoliciesSettings = async (req, res) => {
  try {
    const { contentEnglish, contentHindi } = req.body;

    let settings = await PoliciesSetting.findOne();

    if (settings) {
      // Update existing
      settings.contentEnglish = contentEnglish || settings.contentEnglish;
      settings.contentHindi = contentHindi || settings.contentHindi;
      settings.updatedAt = Date.now();
    } else {
      // Create new
      settings = new PoliciesSetting({
        contentEnglish,
        contentHindi
      });
    }

    await settings.save();

    res.json({
      success: true,
      message: 'Policies settings saved successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error saving Policies settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save Policies settings',
      error: error.message
    });
  }
};

const deletePoliciesSettings = async (req, res) => {
  try {
    const result = await PoliciesSetting.deleteMany({});

    res.json({
      success: true,
      message: 'Policies settings deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error deleting Policies settings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete Policies settings',
      error: error.message
    });
  }
};

module.exports = {
  // Razorpay
  getRazorpaySettings,
  createOrUpdateRazorpaySettings,
  deleteRazorpaySettings,
  
  // SMTP
  getSmtpSettings,
  createOrUpdateSmtpSettings,
  deleteSmtpSettings,
  
  // SMS
  getSmsSettings,
  createOrUpdateSmsSettings,
  deleteSmsSettings,

  // Puja Notes
  getPujaNotesSettings,
  createOrUpdatePujaNotesSettings,
  deletePujaNotesSettings,

  // Contact Us
  getContactUsSettings,
  createOrUpdateContactUsSettings,
  deleteContactUsSettings,

  // FAQ
  getFaqSettings,
  createOrUpdateFaqSettings,
  deleteFaqSettings,

  // Policies
  getPoliciesSettings,
  createOrUpdatePoliciesSettings,
  deletePoliciesSettings
};