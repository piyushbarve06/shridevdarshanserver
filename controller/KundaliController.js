const Kundali = require('../models/kundaliModel');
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

// Helper to map Gemini planets to Image Creator format
const mapPlanetsForImage = (lagnaChart) => {
  const mapped = {};
  for (let i = 1; i <= 12; i++) mapped[i] = [];

  if (Array.isArray(lagnaChart)) {
    lagnaChart.forEach(house => {
      if (house.house && house.planets) {
        // Map planet names to short codes (e.g., Sun -> Su)
        const planetCodes = {
          'Sun': 'Su', 'Moon': 'Mo', 'Mars': 'Ma', 'Mercury': 'Me',
          'Jupiter': 'Ju', 'Venus': 'Ve', 'Saturn': 'Sa', 'Rahu': 'Ra', 'Ketu': 'Ke'
        };
        mapped[house.house] = house.planets.map(p => planetCodes[p] || p.substring(0, 2));
      }
    });
  }
  return mapped;
};

// Create new Kundali with accurate API calculations
const createKundali = async (req, res) => {
  try {
    const { name, gender, dateOfBirth, timeOfBirth, placeOfBirth, latitude, longitude, userId, notes } = req.body;

    console.log('📝 Creating Kundali:', { name, dateOfBirth, timeOfBirth, placeOfBirth });

    // Validation
    if (!name || !gender || !dateOfBirth || !timeOfBirth || !placeOfBirth) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, gender, dateOfBirth, timeOfBirth, placeOfBirth',
      });
    }

    // Validate time format (HH:mm or HH:mm:ss)
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(timeOfBirth)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid time format. Please use HH:mm or HH:mm:ss format',
      });
    }

    // Parse birth date and time
    const birthDate = new Date(dateOfBirth);
    const [hours, minutes] = timeOfBirth.split(':').map(Number);
    const day = birthDate.getDate();
    const month = birthDate.getMonth() + 1;
    const year = birthDate.getFullYear();

    // Get coordinates from place name or use provided ones
    let lat = latitude;
    let lon = longitude;

    if (!lat || !lon) {
      console.log('🌍 Fetching coordinates for:', placeOfBirth);
      const coords = await kundaliService.getLocationCoordinates(placeOfBirth);
      lat = coords.lat;
      lon = coords.lon;
    }

    console.log('🤖 Generating Gemini-powered Kundali...');
    const kundaliReport = await commonscriptforai.generateKundali({
      name,
      gender,
      day,
      month,
      year,
      hour: hours,
      minute: minutes,
      latitude: lat,
      longitude: lon,
      timezone: 5.5,
    }, 'kundali');

    if (!kundaliReport) {
      return res.status(400).json({
        success: false,
        message: 'Failed to calculate Kundali',
      });
    }

    // Create and save new Kundali record
    const newUid = uuidv4();
    const newKundali = new Kundali({
      uid: newUid,
      userId: userId || null,
      name,
      gender,
      dateOfBirth: birthDate,
      timeOfBirth,
      placeOfBirth,
      latitude: lat,
      longitude: lon,
      report: kundaliReport, // AI-generated flexible JSON
      notes,
      isActive: true,
    });

    await newKundali.save();
    console.log('✅ Kundali saved to database');

    // Generate Kundali Image dynamically from real data
    const chartData = mapPlanetsForImage(kundaliReport.charts?.lagna);
    const imgBuffer = generateKundliImage(chartData);
    const fileName = `kundli_${newUid}.png`;
    const filePath = `uploads/kundlis/${fileName}`;

    if (!fs.existsSync("uploads/kundlis")) {
      fs.mkdirSync("uploads/kundlis", { recursive: true });
    }
    fs.writeFileSync(filePath, imgBuffer);
    console.log(`✅ Image created: ${filePath}`);

    res.status(201).json({
      success: true,
      message: 'Kundali created successfully',
      data: {
        ...newKundali._doc,
        chartImageUrl: `/${filePath}`
      },
    });
  } catch (error) {
    console.error('❌ Error creating kundali:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create kundali',
      error: error.message,
    });
  }
};

// Get all Kundalis for a user
const getKundalisByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const kundalis = await Kundali.find({ userId, isActive: true })
      .sort({ createdAt: -1 })
      .select('-birthChart -kundaliInfo -dashas'); // Exclude heavy data for list view

    res.status(200).json({
      success: true,
      message: 'Kundalis fetched successfully',
      data: kundalis,
      count: kundalis.length,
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
const getKundaliById = async (req, res) => {
  try {
    const { kundaliId } = req.params;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const kundali = await Kundali.findById(kundaliId);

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
const updateKundali = async (req, res) => {
  try {
    const { kundaliId } = req.params;
    const { notes, consultantNotes, name } = req.body;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (notes) updateData.notes = notes;
    if (consultantNotes) updateData.consultantNotes = consultantNotes;
    updateData.updatedAt = new Date();

    const updatedKundali = await Kundali.findByIdAndUpdate(kundaliId, updateData, { new: true });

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
const deleteKundali = async (req, res) => {
  try {
    const { kundaliId } = req.params;

    if (!kundaliId) {
      return res.status(400).json({
        success: false,
        message: 'Kundali ID is required',
      });
    }

    const deletedKundali = await Kundali.findByIdAndUpdate(
      kundaliId,
      { isActive: false, updatedAt: new Date() },
      { new: true }
    );

    if (!deletedKundali) {
      return res.status(404).json({
        success: false,
        message: 'Kundali not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Kundali deleted successfully',
      data: deletedKundali,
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
const getKundaliSummary = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const kundalis = await Kundali.find({ userId, isActive: true })
      .sort({ createdAt: -1 })
      .select('_id uid name gender dateOfBirth placeOfBirth createdAt kundaliInfo.yogas kundaliInfo.doshas');

    const summary = kundalis.map(k => ({
      id: k._id,
      uid: k.uid,
      name: k.name,
      gender: k.gender,
      dateOfBirth: k.dateOfBirth,
      placeOfBirth: k.placeOfBirth,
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
  createKundali,
  getKundalisByUser,
  getKundaliById,
  updateKundali,
  deleteKundali,
  getKundaliSummary,
};