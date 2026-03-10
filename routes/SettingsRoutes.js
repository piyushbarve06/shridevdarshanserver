const express = require('express');
const router = express.Router();
const {
  getRazorpaySettings,
  createOrUpdateRazorpaySettings,
  deleteRazorpaySettings,
  getSmtpSettings,
  createOrUpdateSmtpSettings,
  deleteSmtpSettings,
  getSmsSettings,
  createOrUpdateSmsSettings,
  deleteSmsSettings,
  getPujaNotesSettings,
  createOrUpdatePujaNotesSettings,
  deletePujaNotesSettings,
  getContactUsSettings,
  createOrUpdateContactUsSettings,
  deleteContactUsSettings,
  getFaqSettings,
  createOrUpdateFaqSettings,
  deleteFaqSettings,
  getPoliciesSettings,
  createOrUpdatePoliciesSettings,
  deletePoliciesSettings
} = require('../controller/SettingsController');

const {
  getReviewsSettings,
  createOrUpdateReviewsSettings,
  deleteReviewsSettings
} = require('../controller/ReviewsSettingsController');

// Razorpay Settings Routes
router.get('/razorpay', getRazorpaySettings);
router.post('/razorpay', createOrUpdateRazorpaySettings);
router.put('/razorpay', createOrUpdateRazorpaySettings); // Same as POST for create/update
router.delete('/razorpay', deleteRazorpaySettings);

// SMTP Settings Routes
router.get('/smtp', getSmtpSettings);
router.post('/smtp', createOrUpdateSmtpSettings);
router.put('/smtp', createOrUpdateSmtpSettings); // Same as POST for create/update
router.delete('/smtp', deleteSmtpSettings);

// SMS Settings Routes
router.get('/sms', getSmsSettings);
router.post('/sms', createOrUpdateSmsSettings);
router.put('/sms', createOrUpdateSmsSettings); // Same as POST for create/update
router.delete('/sms', deleteSmsSettings);

// Puja Notes Settings Routes
router.get('/puja-notes', getPujaNotesSettings);
router.post('/puja-notes', createOrUpdatePujaNotesSettings);
router.put('/puja-notes', createOrUpdatePujaNotesSettings); // Same as POST for create/update
router.delete('/puja-notes', deletePujaNotesSettings);

// Reviews Settings Routes
router.get('/reviews', getReviewsSettings);
router.post('/reviews', createOrUpdateReviewsSettings);
router.put('/reviews', createOrUpdateReviewsSettings); // Same as POST for create/update
router.delete('/reviews', deleteReviewsSettings);

// Contact Us Settings Routes
router.get('/contact-us', getContactUsSettings);
router.post('/contact-us', createOrUpdateContactUsSettings);
router.put('/contact-us', createOrUpdateContactUsSettings); // Same as POST for create/update
router.delete('/contact-us', deleteContactUsSettings);

// FAQ Settings Routes
router.get('/faq', getFaqSettings);
router.post('/faq', createOrUpdateFaqSettings);
router.put('/faq', createOrUpdateFaqSettings); // Same as POST for create/update
router.delete('/faq', deleteFaqSettings);

// Policies Settings Routes
router.get('/policies', getPoliciesSettings);
router.post('/policies', createOrUpdatePoliciesSettings);
router.put('/policies', createOrUpdatePoliciesSettings); // Same as POST for create/update
router.delete('/policies', deletePoliciesSettings);

// Get all settings at once (optional convenience endpoint)
router.get('/all', async (req, res) => {
  try {
    const RazorpaySettings = require('../models/razorpaySettingsModel');
    const SmtpSettings = require('../models/smtpSettingsModel');
    const SmsSettings = require('../models/smsSettingsModel');
    const PujaNotesSettings = require('../models/pujaNotesSettingsModel');
    const ReviewsSettings = require('../models/reviewsSettingsModel');
    const ContactUsSettings = require('../models/contactUsSettingModel');
    const FaqSettings = require('../models/faqSettingModel');
    const PoliciesSettings = require('../models/policiesSettingModel');

    const [razorpaySettings, smtpSettings, smsSettings, pujaNotesSettings, reviewsSettings, contactUsSettings, faqSettings, policiesSettings] = await Promise.all([
      RazorpaySettings.findOne({ isActive: true }),
      SmtpSettings.findOne({ isActive: true }),
      SmsSettings.findOne({ isActive: true }),
      PujaNotesSettings.findOne({ isActive: true }),
      ReviewsSettings.findOne({ isActive: true }),
      ContactUsSettings.findOne(),
      FaqSettings.findOne(),
      PoliciesSettings.findOne()
    ]);

    // Prepare safe responses (hide sensitive data)
    const safeRazorpay = razorpaySettings ? {
      ...razorpaySettings.toObject(),
      secretkey: razorpaySettings.secretkey ? '***HIDDEN***' : ''
    } : null;

    const safeSmtp = smtpSettings ? {
      ...smtpSettings.toObject(),
      smtppassword: smtpSettings.smtppassword ? '***HIDDEN***' : ''
    } : null;

    const safeSms = smsSettings ? {
      ...smsSettings.toObject(),
      smstoken: smsSettings.smstoken ? '***HIDDEN***' : ''
    } : null;

    const safePujaNotes = pujaNotesSettings ? pujaNotesSettings.toObject() : null;
    const safeReviews = reviewsSettings ? reviewsSettings.toObject() : null;

    const safeContactUs = contactUsSettings ? contactUsSettings.toObject() : null;
    const safeFaq = faqSettings ? faqSettings.toObject() : null;
    const safePolicies = policiesSettings ? policiesSettings.toObject() : null;

    res.status(200).json({
      success: true,
      message: 'All settings retrieved successfully',
      data: {
        razorpay: safeRazorpay,
        smtp: safeSmtp,
        sms: safeSms,
        pujanotes: safePujaNotes,
        reviews: safeReviews,
        contactUs: safeContactUs,
        faq: safeFaq,
        policies: safePolicies
      }
    });
  } catch (error) {
    console.error('Error fetching all settings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

module.exports = router;