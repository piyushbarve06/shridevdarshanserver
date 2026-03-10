require("dotenv").config();
const mongoose = require('mongoose');
const Banner = require('../models/bannerModel');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

const callGemini = async (prompt) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.1,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 8192,
          responseMimeType: "application/json",
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    let content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return content;
  } catch (error) {
    console.error("❌ Gemini connection error:", error.message);
    throw error;
  }
};

const extractJSON = (text) => {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? jsonMatch[0] : text;
  } catch (e) {
    return text;
  }
};

const generateKundaliPrompt = (birthDetails) => {
  const { name, day, month, year, hour, minute, latitude, longitude, timezone, gender } = birthDetails;

  return `
    You are an expert Vedic Astrologer (Jyotishi). 
    Generate a 100% accurate and comprehensive Janma Kundali report based on Lahiri Ayanamsha (Chitra Paksha).
    
    INPUT DATA:
    - Name: ${name}
    - DOB: ${day}-${month}-${year}
    - TOB: ${hour}:${minute}
    - Coordinates: ${latitude}, ${longitude}
    - Gender: ${gender}
    - Timezone: ${timezone}

    TASK: Provide a massive JSON object containing every single detail for a professional Kundali application.
    IMPORTANT: Provide all descriptions, traits, and interpretations in BOTH Hindi and English.

    REQUIRED JSON STRUCTURE:
    {
      "basicDetails": {
        "name": "${name}",
        "dob": "${day}-${month}-${year}",
        "tob": "${hour}:${minute}",
        "place": "string",
        "sunrise": "string",
        "sunset": "string",
        "ayanamsha": "string"
      },
      "panchang": {
        "tithi": { "en": "string", "hi": "string" },
        "vara": { "en": "string", "hi": "string" },
        "nakshatra": { "en": "string", "hi": "string" },
        "yoga": { "en": "string", "hi": "string" },
        "karana": { "en": "string", "hi": "string" },
        "paksha": { "en": "string", "hi": "string" }
      },
      "avakadaChakra": {
        "varna": { "en": "string", "hi": "string" },
        "vashya": { "en": "string", "hi": "string" },
        "yoni": { "en": "string", "hi": "string" },
        "gana": { "en": "string", "hi": "string" },
        "nadi": { "en": "string", "hi": "string" },
        "sign": { "en": "string", "hi": "string" },
        "nakshatra": { "en": "string", "hi": "string" }
      },
      "planetaryPositions": [
        {
          "name": { "en": "Sun", "hi": "सूर्य" },
          "sign": { "en": "string", "hi": "string" },
          "degree": "string",
          "house": number,
          "nakshatra": { "en": "string", "hi": "string" },
          "status": "Direct/Retrograde"
        }
        // Repeat for Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu
      ],
      "charts": {
        "lagna": [ { "house": number, "sign": number, "planets": ["string"] } ], // Array of 12 houses
        "navamsa": [ { "house": number, "sign": number, "planets": ["string"] } ],
        "moon": [ { "house": number, "sign": number, "planets": ["string"] } ]
      },
      "predictions": {
        "personality": { "en": "string", "hi": "string" },
        "career": { "en": "string", "hi": "string" },
        "health": { "en": "string", "hi": "string" },
        "finance": { "en": "string", "hi": "string" },
        "marriage": { "en": "string", "hi": "string" }
      },
      "doshas": [
        {
          "name": { "en": "string", "hi": "string" },
          "present": boolean,
          "description": { "en": "string", "hi": "string" },
          "remedy": { "en": "string", "hi": "string" }
        }
      ],
      "dashas": [
        {
          "type": "Mahadasha",
          "lord": { "en": "string", "hi": "string" },
          "start": "string",
          "end": "string",
          "interpretation": { "en": "string", "hi": "string" }
        }
      ],
      "luckyPoints": {
        "numbers": [number],
        "days": { "en": ["string"], "hi": ["string"] },
        "colors": { "en": ["string"], "hi": ["string"] },
        "gemstone": { "en": "string", "hi": "string" }
      }
    }

    Return ONLY the JSON object. No preamble or markdown.
  `;
};

const generateKundali = async (birthDetails, which) => {
  try {
    let prompt = "";
    if (which === "kundali") {
      prompt = generateKundaliPrompt(birthDetails);
    } else if (which === "kundalimillan" || which === "kundlalimilan") {
      prompt = generateKundalimilanPrompt(birthDetails);
    }

    console.log(`🤖 Calling Gemini for ${which} generation...`);
    const aiResponse = await callGemini(prompt);

    if (!aiResponse) {
      console.warn('⚠️ No response from AI, using fallback data');
      return which === "kundalimillan" ? generateFallbackKundalimilan(birthDetails) : generateFallbackKundali(birthDetails);
    }

    try {
      const cleanResponse = extractJSON(aiResponse);
      const parsedResponse = JSON.parse(cleanResponse);
      console.log('✅ Gemini Response parsed successfully');
      return parsedResponse;
    } catch (parseError) {
      console.error('❌ Failed to parse Gemini response as JSON');
      console.error('AI Response snippet:', aiResponse.substring(0, 200));
      return which === "kundalimillan" ? generateFallbackKundalimilan(birthDetails) : generateFallbackKundali(birthDetails);
    }
  } catch (error) {
    console.error('❌ Error generating kundali:', error.message);
    return which === "kundalimillan" ? generateFallbackKundalimilan(birthDetails) : generateFallbackKundali(birthDetails);
  }
};

const generateFallbackKundali = (birthDetails) => {
  const { name, day, month, year, hour, minute, gender, language } = birthDetails;
  const isHindi = language === 'hi';

  const dayOfYear = day + (month - 1) * 30;
  const timeOfDay = hour + minute / 60;
  const zodiacIndex = Math.floor((dayOfYear + 79) / 30.44) % 12;
  const moonIndex = Math.floor((dayOfYear * 12.37 + timeOfDay) % 12);
  const nakshatraIndex = Math.floor((dayOfYear * 0.985) % 27);

  const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const zodiacSignsHindi = ['मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];

  const lagnaSign = zodiacSigns[zodiacIndex];
  const lagnaSignHindi = zodiacSignsHindi[zodiacIndex];
  const rashiSign = zodiacSigns[moonIndex];
  const rashiSignHindi = zodiacSignsHindi[moonIndex];

  const nakshatras = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  const nakshatrasHindi = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'अश्लेषा', 'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्व आषाढ़ा', 'उत्तर आषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्व भाद्रपद', 'उत्तर भाद्रपद', 'रेवती'];

  const nakshatraName = nakshatras[nakshatraIndex];
  const nakshatraNameHindi = nakshatrasHindi[nakshatraIndex];

  const rulingPlanets = ['Mars', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus', 'Sun'];
  const rulingPlanetsHindi = ['मंगल', 'शुक्र', 'सूर्य', 'चंद्र', 'मंगल', 'राहु', 'बृहस्पति', 'शनि', 'बुध', 'केतु', 'शुक्र', 'सूर्य'];
  const elements = ['Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water'];

  return {
    basicDetails: {
      name,
      dob: `${day}-${month}-${year}`,
      tob: `${hour}:${minute}`,
      place: "Unknown",
      sunrise: "06:30 AM",
      sunset: "06:15 PM",
      ayanamsha: "Lahiri"
    },
    panchang: {
      tithi: { en: "Ekadashi", hi: "एकादशी" },
      vara: { en: "Monday", hi: "सोमवार" },
      nakshatra: { en: nakshatraName, hi: nakshatraNameHindi },
      yoga: { en: "Siddha", hi: "सिद्ध" },
      karana: { en: "Bava", hi: "बव" },
      paksha: { en: "Shukla", hi: "शुक्ल" }
    },
    avkadaChakra: {
      varna: { en: "Brahmin", hi: "ब्राह्मण" },
      vashya: { en: "Jalchar", hi: "जलचर" },
      yoni: { en: "Gaja", hi: "गज" },
      gana: { en: "Deva", hi: "देव" },
      nadi: { en: "Antya", hi: "अंत्य" },
      sign: { en: rashiSign, hi: rashiSignHindi },
      nakshatra: { en: nakshatraName, hi: nakshatraNameHindi }
    },
    planetaryPositions: [
      { name: { en: "Sun", hi: "सूर्य" }, sign: { en: zodiacSigns[zodiacIndex], hi: zodiacSignsHindi[zodiacIndex] }, degree: "15° 20'", house: 1, nakshatra: { en: "Ashwini", hi: "अश्विनी" }, status: "Direct" },
      { name: { en: "Moon", hi: "चंद्र" }, sign: { en: rashiSign, hi: rashiSignHindi }, degree: "10° 45'", house: 5, nakshatra: { en: nakshatraName, hi: nakshatraNameHindi }, status: "Direct" }
    ],
    charts: {
      lagna: Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: (zodiacIndex + i) % 12 + 1, planets: [] })),
      navamsa: Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: (zodiacIndex + i) % 12 + 1, planets: [] })),
      moon: Array.from({ length: 12 }, (_, i) => ({ house: i + 1, sign: (moonIndex + i) % 12 + 1, planets: [] }))
    },
    predictions: {
      personality: { en: "Dynamic personality.", hi: "गतिशील व्यक्तित्व।" },
      career: { en: "Good prospects.", hi: "अच्छी संभावनाएं।" },
      health: { en: "Good health.", hi: "अच्छा स्वास्थ्य।" },
      finance: { en: "Stable growth.", hi: "स्थिर विकास।" },
      marriage: { en: "Harmonious life.", hi: "सामंजस्यपूर्ण जीवन।" }
    },
    doshas: [
      { name: { en: "Mangal Dosha", hi: "मंगल दोष" }, present: false, description: { en: "No major dosha.", hi: "कोई बड़ा दोष नहीं।" }, remedy: { en: "Meditation.", hi: "ध्यान।" } }
    ],
    dashas: [
      { type: "Mahadasha", lord: { en: "Jupiter", hi: "बृहस्पति" }, start: "2020", end: "2036", interpretation: { en: "Growth phase.", hi: "विकास का चरण।" } }
    ],
    luckyPoints: {
      numbers: [3, 7, 9],
      days: { en: ["Thursday"], hi: ["गुरुवार"] },
      colors: { en: ["Yellow"], hi: ["पीला"] },
      gemstone: { en: "Yellow Sapphire", hi: "पुखराज" }
    }
  };
};

const getLocationFromCoordinates = (latitude, longitude) => {
  const locations = {
    '28.7041,77.1025': 'Delhi',
    '19.0760,72.8777': 'Mumbai',
    '13.0827,80.2707': 'Chennai',
    '31.5497,74.3436': 'Amritsar',
    '28.4089,77.3178': 'Faridabad'
  };

  return locations[`${latitude},${longitude}`] || null;
};

const responseAI = async () => {
  try {
    const apiKey = process.env.AI_KEY;

    const response = await fetch('https://api.a4f.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'x-a4f-cache': 'read',
        'x-a4f-metadata-user-id': 'user_123'
      },
      body: JSON.stringify({
        model: 'provider-5/gpt-4.1-nano',
        messages: [
          { role: 'user', content: 'Write a short poem about Next.js.' }
        ],
        temperature: 0.9
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ AI response received:', data);
    return data;
  } catch (error) {
    console.error('❌ AI connection error:', error);
    process.exit(1);
  }
};

const generateKundalimilanPrompt = (birthDetails) => {
  const {
    boyname, girlname,
    boyday, girlday, boymonth, girlmonth, boyyear, girlyear,
    boyhour, girlhour, boyminute, girlminute,
    boylatitude, boylongitude, girllatitude, girllongitude,
    timezone, language
  } = birthDetails;

  const boyLocationName = getLocationFromCoordinates(boylatitude, boylongitude) || "India";
  const girlLocationName = getLocationFromCoordinates(girllatitude, girllongitude) || "India";
  const timeZoneStr = timezone || 5.5;

  const isHindi = language === "hi";
  const langInstruction = isHindi ? "Hindi" : "English";

  return `
    You are an expert Vedic astrologer. Your job is to generate a complete and accurate Vedic Kundali Comparison based ONLY on the birth details provided. Avoid assumptions not supported by Vedic rules.

    Respond ONLY in valid JSON. No explanation, no introduction, no extra text.

    Language of output: ${langInstruction}

    Boy Birth Details:
    - boyName: ${boyname || "boy"}
    - Date of Birth: ${boyday}-${boymonth}-${boyyear}
    - Time of Birth: ${boyhour}:${boyminute}
    - Place of Birth: ${boyLocationName} (Lat: ${boylatitude}, Lon: ${boylongitude})
    - Timezone: UTC+${timeZoneStr}

    Girl Birth Details:
    - girlName: ${girlname || "girl"}
    - Date of Birth: ${girlday}-${girlmonth}-${girlyear}
    - Time of Birth: ${girlhour}:${girlminute}
    - Place of Birth: ${girlLocationName} (Lat: ${girllatitude}, Lon: ${girllongitude})
    - Timezone: UTC+${timeZoneStr}

    Return JSON in EXACTLY this format:

    {
      "birthChart": {
        "ascendant": {
          "sign": "string",
          "signHindi": "string",
          "degree": number,
          "nakshatra": "string",
          "lord": "string"
        },
        "sunSign": {
          "sign": "string",
          "signHindi": "string"
        },
        "moonSign": {
          "sign": "string",
          "signHindi": "string"
        },
        "planets": [
          {
            "name": "string",
            "nameHindi": "string",
            "sign": "string",
            "signHindi": "string",
            "degree": number,
            "house": number
          }
        ]
      },

      "kundaliInfo": {
        "lagna": {
          "name": "string",
          "nameHindi": "string",
          "rulingPlanet": "string",
          "rulingPlanetHindi": "string",
          "element": "string (Fire/Earth/Air/Water)",
          "traits": "string (description of lagna characteristics)"
        },

        "rashi": {
          "name": "string (Moon Sign)",
          "nameHindi": "string",
          "rulingPlanet": "string",
          "rulingPlanetHindi": "string",
          "element": "string (Fire/Earth/Air/Water)",
          "traits": "string (description of moon sign characteristics)"
        },

        "nakshatra": {
          "name": "string (Nakshatra/Constellation)",
          "nameHindi": "string",
          "rulingPlanet": "string",
          "rulingPlanetHindi": "string",
          "element": "string (Fire/Earth/Air/Water)",
          "traits": "string (description of nakshatra characteristics)"
        },

        "varna": {
          "name": "string (Brahmin/Kshatriya/Vaishya/Shudra)",
          "nameHindi": "string",
          "type": "string",
          "characteristics": "string (varna characteristics and nature)"
        },

        "yogas": [
          {
            "name": "string",
            "nameHindi": "string",
            "description": "string",
            "descriptionHindi": "string"
          }
        ],
        "doshas": [
          {
            "name": "string",
            "nameHindi": "string",
            "severity": "Low | Medium | High",
            "remedy": "string",
            "remedyHindi": "string"
          }
        ],
        "luckNumbers": [number, number, number],
        "luckDays": ["string", "string"],
        "luckyColors": ["string", "string"],

        "careerPrediction": {
          "suitableProfessions": ["string", "string"],
          "businessSuitability": "Good | Average | Challenging",
          "description": "string"
        },

        "healthPrediction": {
          "strengths": ["string", "string"],
          "weaknesses": ["string"],
          "recommendations": ["string", "string"]
        },

        "relationshipPrediction": {
          "compatibilityType": "Compatible | Neutral | Challenging",
          "marriageAge": "string",
          "spousalTraits": "string",
          "familyLife": "string"
        }
      },

      "dashas": [
        {
          "name": "Mahadasha",
          "lord": "string",
          "startYear": number,
          "endYear": number,
          "description": "string",
          "descriptionHindi": "string"
        }
      ],

      "simplifiedVersion": {
        "personality": "string",
        "lifeTheme": "string",
        "mainChallenges": "string",
        "keyStrengths": "string",
        "adviceForSuccess": "string"
      }
    }

    IMPORTANT RULES:
    - Output must be 100% valid JSON or the system will fail.
    - Do not include any Markdown formatting.
    - Only include values based on Vedic astrology.
    - If any value is uncertain, calculate using Vedic rules — never guess randomly.

    CRITICAL INSTRUCTIONS FOR LAGNA, RASHI, NAKSHATRA, VARNA:
    1. LAGNA (Ascendant): Calculate from the exact time of birth. This is the most important indicator of personality.
      - Determine the zodiac sign at the eastern horizon at birth time
      - Include the ruling planet and element
      - Provide detailed personality traits based on lagna sign
      
    2. RASHI (Moon Sign): Calculate based on Moon's position at birth
      - Determine which zodiac sign the Moon was in at birth
      - This represents emotions, mind, and inner nature
      - Include ruling planet and element
      
    3. NAKSHATRA (Birth Star): Calculate Moon's position in the 27 lunar mansions
      - Determine which nakshatra the Moon occupies
      - Include ruling planet and constellation characteristics
      - These are: Ashwini, Bharani, Krittika, Rohini, Mrigashira, Ardra, Punarvasu, Pushya, Ashlesha, Magha, Purva Phalguni, Uttara Phalguni, Hasta, Chitra, Swati, Vishakha, Anuradha, Jyeshtha, Mula, Purva Ashadha, Uttara Ashadha, Shravana, Dhanishta, Shatabhisha, Purva Bhadrapada, Uttara Bhadrapada, Revati
      
    4. VARNA: Determine from ascendant and planetary positions
      - Brahmin (Air/Sattwic) - Mercury, Venus, Jupiter, Moon
      - Kshatriya (Fire) - Sun, Mars
      - Vaishya (Earth/Mixed) - Mercury, Venus
      - Shudra (Water) - Saturn, Rahu
      - Provide characteristics based on the varna
    `;
};

const generateFallbackKundalimilan = (birthDetails) => {
  const { boyname, girlname, boyday, girlday, boymonth, girlmonth, boyyear, girlyear, boyhour, girlhour, boyminute, girlminute, language } = birthDetails;

  return {
    matchSummary: {
      totalPoints: 24,
      maxPoints: 36,
      conclusion: { en: "Good Match", hi: "अच्छा मिलान" },
      verdictText: {
        en: "The compatibility between the two is good. Most factors are in alignment, ensuring a harmonious and stable relationship.",
        hi: "दोनों के बीच अनुकूलता अच्छी है। अधिकांश कारक संरेखण में हैं, जो एक सामंजस्यपूर्ण और स्थिर संबंध सुनिश्चित करते हैं।"
      }
    },
    boyProfile: {
      rashi: { en: "Aries", hi: "मेष" },
      nakshatra: { en: "Ashwini", hi: "अश्विनी" },
      gana: { en: "Dev", hi: "देव" },
      manglik: { isPresent: false, details: { en: "No Manglik Dosha found.", hi: "कोई मंगल दोष नहीं पाया गया।" } }
    },
    girlProfile: {
      rashi: { en: "Leo", hi: "सिंह" },
      nakshatra: { en: "Magha", hi: "मघा" },
      gana: { en: "Dev", hi: "देव" },
      manglik: { isPresent: false, details: { en: "No Manglik Dosha found.", hi: "कोई मंगल दोष नहीं पाया गया।" } }
    },
    ashtakoot: [
      { id: 1, name: { en: "Varna", hi: "वर्ण" }, area: { en: "Ego/Work", hi: "कार्य/स्वभाव" }, max: 1, obtained: 1, description: { en: "Excellent compatibility.", hi: "उत्कृष्ट अनुकूलता।" } },
      { id: 2, name: { en: "Vashya", hi: "वश्य" }, area: { en: "Dominance", hi: "नियंत्रण/वर्चस्व" }, max: 2, obtained: 2, description: { en: "Mutual attraction is strong.", hi: "आपसी आकर्षण मजबूत है।" } },
      { id: 3, name: { en: "Tara", hi: "तारा" }, area: { en: "Destiny", hi: "भाग्य" }, max: 3, obtained: 3, description: { en: "Favorable destiny alignment.", hi: "भाग्य का अनुकूल संरेखण।" } },
      { id: 4, name: { en: "Yoni", hi: "योनि" }, area: { en: "Intimacy", hi: "यौन अनुकूलता" }, max: 4, obtained: 2, description: { en: "Neutral compatibility.", hi: "तटस्थ अनुकूलता।" } },
      { id: 5, name: { en: "Maitri", hi: "मैत्री" }, area: { en: "Friendship", hi: "मानसिक अनुकूलता" }, max: 5, obtained: 4, description: { en: "Good mental friendship.", hi: "अच्छी मानसिक मित्रता।" } },
      { id: 6, name: { en: "Gana", hi: "गण" }, area: { en: "Temperament", hi: "व्यवहार" }, max: 6, obtained: 6, description: { en: "Both belong to the same Gana.", hi: "दोनों एक ही गण के हैं।" } },
      { id: 7, name: { en: "Bhakoot", hi: "भकूट" }, area: { en: "Love/Finance", hi: "प्रेम और समृद्धि" }, max: 7, obtained: 0, description: { en: "Bhakoot Dosha present.", hi: "भकूट दोष मौजूद है।" } },
      { id: 8, name: { en: "Nadi", hi: "नाड़ी" }, area: { en: "Health", hi: "शारीरिक स्वास्थ्य" }, max: 8, obtained: 6, description: { en: "Average health compatibility.", hi: "औसत स्वास्थ्य अनुकूलता।" } }
    ],
    doshas: [
      { name: { en: "Manglik Dosha", hi: "मंगल दोष" }, status: { en: "Absent", hi: "अनुपस्थित" }, present: false, remedy: { en: "None", hi: "कोई नहीं" } },
      { name: { en: "Nadi Dosha", hi: "नाड़ी दोष" }, status: { en: "Absent", hi: "अनुपस्थित" }, present: false, remedy: { en: "None", hi: "कोई नहीं" } },
      { name: { en: "Bhakoot Dosha", hi: "भकूट दोष" }, status: { en: "Present", hi: "मौजूद" }, present: true, remedy: { en: "Worship Gauri-Shankar.", hi: "गौरी-शंकर की पूजा करें।" } }
    ],
    detailedAnalysis: {
      mentalHarmony: { en: "The couple shares similar thinking patterns.", hi: "दंपति समान विचार साझा करते हैं।" },
      physicalCompatibility: { en: "Physical attraction is moderate but healthy.", hi: "शारीरिक आकर्षण मध्यम लेकिन स्वस्थ है।" },
      financialGrowth: { en: "Shared efforts will lead to slow but steady wealth.", hi: "साझा प्रयासों से धीरे-धीरे लेकिन निरंतर धन की प्राप्ति होगी।" },
      familyProgeny: { en: "Positive indications for family happiness.", hi: "पारिवारिक सुख के सकारात्मक संकेत।" }
    }
  };
};

module.exports = {
  connectDB,
  responseAI,
  generateKundali,
  generateKundaliPrompt,
  generateFallbackKundali,
  generateFallbackKundalimilan,
  getLocationFromCoordinates,
  generateKundalimilanPrompt
};