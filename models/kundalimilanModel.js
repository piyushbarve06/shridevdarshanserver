const mongoose = require('mongoose');

const kundalimilanSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true,
      sparse: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    // English Fields
    boyname: {
      type: String,
      required: true,
    },
    girlname: {
      type: String,
      required: true,
    },
    boygender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    girlgender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true,
    },
    boydateOfBirth: {
      type: Date,
      required: true,
    },
    girldateOfBirth: {
      type: Date,
      required: true,
    },
    boytimeOfBirth: {
      type: String, // HH:mm format
      required: true,
    },
    girltimeOfBirth: {
      type: String, // HH:mm format
      required: true,
    },
    boyplaceOfBirth: {
      type: String,
      required: true,
    },
    girlplaceOfBirth: {
      type: String,
      required: true,
    },
    boylatitude: {
      type: Number,
      required: false,
    },
    boylongitude: {
      type: Number,
      required: false,
    },
    girllatitude: {
      type: Number,
      required: false,
    },
    girllongitude: {
      type: Number,
      required: false,
    },

    // Kundali Calculation Data
    birthChart: {
      // Ascendant (Lagna)
      ascendant: {
        sign: String,
        signHindi: String,
        degree: Number,
        nakshatra: String,
        lord: String,
      },

      // Rashi Chart (Birth Chart)
      houses: [{
        number: Number,
        sign: String,
        signHindi: String,
        planets: [String],
      }],

      // Planetary Positions
      planets: [{
        name: String,
        nameHindi: String,
        sign: String,
        signHindi: String,
        degree: Number,
        house: Number,
        minute: Number,
        second: Number,
        retrograde: Boolean,
      }],

      // Aspects
      aspects: [{
        planet1: String,
        planet2: String,
        aspectType: String,
        orb: Number,
      }],

      // Sun and Moon Signs
      sunSign: {
        sign: String,
        signHindi: String,
      },
      moonSign: {
        sign: String,
        signHindi: String,
      },

      // Nakshatra (Lunar Mansion)
      nakshatra: {
        name: String,
        nameHindi: String,
        lord: String,
        pada: Number,
      },
    },

    // Calculated Kundali Information
    kundaliInfo: {
      yogas: [{
        name: String,
        nameHindi: String,
        description: String,
        descriptionHindi: String,
      }],

      doshas: [{
        name: String, // Mangal Dosha, Kaal Sarp Dosha, etc.
        nameHindi: String,
        severity: String, // Low, Medium, High
        remedy: String,
        remedyHindi: String,
      }],

      luckNumbers: [Number],
      luckDays: [String],
      luckyColors: [String],

      // Career & Finance
      careerPrediction: {
        suitableProfessions: [String],
        businessSuitability: String,
      },

      // Health
      healthPrediction: {
        strengths: [String],
        weaknesses: [String],
        recommendations: [String],
      },

      // Relationships
      relationshipPrediction: {
        compatibilityType: String,
        marriageAge: String,
        spousalTraits: String,
      },
    },

    // Dasha (Planetary Periods)
    dashas: [{
      name: String,
      lord: String,
      startDate: Date,
      endDate: Date,
      description: String,
    }],

    // Transit Information
    currentTransits: {
      date: Date,
      planets: [{
        name: String,
        sign: String,
        house: Number,
      }],
    },

    // Simplified Version (for quick overview)
    simplifiedVersion: {
      personality: String,
      lifeTheme: String,
      mainChallenges: String,
      keyStrengths: String,
      adviceForSuccess: String,
    },

    // New Matching Results (enhanced)
    matchingResult: {
      type: mongoose.Schema.Types.Mixed,
      required: false
    },

    fullreport: {
      type: mongoose.Schema.Types.Mixed,
      required: false
    },

    // Additional Info
    isActive: {
      type: Boolean,
      default: true,
    },
    aiGenerated: {
      type: Boolean,
      default: false,
    },
    cacheKey: {
      type: String,
      required: false,
    },
    notes: String,
    consultantNotes: String,

    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster queries
kundalimilanSchema.index({ userId: 1, createdAt: -1 });
kundalimilanSchema.index({ boyname: 1, girlname: 1 });
kundalimilanSchema.index({ boydateOfBirth: 1, girldateOfBirth: 1 });
kundalimilanSchema.index({ cacheKey: 1 });

module.exports = mongoose.model('Kundalimilan', kundalimilanSchema);