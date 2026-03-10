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

const callAI = async (messages, temperature = 0.7) => {
  try {
    const apiKey = process.env.AI_KEY;

    if (!apiKey) {
      throw new Error('AI_KEY not configured in environment');
    }

    const response = await fetch('https://api.a4f.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'x-a4f-cache': 'read',
        'x-a4f-metadata-user-id': 'kundali_service'
      },
      body: JSON.stringify({
        model: 'provider-5/gpt-4.1-nano',
        messages: messages,
        temperature: temperature
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.error('❌ AI connection error:', error.message);
    throw error;
  }
};

const PANCHANG_SYSTEM_PROMPT = `
  You are a professional Vedic Astrology API. 
  Task: Generate daily Panchang, Festivals, and Vrat data in VALID JSON format.

  Strict Language Rules:
  - If the user asks in Hindi, all string values must be in Hindi.
  - If the user asks in English, all string values must be in English.
  - IMPORTANT: All JSON keys (e.g., "sunrise", "tithi", "name") must ALWAYS remain in English.

  Output Requirement:
  - Return ONLY the raw JSON object. 
  - Do NOT include markdown code blocks (\`\`\`json ... \`\`\`).
  - Do NOT include any introductory text or explanations.
  - Follow this exact structure:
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
          "day": [{"time": "", "name": "", "quality": ""}],
          "night": [{"time": "", "name": "", "quality": ""}]
        }
      }
    },
    "festivals": [{ "id": 1, "name": "", "date": "", "day": "" }],
    "upcomingVrats": [{ "id": 1, "name": "", "date": "", "day": "" }]
  }`;

module.exports = {
  connectDB,
  callAI,
  PANCHANG_SYSTEM_PROMPT
};

