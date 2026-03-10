// --- DATA LISTS FOR MAPPING ---
const rashiNames = [
  "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)", 
  "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)", 
  "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)"
];

const masaNames = [
  "Chaitra", "Vaisakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", 
  "Ashvina", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"
];

const varNames = [
  "Ravivar (Sunday)", "Somvar (Monday)", "Mangalvar (Tuesday)", "Budhvar (Wednesday)", 
  "Guruvar (Thursday)", "Shukravar (Friday)", "Shanivar (Saturday)"
];

const tithiNames = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", 
  "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", // Shukla (0-14)
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", 
  "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya" // Krishna (15-29)
];

const nakshatraNames = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashirsha", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

const yogaNames = [
  "Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula",
  "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan",
  "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"
];

const rituNames = [
  "Vasant (Spring)", "Grishma (Summer)", "Varsha (Monsoon)", 
  "Sharad (Autumn)", "Hemant (Pre-winter)", "Shishir (Winter)"
];

const samvatsaraNames = [
  "Prabhava", "Vibhava", "Shukla", "Pramoda", "Prajapati", "Angira", "Shrimukha", "Bhava", "Yuva", "Dhatri",
  "Ishvara", "Bahudhanya", "Pramathi", "Vikrama", "Vrisisha", "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
  "Sarvajit", "Sarvadhari", "Virodhi", "Vikriti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukha",
  "Hemalamba", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrit", "Shobhakrit", "Krodhi", "Vishvavasu", "Parabhava",
  "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrit", "Paridhavi", "Pramadicha", "Ananda", "Rakshasa", "Nala",
  "Pingala", "Kalayukta", "Siddharthi", "Raudra", "Durmati", "Dundubhi", "Rudhirodgari", "Raktaksha", "Krodhana", "Kshaya"
];

const chughadiyaData = {
  names: ['Labha', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Kalsarp', 'Udveg', 'Mrit'],
  hindi: ['लाभ', 'अमृत', 'काल', 'शुभ', 'रोग', 'कालसर्प', 'उद्वेग', 'मृत'],
  auspiciousness: [5, 9, 1, 8, 3, 2, 4, 0],
  duration: 90
};

// --- HELPER FUNCTIONS ---

const getSamvatsaraName = (shakaYear) => samvatsaraNames[(shakaYear + 11) % 60] || "Unknown";

const getRitu = (masaIndex) => rituNames[Math.floor(masaIndex / 2) % 6] || "Unknown";

const getSuryaRashi = (date) => {
  const day = date.getDate();
  const month = date.getMonth();
  if ((month == 3 && day >= 14) || (month == 4 && day < 15)) return rashiNames[0];
  if ((month == 4 && day >= 15) || (month == 5 && day < 15)) return rashiNames[1];
  if ((month == 5 && day >= 15) || (month == 6 && day < 16)) return rashiNames[2];
  if ((month == 6 && day >= 16) || (month == 7 && day < 17)) return rashiNames[3];
  if ((month == 7 && day >= 17) || (month == 8 && day < 17)) return rashiNames[4];
  if ((month == 8 && day >= 17) || (month == 9 && day < 17)) return rashiNames[5];
  if ((month == 9 && day >= 17) || (month == 10 && day < 16)) return rashiNames[6];
  if ((month == 10 && day >= 16) || (month == 11 && day < 16)) return rashiNames[7];
  if ((month == 11 && day >= 16) || (month == 0 && day < 14)) return rashiNames[8];
  if ((month == 0 && day >= 14) || (month == 1 && day < 13)) return rashiNames[9];
  if ((month == 1 && day >= 13) || (month == 2 && day < 14)) return rashiNames[10];
  return rashiNames[11];
};

const getGuruRashi = (date) => {
    const year = date.getFullYear();
    const baseSignIndex = (year - 2023) % 12; 
    return rashiNames[baseSignIndex >= 0 ? baseSignIndex : 12 + baseSignIndex]; 
};

const getChandraRashi = (nakshatraIndex) => {
  if(!nakshatraIndex) return "Unknown";
  // 27 Nakshatras over 12 Rashis
  const rashiIndex = Math.floor((nakshatraIndex - 1) / 2.25);
  return rashiNames[rashiIndex % 12] || rashiNames[0];
};

// --- CALCULATE YAMAGANDAM (Based on Sunrise & Weekday) ---
const calculateYamagandam = (sunrise, sunset, dayOfWeek) => {
  if (!sunrise || !sunset) return { start: null, end: null };
  
  const totalDuration = sunset.getTime() - sunrise.getTime(); // in ms
  const segmentDuration = totalDuration / 8;
  
  // Yamagandam Rule (Offsets for Sun=0 to Sat=6)
  const yamagandamOffsets = [4, 3, 2, 1, 0, 6, 5];
  const offset = yamagandamOffsets[dayOfWeek];
  
  const startTime = new Date(sunrise.getTime() + (offset * segmentDuration));
  const endTime = new Date(startTime.getTime() + segmentDuration);
  
  return { start: startTime.toISOString(), end: endTime.toISOString() };
};

// --- CALCULATE ABHIJIT (Solar Noon +/- 24 mins) ---
const calculateAbhijit = (sunrise, sunset) => {
  if (!sunrise || !sunset) return { start: null, end: null };
  
  const totalDuration = sunset.getTime() - sunrise.getTime();
  const midPoint = sunrise.getTime() + (totalDuration / 2);
  const muhuratDuration = totalDuration / 15;
  
  const startTime = new Date(midPoint - (muhuratDuration / 2));
  const endTime = new Date(midPoint + (muhuratDuration / 2));
  
  return { start: startTime.toISOString(), end: endTime.toISOString() };
};

// Main function to generate details
const getExtendedPanchangDetails = (date, panchangam) => {
  const isAfterNewYear = (date.getMonth() > 3) || (date.getMonth() === 3 && date.getDate() > 14); 
  const gregorianYear = date.getFullYear();
  const shalivahanShak = gregorianYear - 78 - (isAfterNewYear ? 0 : 1);
  const vikramSamvat = gregorianYear + 57 - (isAfterNewYear ? 0 : 1);
  
  // --- 1. RESOLVE TITHI ---
  let tithiName = "Unknown";
  let tithiIndex = 0;
  if (panchangam.tithi) {
    if (typeof panchangam.tithi === 'number') {
        tithiIndex = panchangam.tithi;
    } else if (typeof panchangam.tithi === 'object') {
        tithiIndex = panchangam.tithi.index || panchangam.tithi.id || 0;
    }
    // Map index (1-30) to Name
    if (tithiIndex > 0) tithiName = tithiNames[(tithiIndex - 1) % 30] || "Unknown";
  }

  // --- 2. RESOLVE NAKSHATRA ---
  let nakshatraName = "Unknown";
  let nakshatraIndex = 1;
  if (panchangam.nakshatra) {
    if (typeof panchangam.nakshatra === 'number') {
        nakshatraIndex = panchangam.nakshatra;
    } else if (typeof panchangam.nakshatra === 'object') {
        nakshatraIndex = panchangam.nakshatra.index || panchangam.nakshatra.id || 1;
    }
    // Map index (1-27) to Name
    if (nakshatraIndex > 0) nakshatraName = nakshatraNames[(nakshatraIndex - 1) % 27] || "Unknown";
  }

  // --- 3. RESOLVE YOGA ---
  let yogName = "Unknown";
  if (panchangam.yoga) {
     let yogIndex = 0;
     if (typeof panchangam.yoga === 'number') yogIndex = panchangam.yoga;
     else if (typeof panchangam.yoga === 'object') yogIndex = panchangam.yoga.index || panchangam.yoga.id || 0;
     
     if (yogIndex > 0) yogName = yogaNames[(yogIndex - 1) % 27] || "Unknown";
  }

  // --- 4. RESOLVE KARANA ---
  let karanName = "Bava";
  if (panchangam.karana) {
     if(typeof panchangam.karana === 'string') karanName = panchangam.karana;
     else if(typeof panchangam.karana === 'object' && panchangam.karana.name) karanName = panchangam.karana.name;
  }

  // 5. Month & Paksha
  let monthIndex = 0;
  if (panchangam.masa && typeof panchangam.masa.index !== 'undefined') {
    monthIndex = panchangam.masa.index;
  } else {
    monthIndex = (date.getMonth() + 1) % 12; 
  }
  
  const amavasyantMahina = masaNames[monthIndex % 12] || "Unknown";
  
  // Calculate Paksha based on Tithi Index
  const isKrishna = tithiIndex > 15;
  const paksha = isKrishna ? "Krishna Paksha" : "Shukla Paksha";
  
  const purnimantIndex = isKrishna ? (monthIndex + 1) % 12 : monthIndex;
  const purnimantMahina = masaNames[purnimantIndex] || "Unknown";

  return {
    "Vikram samvat": vikramSamvat,
    "Shalivahan shak": shalivahanShak,
    "Samvatsar name": getSamvatsaraName(shalivahanShak),
    "Ritu": getRitu(monthIndex),
    "Purnimant mahina": purnimantMahina,
    "Amavasyant mahina": amavasyantMahina,
    "Mahina": amavasyantMahina, 
    "Pakcha": paksha,
    "Tithi": tithiName,
    "Var": varNames[date.getDay()],
    "Nakchatra": nakshatraName,
    "Yog": yogName,
    "Karan": karanName,
    "Chandra rashi": getChandraRashi(nakshatraIndex),
    "Sury rashi": getSuryaRashi(date),
    "Guru rashi": getGuruRashi(date)
  };
};

const calculateDayChughadiya = (sunrise, sunset) => {
  if (!sunrise || !sunset) return [];
  const totalMinutes = (sunset - sunrise) / (1000 * 60);
  const chughadiyaDuration = totalMinutes / 8;
  const periods = [];
  for (let i = 0; i < 8; i++) {
    const startTime = new Date(sunrise.getTime() + (i * chughadiyaDuration * 60 * 1000));
    const endTime = new Date(sunrise.getTime() + ((i + 1) * chughadiyaDuration * 60 * 1000));
    periods.push({
      index: i,
      name: chughadiyaData.names[i],
      nameHindi: chughadiyaData.hindi[i],
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      auspiciousness: chughadiyaData.auspiciousness[i],
      type: 'day'
    });
  }
  return periods;
};

const calculateNightChughadiya = (sunset, nextSunrise) => {
  if (!sunset || !nextSunrise) return [];
  const totalMinutes = (nextSunrise - sunset) / (1000 * 60); 
  const chughadiyaDuration = totalMinutes / 8;
  const periods = [];
  for (let i = 0; i < 8; i++) {
    const startTime = new Date(sunset.getTime() + (i * chughadiyaDuration * 60 * 1000));
    const endTime = new Date(sunset.getTime() + ((i + 1) * chughadiyaDuration * 60 * 1000));
    periods.push({
      index: i,
      name: chughadiyaData.names[i],
      nameHindi: chughadiyaData.hindi[i],
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      auspiciousness: chughadiyaData.auspiciousness[i],
      type: 'night'
    });
  }
  return periods;
};

const getCurrentChughadiya = (chughadiyaPeriods, currentTime = new Date()) => {
  for (const period of chughadiyaPeriods) {
    const startTime = new Date(period.startTime);
    const endTime = new Date(period.endTime);
    if (currentTime >= startTime && currentTime < endTime) {
      return { ...period, timeRemaining: endTime - currentTime };
    }
  }
  return null;
};

const getPanchangs = async (req, res) => {
  try {
    const { getPanchangam, Observer } = require('@ishubhamx/panchangam-js');
    
    const dayTimeRanges = [
      { start: "06:00", end: "07:30", prefix: "60-729" },
      { start: "07:30", end: "09:00", prefix: "730-859" },
      { start: "09:00", end: "10:30", prefix: "90-1029" },
      { start: "10:30", end: "12:00", prefix: "1030-1159" },
      { start: "12:00", end: "13:30", prefix: "120-1329" },
      { start: "13:30", end: "15:00", prefix: "1330-1459" },
      { start: "15:00", end: "16:30", prefix: "150-1629" },
      { start: "16:30", end: "18:00", prefix: "1630-1759" },
    ];
    const nightTimeRanges = [
      { start: "18:00", end: "19:30", prefix: "180-1929" },
      { start: "19:30", end: "21:00", prefix: "1930-2059" },
      { start: "21:00", end: "22:30", prefix: "210-2229" },
      { start: "22:30", end: "23:59", prefix: "2230-2359" },
      { start: "00:00", end: "01:30", prefix: "00-129" },
      { start: "01:30", end: "03:00", prefix: "130-259" },
      { start: "03:00", end: "04:30", prefix: "30-429" },
      { start: "04:30", end: "06:00", prefix: "430-559" },
    ];

    const getCellID = () => {
      const date = new Date();
      const hh = (date.getHours() < 10 ? "0" : "") + date.getHours();
      const mm = (date.getMinutes() < 10 ? "0" : "") + date.getMinutes();
      const hhmm = hh + ":" + mm;
      const currentDay = date.getDay();
      let previousDay = currentDay - 1;
      if (previousDay === -1) previousDay = 6;
      const timeRanges = date.getHours() >= 6 && date.getHours() < 18 ? dayTimeRanges : nightTimeRanges;
      for (const range of timeRanges) {
        if (hhmm >= range.start && hhmm < range.end) {
          if (hhmm >= "00:00" && hhmm < "06:00") {
            return { cellID: range.prefix + "-" + previousDay, timeRange: range, isNight: true };
          } else {
            return { cellID: range.prefix + "-" + currentDay, timeRange: range, isNight: false };
          }
        }
      }
      return { cellID: "default", timeRange: null, isNight: false };
    };
    
    let dateString = req.query.date || new Date().toISOString().split('T')[0];
    const timezone = req.query.timezone || 'Asia/Kolkata';
    let date = new Date(dateString);

    
    
    if (isNaN(date.getTime())) {
      return res.status(400).json({ status: 'error', message: 'Invalid date format' });
    }
    
    const cellData = getCellID();
    const now = new Date();
    const observer = new Observer(12.9716, 77.5946, 920);
    const panchangam = getPanchangam(date, observer);
    
    const sunrise = panchangam.sunrise ? new Date(panchangam.sunrise) : null;
    const sunset = panchangam.sunset ? new Date(panchangam.sunset) : null;

    const dayChughadiya = calculateDayChughadiya(sunrise, sunset);
    
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    const nextDayPanchangam = getPanchangam(nextDate, observer);
    const nextSunrise = nextDayPanchangam.sunrise ? new Date(nextDayPanchangam.sunrise) : null;
    
    const nightChughadiya = calculateNightChughadiya(sunset, nextSunrise);
    const allChughadiya = [...dayChughadiya, ...nightChughadiya];
    const currentChughadiya = getCurrentChughadiya(allChughadiya, now);

    const extendedDetails = getExtendedPanchangDetails(date, panchangam);

    // --- CALCULATE YAMAGANDAM & ABHIJIT ---
    const yamagandam = calculateYamagandam(sunrise, sunset, date.getDay());
    const abhijit = calculateAbhijit(sunrise, sunset);

    console.log(dateString);


    return res.status(200).json({
      status: 'success',
      message: 'panchang retrieved successfully',
      data: {
        date: date.toISOString().split('T')[0],
        timezone: timezone,
        ...panchangam,
        
        "Vikram samvat": extendedDetails["Vikram samvat"],
        "Shalivahan shak": extendedDetails["Shalivahan shak"],
        "Samvatsar name": extendedDetails["Samvatsar name"],
        "Ritu": extendedDetails["Ritu"],
        "Purnimant mahina": extendedDetails["Purnimant mahina"],
        "Amavasyant mahina": extendedDetails["Amavasyant mahina"],
        "Mahina": extendedDetails["Mahina"],
        "Pakcha": extendedDetails["Pakcha"],
        "Tithi": extendedDetails["Tithi"],
        "Var": extendedDetails["Var"],
        "Nakchatra": extendedDetails["Nakchatra"],
        "Yog": extendedDetails["Yog"],
        "Karan": extendedDetails["Karan"],
        "Chandra rashi": extendedDetails["Chandra rashi"],
        "Sury rashi": extendedDetails["Sury rashi"],
        "Guru rashi": extendedDetails["Guru rashi"],
        
        // SEND CALCULATED TIMES TO FRONTEND
        yamagandamStart: yamagandam.start,
        yamagandamEnd: yamagandam.end,
        abhijitStart: abhijit.start,
        abhijitEnd: abhijit.end,

        currentTime: now.toISOString(),
        cellID: cellData.cellID,
        timeRange: cellData.timeRange,
        isNightTime: cellData.isNight,
        dayOfWeek: now.getDay(),
        dayName: varNames[now.getDay()],
        chughadiya: {
          dayChughadiya: dayChughadiya,
          nightChughadiya: nightChughadiya,
          currentChughadiya: currentChughadiya
        }
      }
    });
  } catch (error) {
    console.error('Error in panchang:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const getDivinePanchangs = async (req, res) => {
  return res.json({ success: true });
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

module.exports = {
  getPanchangs,
  getDivinePanchangs
};