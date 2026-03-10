require("dotenv").config();
const Festival = require("../models/festivalModel");

// Cache to store external data in memory to reduce API calls
// Key: "2025", Value: Map<"2025-01-01", [Festivals]>
const globalYearCache = new Map();

/**
 * Helper: Strictly Parse "January 1, 2025" to "2025-01-01"
 * avoiding any Timezone shifts.
 */
const parseDateToISO = (dateString, year) => {
  try {
    // Expected format: "January 1, 2025, Monday" or similar
    const parts = dateString.split(/[ ,]+/); // Split by space or comma
    const monthName = parts[0];
    const day = parts[1].padStart(2, '0');
    
    const months = {
      "January": "01", "February": "02", "March": "03", "April": "04",
      "May": "05", "June": "06", "July": "07", "August": "08",
      "September": "09", "October": "10", "November": "11", "December": "12"
    };

    const month = months[monthName];
    if (!month) return null;

    return `${year}-${month}-${day}`;
  } catch (e) {
    return null;
  }
};

/**
 * Fetches verified Indian festivals from open-source APIs.
 * Uses Nager.Date (Public Holidays) + Calendar-Bharat (Cultural Festivals).
 */
const fetchExternalDataForYear = async (year) => {
  if (globalYearCache.has(year.toString())) {
    return globalYearCache.get(year.toString());
  }

  const festivalMap = new Map(); // Key: "YYYY-MM-DD", Value: Array of Objects

  try {
    console.log(`[FestivalController] Fetching external APIs for Year: ${year}`);

    // --- SOURCE 1: Nager.Date (Public Holidays) ---
    try {
      const nagerResponse = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/IN`);
      if (nagerResponse.ok) {
        const holidays = await nagerResponse.json();
        holidays.forEach(h => {
          const isoDate = h.date; // Already YYYY-MM-DD
          
          if (!festivalMap.has(isoDate)) festivalMap.set(isoDate, []);
          
          festivalMap.get(isoDate).push({
            title: h.name,
            description: `Public Holiday. ${h.localName || ''}`,
            type: "Public Holiday",
            lunar_info: {},
            date: isoDate,
            regions: h.global ? ["Pan-India"] : (h.counties || ["Selected States"]),
            image: "🇮🇳",
            confidence: 1.0,
            sources: ["Nager.Date"]
          });
        });
      }
    } catch (e) {
      console.warn("Nager API failed:", e.message);
    }

    // --- SOURCE 2: Calendar-Bharat (Detailed Cultural Festivals) ---
    try {
      const bharatResponse = await fetch(`https://jayantur13.github.io/calendar-bharat/calendar/${year}.json`);
      if (bharatResponse.ok) {
        const fullCalendar = await bharatResponse.json();
        const yearData = fullCalendar[year.toString()];

        if (yearData) {
          // yearData is { "January 2025": { "January 1, 2025, Monday": {...} } }
          Object.values(yearData).forEach(monthData => {
            Object.keys(monthData).forEach(dateKey => {
              const dayData = monthData[dateKey];
              const isoDate = parseDateToISO(dateKey, year); // Use strict parsing

              if (isoDate) {
                if (!festivalMap.has(isoDate)) festivalMap.set(isoDate, []);

                // Avoid duplicates if Nager already added it
                const existing = festivalMap.get(isoDate);
                const isDuplicate = existing.some(f => 
                  f.title.toLowerCase().includes(dayData.event.toLowerCase())
                );

                if (!isDuplicate) {
                  existing.push({
                    title: dayData.event,
                    description: dayData.extras || "Indian Festival",
                    type: "Festival",
                    lunar_info: {},
                    date: isoDate,
                    regions: ["Pan-India"],
                    image: "🪔",
                    confidence: 1.0,
                    sources: ["Calendar-Bharat"]
                  });
                }
              }
            });
          });
        }
      }
    } catch (e) {
      console.warn("Calendar-Bharat API failed:", e.message);
    }

    globalYearCache.set(year.toString(), festivalMap);
    return festivalMap;

  } catch (error) {
    console.error("Critical error in fetchExternalDataForYear:", error);
    return new Map();
  }
};

// --- API CONTROLLERS ---
const getFestivalsByDateRange = async (req, res) => {
  try {
    const { startDate, endDate, language } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ status: 'error', message: 'Start/End date required' });
    }

    console.log("hello", startDate);
    

    // Force strict boundaries
    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const lang = language || 'en';
    const yearToFetch = start.getFullYear();

    // 1. Get External Data First (Ensure we have the "source of truth")
    const externalMap = await fetchExternalDataForYear(yearToFetch);

    const finalResults = [];
    const currentDate = new Date(start);

    // 2. Iterate through requested range
    while (currentDate <= end) {
      // Use local date string components to build YYYY-MM-DD strictly
      // This avoids the "previous day" bug caused by UTC conversion
      const d = currentDate;
      const isoDate = [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0')
      ].join('-');

      // Check DB
      let festivalDoc = await Festival.findOne({
        date: { 
          $gte: new Date(isoDate + "T00:00:00.000Z"), 
          $lt: new Date(isoDate + "T23:59:59.999Z") 
        },
        language: lang
      });

      // If missing in DB, sync from External Map
      if (!festivalDoc) {
        const externalFestivals = externalMap.get(isoDate) || [];
        
        // We create a record even if empty, to cache the "no festival" state
        festivalDoc = new Festival({
          date: new Date(isoDate), // Store as Date object
          language: lang,
          festivals: externalFestivals,
          isActive: true
        });
        await festivalDoc.save();
      }

      finalResults.push(festivalDoc);
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return res.status(200).json({
      status: 'success',
      message: 'Festival data retrieved',
      data: finalResults.map(f => f.toObject())
    });

  } catch (error) {
    console.error('Error in getFestivalsByDateRange:', error);
    return res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
};

const getFestivalsByDate = async (req, res) => {
    console.log("hello3");

  try {
    const { date, language } = req.query;
    if (!date) return res.status(400).json({ message: 'Date required' });

    const selectedDate = new Date(date);
    const lang = language || 'en';
    console.log("hello1", lang);
    
    // Construct ISO Key strictly
    const isoDate = [
      selectedDate.getFullYear(),
      String(selectedDate.getMonth() + 1).padStart(2, '0'),
      String(selectedDate.getDate()).padStart(2, '0')
    ].join('-');

    let festival = await Festival.findOne({
      date: { 
        $gte: new Date(isoDate + "T00:00:00.000Z"), 
        $lt: new Date(isoDate + "T23:59:59.999Z") 
      },
      language: lang
    });

    if (!festival) {
      const year = selectedDate.getFullYear();
      const externalMap = await fetchExternalDataForYear(year);
      const festivalsForDay = externalMap.get(isoDate) || [];

      festival = new Festival({
        date: new Date(isoDate),
        language: lang,
        festivals: festivalsForDay,
        isActive: true
      });
      await festival.save();
    }

    return res.status(200).json({ status: 'success', data: festival.toObject() });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Internal error' });
  }
};

const getFestivalsByMonth = async (req, res) => {
  try {
    const { date, language } = req.query;
    if (!date) return res.status(400).json({ message: 'Date required (YYYY-MM-DD)' });

    const selectedDate = new Date(date);
    // Validate date
    if (isNaN(selectedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid Date format' });
    }

    const lang = language || 'en';
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth(); // 0-indexed (0 = Jan)

    // 1. Calculate Start and End of the Month
    // Start: 1st day of the month at 00:00:00
    const startOfMonth = new Date(Date.UTC(year, month, 1, 0, 0, 0));
    // End: Last day of the month at 23:59:59.999
    const endOfMonth = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));

    // 2. Find all records within this range
    let festivals = await Festival.find({
      date: { 
        $gte: startOfMonth, 
        $lte: endOfMonth 
      },
      language: lang
    }).sort({ date: 1 }); // Sort by date ascending

    // 3. If no data found for this month, fetch from external source
    if (!festivals || festivals.length === 0) {
      console.log(`Data missing for ${year}-${month + 1}. Fetching external...`);
      
      const externalMap = await fetchExternalDataForYear(year);
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const newFestivalsToSave = [];

      // Iterate through every day of the requested month
      for (let day = 1; day <= daysInMonth; day++) {
        // Construct Date object for this specific day (UTC)
        const currentDayDate = new Date(Date.UTC(year, month, day));
        
        // Construct ISO String (YYYY-MM-DD) to match the externalMap keys
        const dayIso = currentDayDate.toISOString().split('T')[0];

        const festivalsForDay = externalMap.get(dayIso) || [];

        // Prepare object for DB
        newFestivalsToSave.push({
          date: currentDayDate,
          language: lang,
          festivals: festivalsForDay,
          isActive: true
        });
      }

      // Bulk insert all days of the month to DB
      if (newFestivalsToSave.length > 0) {
        await Festival.insertMany(newFestivalsToSave);
        festivals = newFestivalsToSave;
      }
    }

    // 4. Return array of festivals
    return res.status(200).json({ 
      status: 'success', 
      count: festivals.length,
      data: festivals 
    });

  } catch (error) {
    console.error("Error in getFestivalsByMonth:", error);
    return res.status(500).json({ status: 'error', message: 'Internal error' });
  }
};

// --- CRUD (Standard) ---
const createFestival = async (req, res) => {
  try {
    const { date, language, festivals } = req.body;
    const selectedDate = new Date(date);
    const lang = language || 'en';
    const festival = new Festival({ date: selectedDate, language: lang, festivals: festivals || [], isActive: true });
    await festival.save();
    return res.status(201).json({ status: 'success', data: festival });
  } catch (e) { return res.status(500).json({ error: e.message }); }
};

const updateFestival = async (req, res) => {
  try {
    const { festivals } = req.body;
    const festival = await Festival.findByIdAndUpdate(req.params.id, { festivals }, { new: true });
    return res.status(200).json({ status: 'success', data: festival });
  } catch (e) { return res.status(500).json({ error: e.message }); }
};

const deleteFestival = async (req, res) => {
  try {
    await Festival.findByIdAndDelete(req.params.id);
    return res.status(200).json({ status: 'success' });
  } catch (e) { return res.status(500).json({ error: e.message }); }
};

module.exports = {
  getFestivalsByDate,
  getFestivalsByDateRange,
  createFestival,
  updateFestival,
  deleteFestival
};