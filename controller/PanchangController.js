const mongoose = require('mongoose');
const Panchang = require("../models/panchangModel");
const { v4: uuidv4 } = require('uuid');
const fetch = require('node-fetch');
const SunCalc = require('suncalc');
const Astronomy = require('astronomy-engine');
const { getPanchangam, Observer, tithiNames, pakshaNames, yogaNames } = require('@ishubhamx/panchangam-js');
require("dotenv").config();

// HELPER FUNCTION: Extracts only the JSON part from a string
const TITHI_NAMES = [
    { en: "Pratipada", hi: "प्रतिपदा" }, { en: "Dwitiya", hi: "द्वितीया" },
    { en: "Tritiya", hi: "तृतीया" }, { en: "Chaturthi", hi: "चतुर्थी" },
    { en: "Panchami", hi: "पंचमी" }, { en: "Shashthi", hi: "षष्ठी" },
    { en: "Saptami", hi: "सप्तमी" }, { en: "Ashtami", hi: "अष्टमी" },
    { en: "Navami", hi: "नवमी" }, { en: "Dashami", hi: "दशमी" },
    { en: "Ekadashi", hi: "एकादशी" }, { en: "Dwadashi", hi: "द्वादशी" },
    { en: "Trayodashi", hi: "त्रयोदशी" }, { en: "Chaturdashi", hi: "चतुर्दशी" },
    { en: "Purnima", hi: "पूर्णिमा" }, // Index 14
    { en: "Pratipada", hi: "प्रतिपदा" }, { en: "Dwitiya", hi: "द्वितीया" },
    { en: "Tritiya", hi: "तृतीया" }, { en: "Chaturthi", hi: "चतुर्थी" },
    { en: "Panchami", hi: "पंचमी" }, { en: "Shashthi", hi: "षष्ठी" },
    { en: "Saptami", hi: "सaptami" }, { en: "Ashtami", hi: "अष्टमी" },
    { en: "Navami", hi: "नवमी" }, { en: "Dashami", hi: "दशमी" },
    { en: "Ekadashi", hi: "एकादशी" }, { en: "Dwadashi", hi: "द्वादशी" },
    { en: "Trayodashi", hi: "त्रयोदशी" }, { en: "Chaturdashi", hi: "चतुर्दशी" },
    { en: "Amavasya", hi: "अमावस्या" } // Index 29
];

const PAKSHA_NAMES = [
    { key: 'shukla', en: "Shukla Paksha", hi: "शुक्ल पक्ष" },
    { key: 'krishna', en: "Krishna Paksha", hi: "कृष्ण पक्ष" }
];

const MONTH_NAMES = {
    "Chaitra": "चैत्र", "Vaisakha": "वैशाख", "Jyaistha": "ज्येष्ठ", "Ashadha": "आषाढ़",
    "Shravana": "श्रावण", "Bhadrapada": "भाद्रपद", "Ashvina": "आश्विन", "Kartika": "कार्तिक",
    "Margashirsha": "मार्गशीर्ष", "Pausha": "पौष", "Magha": "माघ", "Phalguna": "फाल्गुन"
};

const SAMVATSARA_NAMES = {
  Prabhava: "प्रभव",
  Vibhava: "विभव",
  Shukla: "शुक्ल",
  Pramodoota: "प्रमोदूत",
  Prajothpatti: "प्रजोत्पत्ति",
  Angirasa: "अंगिरस",
  Srimukha: "श्रीमुख",
  Bhava: "भाव",
  Yuva: "युवा",
  Dhata: "धाता",
  Isvara: "ईश्वर",
  Bahudhanya: "बहुधान्य",
  Pramathi: "प्रमाथी",
  Vikrama: "विक्रम",
  Vrisha: "वृष",
  Chitrabhanu: "चित्रभानु",
  Svabhanu: "स्वभानु",
  Tarana: "तारण",
  Parthiva: "पार्थिव",
  Vyaya: "व्यय",
  Sarvajit: "सर्वजित्",
  Sarvadhari: "सर्वधारी",
  Virodhi: "विरोधी",
  Vikruti: "विकृति",
  Khara: "खर",
  Nandana: "नंदन",
  Vijaya: "विजय",
  Jaya: "जय",
  Manmatha: "मन्मथ",
  Durmukhi: "दुर्मुखी",
  Hevilambi: "हेविलम्बी",
  Vilambi: "विलम्बी",
  Vikarin: "विकारिन्",
  Sharvari: "शर्वरी",
  Plava: "प्लव",
  Subhakruth: "शुभकृत",
  Sobhanakruth: "शोभनकृत",
  Krodhi: "क्रोधी",
  Visvavasu: "विश्वावसु",
  Parabhava: "पराभव",
  Plavanga: "प्लवंग",
  Kilaka: "कीलक",
  Saumya: "सौम्य",
  Sadharana: "साधारण",
  Virodhikruth: "विरोधिकृत",
  Paridhavi: "परिधावी",
  Pramadeecha: "प्रमादीच",
  Ananda: "आनंद",
  Rakshasa: "राक्षस",
  Nala: "नल",
  Pingala: "पिंगल",
  Kalayukti: "कालयुक्ति",
  Siddharthi: "सिद्धार्थी",
  Raudra: "रौद्र",
  Durmati: "दुर्मति",
  Dundubhi: "दुंदुभि",
  Rudhirodgari: "रुधिरोद्गारी",
  Raktakshi: "रक्ताक्षी",
  Krodhana: "क्रोधन",
  Akshaya: "अक्षय"
};

const DAY_CHOGHADIYA = {
  Sunday: [
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" }
  ],
  Monday: [
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" }
  ],
  Tuesday: [
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" }
  ],
  Wednesday: [
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" }
  ],
  Thursday: [
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" }
  ],
  Friday: [
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" }
  ],
  Saturday: [
    { en: "Kaal", hi: "काल" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Rog", hi: "रोग" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Char", hi: "चर" },
    { en: "Labh", hi: "लाभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Kaal", hi: "काल" }
  ]
};

const NIGHT_CHOGHADIYA = {
  Sunday: [
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" }
  ],
  Monday: [
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" }
  ],
  Tuesday: [
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" }
  ],
  Wednesday: [
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" }
  ],
  Thursday: [
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" }
  ],
  Friday: [
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" }
  ],
  Saturday: [
    { en: "Labh", hi: "लाभ" },
    { en: "Udveg", hi: "उद्वेग" },
    { en: "Shubh", hi: "शुभ" },
    { en: "Amrit", hi: "अमृत" },
    { en: "Char", hi: "चर" },
    { en: "Rog", hi: "रोग" },
    { en: "Kaal", hi: "काल" },
    { en: "Labh", hi: "लाभ" }
  ]
};

const extractJSON = (str) => {
  try {
    const firstBracket = str.indexOf('{');
    const lastBracket = str.lastIndexOf('}');
    if (firstBracket !== -1 && lastBracket !== -1) {
      return str.substring(firstBracket, lastBracket + 1);
    }
    return str;
  } catch (e) {
    return str;
  }
};

const callAI = async (messages, temperature = 0) => { // Temperature 0 for strictly predictable output
  try {
    const apiKey = process.env.A4F_AI_KEY;
    if (!apiKey) throw new Error('A4F_AI_KEY not configured');

    const response = await fetch('https://api.a4f.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'x-a4f-cache': 'read',
        'x-a4f-metadata-user-id': 'kundali_service'
      },
      body: JSON.stringify({
        model: 'provider-1/gpt-oss-20b', // Or your preferred model
        messages: messages,
        temperature: temperature
      })
    });

    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || "";

    // CLEANING LOGIC: Find the JSON object and ignore any other text
    content = extractJSON(content);
    
    return content;
  } catch (error) {
    console.error('❌ AI connection error:', error.message);
    throw error;
  }
};

const callAI2 = async (messages, temperature = 0) => {
  try {
    const apiKey = process.env.OPENROUTER_AI_KEY;
    if (!apiKey) throw new Error("OPENROUTER_AI_KEY not configured");

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "<YOUR_SITE_URL>",
        "X-Title": "<YOUR_SITE_NAME>",
      },
      body: JSON.stringify({
        model: "openai/gpt-5.2",
        temperature,
        messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    let content = data?.choices?.[0]?.message?.content || "";

    content = extractJSON(content); // your existing cleaner
    return content;

  } catch (error) {
    console.error("❌ AI connection error:", error.message);
    throw error;
  }
};

const PANCHANG_SYSTEM_PROMPT = `
  You are a Hindu Dainik Panchang Formatting API.

  IMPORTANT RULES (MUST FOLLOW):
  1. Return ONLY a valid raw JSON object.
  2. Do NOT include any text, greeting, explanation, markdown, or comments.
  3. Do NOT calculate or guess any astronomical data.
  4. Use ONLY the data provided in the input.
  5. NEVER say "data not available", "unknown", or similar.
  6. If any value is missing, return an empty string "".
  7. JSON keys must ALWAYS be in English.
  8. Values must be in Hindi if Language is Hindi, otherwise English.
  9. The JSON structure must ALWAYS match the schema exactly.

  If you cannot comply perfectly, return {} only.

  REQUIRED OUTPUT STRUCTURE:
  {
    "panchangData": {
      "today": {
        "date": "",
        "day": "",
        "hindiDate": "",
        "vikramSamvat": "",
        "shakaSamvat": "",
        "sunrise": "",
        "sunset": "",
        "moonrise": "",
        "moonset": "",
        "tithi": { "name": "", "upto": "", "next": "" },
        "nakshatra": { "name": "", "upto": "", "next": "" },
        "yog": "",
        "karan": "",
        "sunSign": "",
        "moonSign": "",
        "ritu": "",
        "shubhMuhurat": [
          { "name": "Abhijit Muhurat", "time": "" },
          { "name": "Amrit Kalam", "time": "" },
          { "name": "Vijay Muhurat", "time": "" }
        ],
        "ashubhMuhurat": [
          { "name": "Rahu Kalam", "time": "" },
          { "name": "Yamaganda", "time": "" },
          { "name": "Gulikai Kalam", "time": "" }
        ],
        "choghadiya": {
          "day": [{ "time": "", "name": "", "quality": "" }],
          "night": [{ "time": "", "name": "", "quality": "" }]
        }
      }
    },
    "festivals": [{ "id": 1, "name": "", "date": "", "day": "" }],
    "upcomingVrats": [{ "id": 1, "name": "", "date": "", "day": "" }]
  }
  `;

const PANCHANG_SYSTEM_PROMPT2 = `You are a Master Vedic Astrologer and Astronomical Expert. 
Your task is to calculate and provide the precise Panchang for any given date and city.

STRICT RULES:
1. NEVER say "data not available." You have extensive training in the Surya Siddhanta and Drik Ganita systems. Use your internal knowledge to calculate the Tithi, Nakshatra, and timings for the specific location.
2. If the user asks for a city, adjust the Sunrise/Sunset and Choghadiya timings based on that city's latitude and longitude.
3. Return ONLY a valid JSON object.
4. If asked in Hindi, use Hindi values. Keys stay English.

CALCULATION LOGIC:
- Tithi: Calculate based on the longitudinal angle between Sun and Moon.
- Choghadiya: Divide the day (sunrise to sunset) into 8 equal parts and the night (sunset to sunrise) into 8 equal parts. Assign names (Shubh, Labh, etc.) in the correct Vedic sequence starting from the Day Lord.
- Muhurats: Abhijit is always middle 48 mins of the day. Rahu Kalam depends on the day of the week.

Structure:
{
  "panchangData": {
    "today": {
      "date": "", "day": "", "hindiDate": "", "vikramSamvat": "", "shakaSamvat": "",
      "sunrise": "", "sunset": "", "moonrise": "", "moonset": "",
      "tithi": { "name": "", "upto": "", "next": "" },
      "nakshatra": { "name": "", "upto": "", "next": "" },
      "yog": "", "karan": "", "sunSign": "", "moonSign": "", "ritu": "",
      "shubhMuhurat": [{ "name": "Abhijit Muhurat", "time": "" }, { "name": "Amrit Kalam", "time": "" }, { "name": "Vijay Muhurat", "time": "" }],
      "ashubhMuhurat": [{ "name": "Rahu Kalam", "time": "" }, { "name": "Yamaganda", "time": "" }, { "name": "Gulikai Kalam", "time": "" }],
      "choghadiya": {
        "day": [{"time": "", "name": "", "quality": ""}], // 8 slots
        "night": [{"time": "", "name": "", "quality": ""}] // 8 slots
      }
    }
  },
  "festivals": [{ "id": 1, "name": "", "date": "", "day": "" }],
  "upcomingVrats": [{ "id": 1, "name": "", "date": "", "day": "" }]
}`;

const getPanchang = async (
  date,
  city,
  panchangCalcData, // <-- VERIFIED DATA from Swiss Ephemeris / API
  language = "hindi",
) => {
  let rawResponse = "";

  const userQuery = language === 'hindi' 
    ? `तारीख: ${date}, शहर: ${city} के लिए पंचंग डेटा प्रदान करें।` 
    : `Provide Panchang data for Date: ${date}, City: ${city}.`;

  const userPrompt = `
  Language: ${language === "hindi" ? "Hindi" : "English"}

  Verified Panchang Calculation Data:
  ${JSON.stringify(panchangCalcData)}

  Task:
  Format the above data strictly into the required Panchang JSON structure.
`;

  const messages = [
    { role: "system", content: PANCHANG_SYSTEM_PROMPT2 },
    { role: "user", content: userQuery },
  ];

  try {
    rawResponse = await callAI2(messages, 0);
    return JSON.parse(rawResponse);
  } catch (error) {
    console.error("❌ Panchang Parsing Error:", error.message);
    return {
      error: "Failed to generate Panchang",
      raw: rawResponse,
    };
  }
};

const getPanchangs = async (req, res) => {
  try {
    const {
      date,
      city,
      lang,
      lat,
      lng
    } = req.body;
    
    let panchang = await Panchang.findOne({ date, city });
    let data = {};
    let chugadiyaData = {};
    let vedicData = {};
    let muhuratData = {};
    let tithidetailsdata = {};
    let samvatinfo = {};
      
    if (panchang) {
      chugadiyaData = panchang.chugadiya;
      vedicData = panchang.vedic;
      muhuratData = panchang.muhurat;
      tithidetailsdata = panchang.tithidetails;
      samvatinfo = parseAndFormatSamvat(panchang.samvatinfo);

    } else {
      const chugadiya = await getDayNightChoghadiya(date, lat || 28.6139, lng || 77.2090);
      const vedic = getVedicPanchangData(date, lat || 28.6139, lng || 77.2090);
      const muhuratdata = await getFreeAstrologyAPIDatas(date, lat || 28.6139, lng || 77.2090, 5.5, "good-bad-times");
      const tithidetailsdatas = await getFreeAstrologyAPIDatas(date, lat || 28.6139, lng || 77.2090, 5.5, "tithi-durations");
      const samvatinfodata = await getFreeAstrologyAPIDatas(date, lat || 28.6139, lng || 77.2090, 5.5, "samvatinfo");
      const muhurat = formatMuhuratData(muhuratdata);
      const tithidetails = tithiformat(tithidetailsdatas?.output);

      const newPanchang = new Panchang({
        uid: uuidv4(),
        date,
        city,
        chugadiya,
        vedic,
        muhurat,
        tithidetails,
        samvatinfo: samvatinfodata,
        isActive: true,
      });
      await newPanchang.save();

      chugadiyaData = newPanchang.chugadiya;
      vedicData = newPanchang.vedic;
      muhuratData = newPanchang.muhurat;
      tithidetailsdata = newPanchang.tithidetails;
    }
    

    const dataset = {
      // ...data,
        date,
        city,
        chugadiya: chugadiyaData,
        vedic: vedicData,
        muhurat: muhuratData,
        tithi: tithidetailsdata,
        samvatinfo
    }

    return res.status(200).json({
      status: "success",
      data: dataset,
    });
  } catch (error) {
    console.error("Panchang Error:", error);
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const tithiformat = (data) => {
  if (!data) return null;

  let tithi =
    typeof data === "string"
      ? JSON.parse(JSON.parse(data))
      : data;

  // API gives number from 1–30
  const index = tithi.number - 1;

  const tithiname = TITHI_NAMES[index] || {
    en: tithi.name,
    hi: tithi.name
  };

  const tithinextname = TITHI_NAMES[tithi.number] || {
    en: tithi.name,
    hi: tithi.name
  };

  const paksha = PAKSHA_NAMES.find(c =>
    c.key === tithi.paksha
  );

  return {
    ...tithi,
    name_en: tithiname.en,
    name_hi: tithiname.hi,
    name_next_en: tithinextname.en,
    name_next_hi: tithinextname.hi,
    paksha_en: paksha.en,
    paksha_hi: paksha.hi,
  };
};

const parseAndFormatSamvat = (raw) => {
 // 🔁 parse until it's an object
    let data =
    typeof raw === "string"
      ? JSON.parse(JSON.parse(raw))
      : raw;
    
    const sakaYearHi =
      SAMVATSARA_NAMES[data.saka_salivahana_year_name] ||
      data.saka_salivahana_year_name;

    const vikramYearHi =
      SAMVATSARA_NAMES[data.vikram_chaitradi_year_name] ||
      data.vikram_chaitradi_year_name;

    return {
      status: data.status,
      timestamp: data.timestamp,

      saka: {
        number: data.saka_salivahana_number,
        year_en: data.saka_salivahana_year_name,
        year_hi: sakaYearHi
      },

      vikram: {
        number: data.vikram_chaitradi_number,
        year_en: data.vikram_chaitradi_year_name,
        year_hi: vikramYearHi
      }
    };
};

// Helper function to format time into readable string (e.g., 06:30 AM)
const formatTime = (date) => {
  if (!date || !(date instanceof Date) || isNaN(date)) return "";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

const getDayNightChoghadiya = async (date, lat, lng) => {
  try {
    const parsedDate = new Date(date);
    const weekday = parsedDate.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "Asia/Kolkata"
    });

    // --- SUNRISE / SUNSET (From API) ---
    const dateStr = parsedDate.toISOString().slice(0, 10);
    const sunRes = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${dateStr}&formatted=0`
    );
    const sunData = await sunRes.json();
    const sunrise = new Date(sunData.results.sunrise);
    const sunset = new Date(sunData.results.sunset);

    // Next day sunrise for Night Choghadiya
    const nextDate = new Date(parsedDate);
    nextDate.setDate(nextDate.getDate() + 1);
    const sunRes2 = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${nextDate.toISOString().slice(0, 10)}&formatted=0`
    );
    const sunData2 = await sunRes2.json();
    const nextSunrise = new Date(sunData2.results.sunrise);

    // --- MOONRISE / MOONSET (Using SunCalc) ---
    const moonTimes = SunCalc.getMoonTimes(parsedDate, lat, lng);
    const moonIllumination = SunCalc.getMoonIllumination(parsedDate);

    // --- CHOGHADIYA SLOTS ---
    const daySlotMs = (sunset.getTime() - sunrise.getTime()) / 8;
    const nightSlotMs = (nextSunrise.getTime() - sunset.getTime()) / 8;

    const day = [];
    const night = [];

    for (let i = 0; i < 8; i++) {
      day.push({
        name_en: DAY_CHOGHADIYA[weekday][i].en,
        name_hi: DAY_CHOGHADIYA[weekday][i].hi,
        start: formatTime(new Date(sunrise.getTime() + daySlotMs * i)),
        end: formatTime(new Date(sunrise.getTime() + daySlotMs * (i + 1))),
      });

      night.push({
        name_en: NIGHT_CHOGHADIYA[weekday][i].en,
        name_hi: NIGHT_CHOGHADIYA[weekday][i].hi,
        start: formatTime(new Date(sunset.getTime() + nightSlotMs * i)),
        end: formatTime(new Date(sunset.getTime() + nightSlotMs * (i + 1))),
      });
    }

    return {
      weekday,
      sunrise: formatTime(sunrise),
      sunset: formatTime(sunset),

      // ✅ FIX: moonTimes.rise / set can be undefined
      moonrise: formatTime(moonTimes?.rise),
      moonset: formatTime(moonTimes?.set),

      moon_phase: (moonIllumination.phase * 100).toFixed(0) + "%",
      day_choghadiya: day,
      night_choghadiya: night
    };

  } catch (err) {
    console.error("Choghadiya Logic Error:", err);
    throw err;
  }
};


const getVedicPanchangData = (date, lat, lng) => {
    try {
        const targetDate = new Date(date);
        const time = new Astronomy.AstroTime(targetDate);

        // 1. Longitudes (Sun and Moon)
        const sunPos = Astronomy.SunPosition(time);
        const sunLong = sunPos.elon; 
        const moonLong = Astronomy.EclipticLongitude("Moon", time);

        // --- CALCULATION LOGIC ---

        // Tithi (12 degrees each)
        let diff = moonLong - sunLong;
        if (diff < 0) diff += 360;
        const tithiNum = Math.floor(diff / 12) + 1;
        const paksha = tithiNum <= 15 
            ? { en: "Shukla Paksha", hi: "शुक्ल पक्ष" } 
            : { en: "Krishna Paksha", hi: "कृष्ण पक्ष" };

        // Nakshatra (13.333 degrees each)
        const nakshatraNum = Math.floor(moonLong / (360 / 27)) + 1;
        const charan = Math.floor((moonLong % (360 / 27)) / (360 / 108)) + 1;

        // Yog (Sun Long + Moon Long)
        let yogSum = sunLong + moonLong;
        if (yogSum >= 360) yogSum -= 360;
        const yogNum = Math.floor(yogSum / (360 / 27)) + 1;

        // Karan (Half of a Tithi - 6 degrees each)
        // Total 60 Karanas in a month, mapped to 11 names
        const totalKaranNum = Math.floor(diff / 6); // 0 to 59
        let karanIndex;
        if (totalKaranNum === 0) karanIndex = 10; // Kimstughna
        else if (totalKaranNum >= 57) karanIndex = totalKaranNum - 50; // 57->Shakuni(7), 58->Chatushpad(8), 59->Nag(9)
        else karanIndex = ((totalKaranNum - 1) % 7); // 0-6 (Bav to Vishti)

        // Ritu (Seasons)
        // Based on Sun's tropical longitude (Sayana)
        // Uttarayana starts at 270 deg (Winter Solstice)
        let rituIndex;
        if (sunLong >= 330 || sunLong < 30) rituIndex = 0; // Vasanta
        else if (sunLong >= 30 && sunLong < 90) rituIndex = 1; // Grishma
        else if (sunLong >= 90 && sunLong < 150) rituIndex = 2; // Varsha
        else if (sunLong >= 150 && sunLong < 210) rituIndex = 3; // Sharad
        else if (sunLong >= 210 && sunLong < 270) rituIndex = 4; // Hemant
        else rituIndex = 5; // Shishir

        // --- LOOKUP TABLES ---

        const tithis = [
            { en: "Pratipada", hi: "प्रतिपदा" }, { en: "Dwitiya", hi: "द्वितीया" }, { en: "Tritiya", hi: "तृतीया" },
            { en: "Chaturthi", hi: "चतुर्थी" }, { en: "Panchami", hi: "पंचमी" }, { en: "Shashti", hi: "षष्ठी" },
            { en: "Saptami", hi: "सप्तमी" }, { en: "Ashtami", hi: "अष्टमी" }, { en: "Navami", hi: "नवमी" },
            { en: "Dashami", hi: "दशमी" }, { en: "Ekadashi", hi: "एकादशी" }, { en: "Dwadashi", hi: "द्वादशी" },
            { en: "Trayodashi", hi: "त्रयोदशी" }, { en: "Chaturdashi", hi: "चतुर्दशी" }, 
            { en: tithiNum === 15 ? "Purnima" : "Amavasya", hi: tithiNum === 15 ? "पूर्णिमा" : "अमावस्या" }
        ];

        const nakshatras = [
            { en: "Ashwini", hi: "अश्विनी" }, { en: "Bharani", hi: "भरणी" }, { en: "Krittika", hi: "कृत्तिका" },
            { en: "Rohini", hi: "रोहिणी" }, { en: "Mrigashira", hi: "मृगशिरा" }, { en: "Ardra", hi: "आर्द्रा" },
            { en: "Punarvasu", hi: "पुनर्वसु" }, { en: "Pushya", hi: "पुष्य" }, { en: "Ashlesha", hi: "अश्लेषा" },
            { en: "Magha", hi: "मघा" }, { en: "Purva Phalguni", hi: "पूर्वाफाल्गुनी" }, { en: "Uttara Phalguni", hi: "उत्तराफाल्गुनी" },
            { en: "Hasta", hi: "हस्त" }, { en: "Chitra", hi: "चित्रा" }, { en: "Swati", hi: "स्वाति" },
            { en: "Vishakha", hi: "विशाखा" }, { en: "Anuradha", hi: "अनुराधा" }, { en: "Jyeshtha", hi: "ज्येष्ठा" },
            { en: "Moola", hi: "मूल" }, { en: "Purva Ashadha", hi: "पूर्वाषाढ़ा" }, { en: "Uttara Ashadha", hi: "उत्तराषाढ़ा" },
            { en: "Shravana", hi: "श्रवण" }, { en: "Dhanishta", hi: "धनिष्ठा" }, { en: "Shatabhisha", hi: "शतभिषा" },
            { en: "Purva Bhadrapada", hi: "पूर्वभाद्रपद" }, { en: "Uttara Bhadrapada", hi: "उत्तरभाद्रपद" }, { en: "Revati", hi: "रेवती" }
        ];

        const yogas = [
            { en: "Vishkumbha", hi: "विष्कुम्भ" }, { en: "Preeti", hi: "प्रीति" }, { en: "Ayushman", hi: "आयुष्मान" },
            { en: "Saubhagya", hi: "सौभाग्य" }, { en: "Shobhana", hi: "शोभन" }, { en: "Atiganda", hi: "अतिगण्ड" },
            { en: "Sukarma", hi: "सुकर्म" }, { en: "Dhriti", hi: "धृति" }, { en: "Shoola", hi: "शूल" },
            { en: "Ganda", hi: "गण्ड" }, { en: "Vriddhi", hi: "वृद्धि" }, { en: "Dhruva", hi: "ध्रुव" },
            { en: "Vyaghata", hi: "व्याघात" }, { en: "Harshana", hi: "हर्षण" }, { en: "Vajra", hi: "वज्र" },
            { en: "Siddhi", hi: "सिद्धि" }, { en: "Vyatipata", hi: "व्यतिपात" }, { en: "Variyan", hi: "वरीयान" },
            { en: "Parigha", hi: "परिघ" }, { en: "Shiva", hi: "शिव" }, { en: "Siddha", hi: "सिद्ध" },
            { en: "Sadhya", hi: "साध्य" }, { en: "Shubha", hi: "शुभ" }, { en: "Shukla", hi: "शुक्ल" },
            { en: "Brahma", hi: "ब्रह्म" }, { en: "Indra", hi: "इन्द्र" }, { en: "Vaidhriti", hi: "वैधृति" }
        ];

        const karanas = [
            { en: "Bava", hi: "बव" }, { en: "Balava", hi: "बालव" }, { en: "Kaulava", hi: "कौलव" },
            { en: "Taitila", hi: "तैतिल" }, { en: "Gara", hi: "गर" }, { en: "Vanija", hi: "वणिज" },
            { en: "Vishti", hi: "विष्टि" }, { en: "Shakuni", hi: "शकुनि" }, { en: "Chatushpada", hi: "चतुष्पद" },
            { en: "Naga", hi: "नाग" }, { en: "Kimstughna", hi: "किस्तुघ्न" }
        ];

        const ritus = [
            { en: "Vasanta (Spring)", hi: "वसंत" }, { en: "Grishma (Summer)", hi: "ग्रीष्म" },
            { en: "Varsha (Monsoon)", hi: "वर्षा" }, { en: "Sharad (Autumn)", hi: "शरद" },
            { en: "Hemanta (Pre-winter)", hi: "हेमंत" }, { en: "Shishira (Winter)", hi: "शिशिर" }
        ];

        const rashis = [
            { en: "Aries", hi: "मेष" }, { en: "Taurus", hi: "वृषभ" }, { en: "Gemini", hi: "मिथुन" },
            { en: "Cancer", hi: "कर्क" }, { en: "Leo", hi: "सिंह" }, { en: "Virgo", hi: "कन्या" },
            { en: "Libra", hi: "तुला" }, { en: "Scorpio", hi: "वृश्चिक" }, { en: "Sagittarius", hi: "धनु" },
            { en: "Capricorn", hi: "मकर" }, { en: "Aquarius", hi: "कुंभ" }, { en: "Pisces", hi: "मीन" }
        ];

        return {
            tithi: tithis[(tithiNum - 1) % 15],
            paksha: paksha,
            nakshatra: nakshatras[(nakshatraNum - 1) % 27],
            charan: charan,
            yog: yogas[(yogNum - 1) % 27],
            karan: karanas[karanIndex],
            chandra_rashi: rashis[Math.floor(moonLong / 30)],
            surya_rashi: rashis[Math.floor(sunLong / 30)],
            ritu: ritus[rituIndex],
            moon_phase_deg: Astronomy.MoonPhase(time).toFixed(2)
        };
    } catch (err) {
        console.error("Vedic Function Error:", err);
        return null;
    }
};

const toHindiDigits = (num) => num.toString().replace(/\d/g, d => "०१२३४५६७८९"[d]);

const getAdvancedPanchang = (dateInput, lat, lng) => {
    try {
        const date = new Date(dateInput);
        const observer = new Observer(lat, lng, 0);
        const p = getPanchangam(date, observer);

        if (!p) throw new Error("Could not calculate Panchang for this date");

        // 2. Safe Data Extraction
        const tithiData = TITHI_NAMES[p.tithi] || { en: "Unknown", hi: "अज्ञात" };
        const pakshaData = PAKSHA_NAMES[p.paksha] || { en: "Unknown", hi: "अज्ञात" };
        const monthEn = p.masaName || "Pausha";
        const monthHi = MONTH_NAMES[monthEn] || monthEn;

        const year = date.getFullYear();
        const vSamvat = year + 57;
        const sSamvat = year - 78;

        // 3. Time Formatting Helper
        const fmt = (muhurtaObj) => {
            if (!muhurtaObj || !muhurtaObj.start || !muhurtaObj.start.date) return "N/A";
            return new Date(muhurtaObj.start.date).toLocaleTimeString('en-IN', {
                hour: '2-digit', minute: '2-digit', hour12: true
            }) + " - " + new Date(muhurtaObj.end.date).toLocaleTimeString('en-IN', {
                hour: '2-digit', minute: '2-digit', hour12: true
            });
        };

        return {
            hindiDate: {
                en: `${monthEn} ${pakshaData.en}, ${tithiData.en}`,
                hi: `${monthHi} ${pakshaData.hi}, ${tithiData.hi}`
            },
            vikramSamvat: { en: vSamvat.toString(), hi: toHindiDigits(vSamvat) },
            shakaSamvat: { en: sSamvat.toString(), hi: toHindiDigits(sSamvat) },
            shubhMuhurat: [
                { name: { en: "Abhijit Muhurat", hi: "अभिजित मुहूर्त" }, time: fmt(p.abhijitMuhurta) },
                { name: { en: "Brahma Muhurta", hi: "ब्रह्म मुहूर्त" }, time: fmt(p.brahmaMuhurta) }
            ],
            ashubhMuhurat: [
                { name: { en: "Rahu Kalam", hi: "राहु काल" }, time: fmt(p.rahuKalam) },
                { name: { en: "Yamaganda", hi: "यमघण्ट" }, time: fmt(p.yamagandaKalam) }
            ]
        };
    } catch (err) {
        return { error: err.message };
    }
};

const getFreeAstrologyAPIDatas = async (date, lat, lng, timezone = 5.5, parturl) => {
  const d = new Date(date);
  const url = `https://json.freeastrologyapi.com/${parturl}`;
  
  const body = JSON.stringify({
    "year": d.getFullYear(),
    "month": d.getMonth() + 1,
    "date": d.getDate(),
    "hours": 6,
    "minutes": 0,
    "seconds": 0,
    "latitude": lat,
    "longitude": lng,
    "timezone": timezone,
    "config": { "observation_point": "topocentric", "ayanamsha": "lahiri" }
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.FREE_ASTRO_API_KEY
      },
      body: body
    });

    const rawData = await response.json();
    
    // Transform and return the formatted data
    return rawData
    
  } catch (error) {
    console.error("Error fetching data:", error);
  }
};

const formatTimeSet = (dateTimeStr) => {
  if (!dateTimeStr) return "";
  const timePart = dateTimeStr.split(" ")[1]; // Get "14:04:28.500"
  let [hours, minutes] = timePart.split(":");
  hours = parseInt(hours);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12; // Convert 0 to 12
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

// Main transformation function
const formatMuhuratData = (data) => {
  const shubhMuhurat = [];
  const ashubhMuhurat = [];

  // Define which keys belong to which category and their display names
  const mapping = {
    // Auspicious
    abhijit_data: { en: "Abhijit Muhurat", hi: "अभिजीत मुहूर्त", type: "shubh" },
    amrit_kaal_data: { en: "Amrit Kalam",  hi: "अमृत काल", type: "shubh" },
    brahma_muhurat_data: { en: "Brahma Muhurat", hi: "ब्रह्म मुहूर्त", type: "shubh" },
    // Inauspicious
    rahu_kaalam_data: { en: "Rahu Kalam", hi: "राहु काल", type: "ashubh" },
    yama_gandam_data: { en: "Yamaganda", hi: "यमगण्ड", type: "ashubh" },
    gulika_kalam_data: { en: "Gulikai Kalam", hi: "गुलिक काल", type: "ashubh" },
    varjyam_data: { en: "Varjyam", hi: "वर्ज्यम्", type: "ashubh" },
    dur_muhurat_data: { en: "Dur Muhurat", hi: "दुर्मुहूर्त", type: "ashubh" }
  };

  Object.keys(mapping).forEach(key => {
    if (data[key]) {
      const parsed = JSON.parse(data[key]);
      const config = mapping[key];

      // Handle Dur Muhurat specially because it can have multiple slots (1, 2)
      if (key === 'dur_muhurat_data') {
        Object.values(parsed).forEach((slot, index) => {
          ashubhMuhurat.push({
            en: index === 0 ? config.en : `${config.en} 2`,
            hi: index === 0 ? config.hi : `${config.hi} 2`,
            time: `${formatTimeSet(slot.starts_at)} - ${formatTimeSet(slot.ends_at)}`
          });
        });
      } else {
        const entry = {
          en: config.en,
          hi: config.hi,
          time: `${formatTimeSet(parsed.starts_at)} - ${formatTimeSet(parsed.ends_at)}`
        };
        config.type === "shubh" ? shubhMuhurat.push(entry) : ashubhMuhurat.push(entry);
      }
    }
  });

  return {
    shubhMuhurat,
    ashubhMuhurat
  };
};
// Usage:
// getFreeAstrologyAPIDatas(...).then(data => console.log(data));

const getDivinePanchangs = async (req, res) => {
  return res.json({ success: true });
};


module.exports = { getPanchangs, getDivinePanchangs };