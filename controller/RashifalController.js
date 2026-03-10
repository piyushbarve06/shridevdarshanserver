require("dotenv").config();
const Rashifal = require("../models/rashifalModel");

const RASHIS = [
  { name: 'Aries', icon: '♈', imagePath: "/img/zodiac/aries.svg", hindi: 'मेष राशि' },
  { name: 'Taurus', icon: '♉', imagePath: "/img/zodiac/taurus.svg", hindi: 'वृषभ राशि' },
  { name: 'Gemini', icon: '♊', imagePath: "/img/zodiac/gemini.svg", hindi: 'मिथुन राशि' },
  { name: 'Cancer', icon: '♋', imagePath: "/img/zodiac/cancer.svg", hindi: 'कर्क राशि' },
  { name: 'Leo', icon: '♌', imagePath: "/img/zodiac/leo.svg", hindi: 'सिंह राशि' },
  { name: 'Virgo', icon: '♍', imagePath: "/img/zodiac/virgo.svg", hindi: 'कन्या राशि' },
  { name: 'Libra', icon: '♎', imagePath: "/img/zodiac/libra.svg", hindi: 'तुला राशि' },
  { name: 'Scorpio', icon: '♏', imagePath: "/img/zodiac/scorpio.svg", hindi: 'वृश्चिक राशि' },
  { name: 'Sagittarius', icon: '♐', imagePath: "/img/zodiac/sagittarius.svg", hindi: 'धनु राशि' },
  { name: 'Capricorn', icon: '♑', imagePath: "/img/zodiac/capricorn.svg", hindi: 'मकर राशि' },
  { name: 'Aquarius', icon: '♒', imagePath: "/img/zodiac/aquarius.svg", hindi: 'कुंभ राशि' },
  { name: 'Pisces', icon: '♓', imagePath: "/img/zodiac/pisces.svg", hindi: 'मीन राशि' }
];

// HELPER 1: Only handles the API communication
const callAI2 = async (messages, temperature = 0) => {
  const apiKey = process.env.OPENROUTER_AI_KEY;
  if (!apiKey) throw new Error("OPENROUTER_AI_KEY not configured");

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://your-site.com",
      "X-Title": "Rashifal App",
    },
    body: JSON.stringify({
      model: "openai/gpt-4o", // Note: Ensure this model name is correct for OpenRouter
      temperature,
      messages,
      response_format: { type: "json_object" }
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`AI_API_ERROR: ${response.status} - ${JSON.stringify(errorData)}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || "";
  // Do NOT use res.status here. Just return data or let the catch block in the controller handle it.
};

// HELPER 2: Only handles the Logic/Prompting
const generateRashifalUsingAI = async (rashi, date, language = 'en') => {
  const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const isHindi = language === 'hi';
  const langInstruction = isHindi ? 'Hindi' : 'English';

  const prompt = `Generate a daily horoscope (Rashifal) for ${rashi} on ${dateStr} in JSON format. 
  Respond in ${langInstruction}. Use this exact JSON structure:
  {
    "element": "element name",
    "planet": "planet name",
    "luckyColor": "color name",
    "luckyNumber": "single digit",
    "luckyColorHex": "#hexcode",
    "generalOverview": "2-3 sentences",
    "careerAndBusiness": "2-3 sentences",
    "loveAndRelationships": "2-3 sentences",
    "health": "2-3 sentences",
    "travel": "2-3 sentences"
  }`;

  const messages = [
    { role: "system", content: "You are a professional Vedic Astrologer. You only respond in JSON." },
    { role: "user", content: prompt }
  ];

  const rawResponse = await callAI2(messages, 0.7);
  return JSON.parse(rawResponse); 
  // If JSON.parse fails, it will naturally throw an error to the controller's catch block.
};

// CONTROLLER: This is the ONLY place where 'res' should be used
const getRashifalByDateAndRashi = async (req, res) => {
  try {
    const { id, name, date } = req.body;
console.log(date);

    const dateOnly = new Date(date).toISOString().slice(0, 10);
    
    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Rashi name is required' });
    }

    const selectedDate = date ? new Date(date) : new Date();
    selectedDate.setHours(0, 0, 0, 0);

    let rashifal = await Rashifal.findOne({ name, date: dateOnly });

    if (!rashifal) {
      console.log(`✨ Generating new Rashifal for ${name}...`);

      // Parallel execution
      const [aiDataen, aiDatahi] = await Promise.all([
        generateRashifalUsingAI(name, selectedDate, 'en'),
        generateRashifalUsingAI(name, selectedDate, 'hi')
      ]);

      rashifal = new Rashifal({
        id,
        name,
        date: dateOnly,
        predictionen: aiDataen,
        predictionhi: aiDatahi,
        isActive: true
      });

      await rashifal.save();
    }

    return res.status(200).json({
      status: 'success',
      data: rashifal
    });

  } catch (error) {
    // This catch block catches errors from callAI2 and generateRashifalUsingAI
    console.error('❌ FINAL ERROR:', error.message);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Internal server error'
    });
  }
};

const getAllRashis = async (req, res) => {
  try {
    return res.status(200).json({
      status: 'success',
      message: 'All rashis retrieved successfully',
      data: RASHIS
    });
  } catch (error) {
    console.error('Error in getAllRashis:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getRashifalForAllRashis = async (req, res) => {
  try {
    const { date, language } = req.query;
    const selectedDate = date ? new Date(date) : new Date();
    selectedDate.setHours(0, 0, 0, 0);

    const lang = language || 'en';
    const rashifals = [];

    for (const rashiData of RASHIS) {
      let rashifal = await Rashifal.findOne({
        rashi: rashiData.name,
        date: selectedDate,
        language: lang,
        isActive: true
      });

      if (!rashifal) {
        const aiData = await generateRashifalUsingAI(rashiData.name, selectedDate, lang);
        
        if (aiData) {
          rashifal = new Rashifal({
            rashi: rashiData.name,
            date: selectedDate,
            language: lang,
            luckyColor: aiData.luckyColor || 'Unknown',
            luckyNumber: aiData.luckyNumber || '0',
            generalOverview: aiData.generalOverview || 'No overview available',
            careerAndBusiness: aiData.careerAndBusiness || 'No career information available',
            careerTips: aiData.careerTips || [],
            loveAndRelationships: aiData.loveAndRelationships || 'No relationship information available',
            relationshipTips: aiData.relationshipTips || [],
            isActive: true
          });

          await rashifal.save();
        }
      }

      if (rashifal) {
        rashifals.push({
          ...rashifal.toObject(),
          icon: rashiData.icon,
          hindi: rashiData.hindi
        });
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Rashifal for all rashis retrieved successfully',
      data: rashifals
    });
  } catch (error) {
    console.error('Error in getRashifalForAllRashis:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const createRashifal = async (req, res) => {
  try {
    const {
      rashi,
      date,
      language,
      luckyColor,
      luckyNumber,
      generalOverview,
      careerAndBusiness,
      careerTips,
      loveAndRelationships,
      relationshipTips
    } = req.body;

    if (!rashi || !date) {
      return res.status(400).json({
        status: 'error',
        message: 'Rashi and date are required'
      });
    }

    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);
    const lang = language || 'en';

    const existingRashifal = await Rashifal.findOne({
      rashi: rashi,
      date: selectedDate,
      language: lang
    });

    if (existingRashifal) {
      return res.status(400).json({
        status: 'error',
        message: 'Rashifal already exists for this date and rashi in this language'
      });
    }

    const rashifal = new Rashifal({
      rashi,
      date: selectedDate,
      language: lang,
      luckyColor: luckyColor || 'Unknown',
      luckyNumber: luckyNumber || '0',
      generalOverview: generalOverview || '',
      careerAndBusiness: careerAndBusiness || '',
      careerTips: careerTips || [],
      loveAndRelationships: loveAndRelationships || '',
      relationshipTips: relationshipTips || [],
      isActive: true
    });

    await rashifal.save();

    const rashiInfo = RASHIS.find(r => r.name === rashi);

    return res.status(201).json({
      status: 'success',
      message: 'Rashifal created successfully',
      data: {
        ...rashifal.toObject(),
        icon: rashiInfo?.icon,
        hindi: rashiInfo?.hindi
      }
    });
  } catch (error) {
    console.error('Error in createRashifal:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const updateRashifal = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      luckyColor,
      luckyNumber,
      generalOverview,
      careerAndBusiness,
      careerTips,
      loveAndRelationships,
      relationshipTips
    } = req.body;

    const rashifal = await Rashifal.findById(id);

    if (!rashifal) {
      return res.status(404).json({
        status: 'error',
        message: 'Rashifal not found'
      });
    }

    if (luckyColor) rashifal.luckyColor = luckyColor;
    if (luckyNumber) rashifal.luckyNumber = luckyNumber;
    if (generalOverview) rashifal.generalOverview = generalOverview;
    if (careerAndBusiness) rashifal.careerAndBusiness = careerAndBusiness;
    if (careerTips) rashifal.careerTips = careerTips;
    if (loveAndRelationships) rashifal.loveAndRelationships = loveAndRelationships;
    if (relationshipTips) rashifal.relationshipTips = relationshipTips;

    await rashifal.save();

    const rashiInfo = RASHIS.find(r => r.name === rashifal.rashi);

    return res.status(200).json({
      status: 'success',
      message: 'Rashifal updated successfully',
      data: {
        ...rashifal.toObject(),
        icon: rashiInfo?.icon,
        hindi: rashiInfo?.hindi
      }
    });
  } catch (error) {
    console.error('Error in updateRashifal:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const deleteRashifal = async (req, res) => {
  try {
    const { id } = req.params;

    const rashifal = await Rashifal.findByIdAndDelete(id);

    if (!rashifal) {
      return res.status(404).json({
        status: 'error',
        message: 'Rashifal not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Rashifal deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteRashifal:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllRashis,
  getRashifalByDateAndRashi,
  getRashifalForAllRashis,
  createRashifal,
  updateRashifal,
  deleteRashifal
};
