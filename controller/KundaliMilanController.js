const Kundalimilan = require('../models/kundalimilanModel');
const { v4: uuidv4 } = require('uuid');
const kundaliService = require('../lib/kundaliService');
const fs = require('fs');
const generateKundliImage = require('../scripts/kundliimagecreator');
const commonscriptforai = require('../scripts/commonscriptforai');

// Try to load vedic-astrology-chart-solid, but don't fail if unavailable
let VedicAstroChartSolid;
try {
  VedicAstroChartSolid = require('vedic-astrology-chart-solid');
} catch (error) {
  console.warn('Warning: vedic-astrology-chart-solid package not available. Kundali features may be limited.');
  VedicAstroChartSolid = null;
}

const zodiacSigns = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const zodiacSignsHindi = [
  'मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
];

const planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu'];
const planetsHindi = ['सूर्य', 'चंद्र', 'बुध', 'शुक्र', 'मंगल', 'बृहस्पति', 'शनि', 'राहु', 'केतु'];

// Create new Kundalimilan with accurate API calculations
const createkundlimilan = async (req, res) => {
  try {
    const { boyname, girlname, boydateOfBirth, girldateOfBirth, boytimeOfBirth, girltimeOfBirth, boyplaceOfBirth, girlplaceOfBirth, boylatitude, boylongitude, girllatitude, girllongitude, userId, notes, language } = req.body;


    // Validation
    if (!boyname || !girlname || !boydateOfBirth || !girldateOfBirth || !boytimeOfBirth || !girltimeOfBirth || !boyplaceOfBirth || !girlplaceOfBirth) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, gender, dateOfBirth, timeOfBirth, placeOfBirth',
      });
    }

    // Validate time format (HH:mm or HH:mm:ss)
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(boytimeOfBirth)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid time format. Please use HH:mm or HH:mm:ss format',
      });
    }

    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(girltimeOfBirth)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid time format. Please use HH:mm or HH:mm:ss format',
      });
    }

    // Parse birth date and time
    const boybirthDate = new Date(boydateOfBirth);
    const [boyhours, boyminutes] = boytimeOfBirth.split(':').map(Number);
    const boyday = boybirthDate.getDate();
    const boymonth = boybirthDate.getMonth() + 1;
    const boyyear = boybirthDate.getFullYear();

    const girlbirthDate = new Date(girldateOfBirth);
    const [girlhours, girlminutes] = girltimeOfBirth.split(':').map(Number);
    const girlday = girlbirthDate.getDate();
    const girlmonth = girlbirthDate.getMonth() + 1;
    const girlyear = girlbirthDate.getFullYear();
    const lang = language || 'en';


    // Get coordinates from place name or use provided ones
    let boylat = boylatitude;
    let boylon = boylongitude;

    let girllat = girllatitude;
    let girllon = girllongitude;

    if (!boylat || !boylon || !girllat || !girllon) {
      const boycoords = await kundaliService.getLocationCoordinates(boyplaceOfBirth);
      const girlcoords = await kundaliService.getLocationCoordinates(girlplaceOfBirth);
      boylat = boycoords.lat;
      boylon = boycoords.lon;
      girllat = girlcoords.lat;
      girllon = girlcoords.lon;
    }

    const kundalimilanCalculation = await commonscriptforai.generateKundali({
      boyname,
      girlname,
      boydateOfBirth,
      girldateOfBirth,
      boyday,
      girlday,
      boymonth,
      girlmonth,
      boyyear,
      girlyear,
      boyhour: boyhours,
      girlhour: girlhours,
      boyminute: boyminutes,
      girlminute: girlminutes,
      second: 0,
      boylatitude: boylat,
      boylongitude: boylon,
      girllatitude: girllat,
      girllongitude: girllon,
      timezone: 5.5, // India Standard Time
      language: lang,
    }, 'kundlalimilan');

    if (!kundalimilanCalculation) {
      return res.status(400).json({
        success: false,
        message: 'Failed to calculate Kundali',
      });
    }


    const sampleData = {
      1: ["Su"],
      2: [],
      3: [],
      4: ["Ju"],
      5: [],
      6: [],
      7: [],
      8: ["Ma", "Ke"],
      9: ["Me", "Ve"],
      10: [],
      11: [],
      12: ["Mo"]
    };

    const img = generateKundliImage(sampleData);
    fs.writeFileSync("uploads/kundlis/kundli.png", img);

    console.log("Image created!");

    // Create new Kundali document
    const newKundalimilan = new Kundalimilan({
      uid: uuidv4(),
      userId: userId || null,
      boyname,
      girlname,
      boygender: "male",
      girlgender: "female",
      boydateOfBirth: new Date(boydateOfBirth),
      girldateOfBirth: new Date(girldateOfBirth),
      boytimeOfBirth,
      girltimeOfBirth,
      boyplaceOfBirth,
      girlplaceOfBirth,
      boylatitude: boylat,
      girllatitude: girllat,
      boylongitude: boylon,
      girllongitude: girllon,
      matchingResult: kundalimilanCalculation,
      fullreport: kundalimilanCalculation,
      aiGenerated: true,
      isActive: true,
    });

    await newKundalimilan.save();

    res.status(201).json({
      success: true,
      message: 'Kundalimilan created successfully',
      data: newKundalimilan,
    });
  } catch (error) {
    console.error('Error creating kundali:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create kundali',
      error: error.message,
    });
  }
};

// Get all Kundalis for a user
const getKundalimilanByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const kundalismilan = await Kundalimilan.find({ userId, isActive: true })
      .sort({ createdAt: -1 })
      .select('-birthChart -kundaliInfo -dashas'); // Exclude heavy data for list view

    res.status(200).json({
      success: true,
      message: 'Kundalis fetched successfully',
      data: kundalismilan,
      count: kundalismilan.length,
    });
  } catch (error) {
    console.error('Error fetching kundalis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch kundalis',
      error: error.message,
    });
  }
};

// Get Kundali by ID
const getKundalimilanById = async (req, res) => {
  try {
    const { kundaliId } = req.params;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const kundali = await Kundalimilan.findById(kundaliId);

    if (!kundali) {
      return res.status(404).json({
        success: false,
        message: 'Kundali not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Kundali fetched successfully',
      data: kundali,
    });
  } catch (error) {
    console.error('Error fetching kundali:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch kundali',
      error: error.message,
    });
  }
};

// Update Kundali
const updateKundalimilan = async (req, res) => {
  try {
    const { kundaliId } = req.params;
    const { notes, consultantNotes, boyname, girlname } = req.body;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const updateData = {};
    if (boyname) updateData.boyname = boyname;
    if (girlname) updateData.girlname = girlname;
    if (notes) updateData.notes = notes;
    if (consultantNotes) updateData.consultantNotes = consultantNotes;
    updateData.updatedAt = new Date();

    const updatedKundali = await Kundalimilan.findByIdAndUpdate(kundaliId, updateData, { new: true });

    if (!updatedKundali) {
      return res.status(404).json({
        success: false,
        message: 'Kundali not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Kundali updated successfully',
      data: updatedKundali,
    });
  } catch (error) {
    console.error('Error updating kundali:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update kundali',
      error: error.message,
    });
  }
};

// Delete Kundali (soft delete)
const deleteKundalimilan = async (req, res) => {
  try {
    const { kundaliId } = req.params;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const deletedKundalimilan = await Kundalimilan.findByIdAndUpdate(
      kundaliId,
      { isActive: false, updatedAt: new Date() },
      { new: true }
    );

    if (!deletedKundalimilan) {
      return res.status(404).json({
        success: false,
        message: 'Kundali not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Kundalimilan deleted successfully',
      data: deletedKundalimilan,
    });
  } catch (error) {
    console.error('Error deleting kundali:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete kundali',
      error: error.message,
    });
  }
};

// Get Kundali summary (for list view)
const getKundalimilanSummary = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const kundalismilan = await Kundalimilan.find({ userId, isActive: true })
      .sort({ createdAt: -1 })
      .select('_id uid boyname girlname boygender girlgender boydateOfBirth girldateOfBirth boyplaceOfBirth girlplaceOfBirth createdAt kundaliInfo.yogas kundaliInfo.doshas');

    const summary = kundalismilan.map(k => ({
      id: k._id,
      uid: k.uid,
      boyname: k.boyname,
      girlname: k.girlname,
      boygender: k.boygender,
      girlgender: k.girlgender,
      boydateOfBirth: k.boydateOfBirth,
      girldateOfBirth: k.girldateOfBirth,
      boyplaceOfBirth: k.boyplaceOfBirth,
      girlplaceOfBirth: k.girlplaceOfBirth,
      createdAt: k.createdAt,
      yogasCount: k.kundaliInfo?.yogas?.length || 0,
      doshasCount: k.kundaliInfo?.doshas?.length || 0,
    }));

    res.status(200).json({
      success: true,
      message: 'Kundali summary fetched successfully',
      data: summary,
      count: summary.length,
    });
  } catch (error) {
    console.error('Error fetching kundali summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch kundali summary',
      error: error.message,
    });
  }
};

module.exports = {
  createkundlimilan,
  getKundalimilanByUser,
  getKundalimilanById,
  updateKundalimilan,
  deleteKundalimilan,
  getKundalimilanSummary,
};