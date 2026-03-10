const axios = require('axios');

/**
 * Kundali Service - Integrates with Kundli.click API for accurate astrology calculations
 * Documentation: https://kundli.click/astrology-api
 */

class KundaliService {
  constructor() {
    this.apiKey = process.env.KUNDLI_API_KEY;
    this.baseUrl = process.env.KUNDLI_API_BASE_URL || 'https://kundli.click/api/v1';
    this.isEnabled = process.env.KUNDLI_API_ENABLED === 'true';
    
    if (!this.apiKey && this.isEnabled) {
      console.warn('⚠️ KUNDLI_API_KEY not set in environment variables');
    }
  }

  /**
   * Generate accurate Kundali from birth details
   * @param {Object} birthDetails - { day, month, year, hour, minute, latitude, longitude }
   * @returns {Promise<Object>} - Full Kundali data
   */
  async generateKundali(birthDetails) {
    try {
      if (!this.isEnabled) {
        console.warn('⚠️ Kundali API is disabled. Using fallback calculations.');
        return this.fallbackCalculation(birthDetails);
      }

      console.log('📡 Calling Kundli.click API with:', birthDetails);

      const response = await axios.post(`${this.baseUrl}/kundli`, {
        day: birthDetails.day,
        month: birthDetails.month,
        year: birthDetails.year,
        hour: birthDetails.hour || 0,
        minute: birthDetails.minute || 0,
        second: birthDetails.second || 0,
        latitude: birthDetails.latitude || 28.7041,
        longitude: birthDetails.longitude || 77.1025,
        timezone: birthDetails.timezone || 5.5,
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      if (response.status === 200 && response.data) {
        console.log('✅ Kundali generated successfully');
        return this.parseKundaliResponse(response.data);
      }

      throw new Error('Invalid response from Kundli API');
    } catch (error) {
      console.error('❌ Error calling Kundli API:', error.message);
      
      if (error.response?.status === 401) {
        console.error('Invalid API key');
        throw new Error('Authentication failed with Kundli API');
      }
      
      // Fallback to calculation-based approach
      console.log('⚠️ Falling back to calculation-based kundali');
      return this.fallbackCalculation(birthDetails);
    }
  }

  /**
   * Parse Kundli API response into standard format
   */
  parseKundaliResponse(apiData) {
    try {
      // Extract birth chart data
      const birthChart = {
        ascendant: {
          sign: apiData.lagna?.sign || 'Unknown',
          signHindi: apiData.lagna?.sign_hindi || 'अज्ञात',
          degree: apiData.lagna?.degree || 0,
          nakshatra: apiData.lagna?.nakshatra || 'Unknown',
          lord: apiData.lagna?.lord || 'Unknown',
        },
        houses: this.parsePlanets(apiData.houses || []),
        planets: this.parsePlanets(apiData.planets || []),
      };

      // Determine zodiac indices from API data
      const lagnaSignIndex = this.getZodiacIndex(apiData.lagna?.sign) || 0;
      const moonSignIndex = this.getZodiacIndex(apiData.moon_sign?.sign) || 0;
      const nakshatraIndex = this.getNakshatraIndex(apiData.lagna?.nakshatra) || 0;

      // Get detailed information for Lagna, Rashi, Nakshatra, Varna
      const lagnaDetails = this.getZodiacDetails(lagnaSignIndex);
      const rashiDetails = this.getZodiacDetails(moonSignIndex);
      const nakshatraDetails = this.getNakshatraDetails(nakshatraIndex);
      const varnaDetails = this.getVarnaDetails(lagnaSignIndex);

      // Extract predictions
      const kundaliInfo = {
        // Lagna Details (Ascendant)
        lagna: {
          name: apiData.lagna?.sign || lagnaDetails.name,
          nameHindi: apiData.lagna?.sign_hindi || lagnaDetails.nameHindi,
          rulingPlanet: apiData.lagna?.lord || lagnaDetails.rulingPlanet,
          element: lagnaDetails.element,
          traits: lagnaDetails.traits,
        },
        // Rashi Details (Moon Sign)
        rashi: {
          name: apiData.moon_sign?.sign || rashiDetails.name,
          nameHindi: apiData.moon_sign?.sign_hindi || rashiDetails.nameHindi,
          rulingPlanet: apiData.moon_sign?.lord || rashiDetails.rulingPlanet,
          element: rashiDetails.element,
          traits: rashiDetails.traits,
        },
        // Nakshatra Details
        nakshatra: {
          name: apiData.lagna?.nakshatra || nakshatraDetails.name,
          nameHindi: nakshatraDetails.nameHindi,
          rulingPlanet: nakshatraDetails.rulingPlanet,
          element: nakshatraDetails.element,
          traits: nakshatraDetails.traits,
        },
        // Varna Details
        varna: {
          name: varnaDetails.name,
          nameHindi: varnaDetails.nameHindi,
          type: varnaDetails.type,
          element: varnaDetails.element,
          characteristics: varnaDetails.characteristics,
        },

        yogas: this.parseYogas(apiData.yogas || []),
        doshas: this.parseDoshas(apiData.doshas || []),
        luckNumbers: apiData.lucky_numbers || [1, 3, 7],
        luckDays: apiData.lucky_days || ['Thursday', 'Friday'],
        luckyColors: apiData.lucky_colors || ['Yellow', 'White'],
        luckyStone: apiData.lucky_stone || 'Yellow Sapphire',
        luckyMetals: apiData.lucky_metals || ['Gold', 'Copper'],
        
        careerPrediction: {
          suitableProfessions: apiData.career?.suitable_professions || [],
          businessSuitability: apiData.career?.business_suitability || 'Moderate',
          incomeLevel: apiData.career?.income_level || 'Moderate',
        },
        
        healthPrediction: {
          physicalStrength: apiData.health?.physical_strength || 'Good',
          mentalStrength: apiData.health?.mental_strength || 'Strong',
          vulnerabilities: apiData.health?.vulnerabilities || [],
          recommendations: apiData.health?.recommendations || [],
        },
        
        relationshipPrediction: {
          temperament: apiData.relationship?.temperament || 'Balanced',
          compatibilityType: apiData.relationship?.compatibility_type || 'Compatible',
          marriageAge: apiData.relationship?.marriage_age || '25-30 years',
          spousalTraits: apiData.relationship?.spousal_traits || 'Supportive',
        },
        
        financialProspects: {
          incomeSource: apiData.financial?.income_source || 'Diversified',
          investment: apiData.financial?.investment || 'Moderate',
          richness: apiData.financial?.richness || 'Moderate',
        },
      };

      // Extract dashas
      const dashas = this.parseDashas(apiData.dashas || []);

      // Extract current transits
      const currentTransits = {
        date: new Date(),
        planets: this.parsePlanets(apiData.current_transits?.planets || []),
      };

      // Extract compatibility if available
      const compatibility = apiData.compatibility ? {
        ashtakoot_points: apiData.compatibility.ashtakoot_points || 0,
        manglik_status: apiData.compatibility.manglik_status || 'Unknown',
        guna_milap: apiData.compatibility.guna_milap || 0,
        overall_score: apiData.compatibility.overall_score || 0,
      } : null;

      return {
        birthChart,
        kundaliInfo,
        dashas,
        currentTransits,
        compatibility,
        calculatedAt: new Date(),
        source: 'kundli.click',
        accuracy: 'high',
      };
    } catch (error) {
      console.error('Error parsing Kundli response:', error);
      throw error;
    }
  }

  /**
   * Parse planet/house data
   */
  parsePlanets(planets) {
    if (!Array.isArray(planets)) return [];

    return planets.map(planet => ({
      name: planet.name || planet.planet_name || 'Unknown',
      nameHindi: planet.name_hindi || planet.planet_name_hindi || 'अज्ञात',
      sign: planet.sign || 'Unknown',
      signHindi: planet.sign_hindi || 'अज्ञात',
      degree: planet.degree || 0,
      minute: planet.minute || 0,
      second: planet.second || 0,
      house: planet.house || 0,
      nakshatra: planet.nakshatra || 'Unknown',
      pada: planet.pada || 0,
      retrograde: planet.retrograde || false,
      combusted: planet.combusted || false,
      lord: planet.lord || null,
    }));
  }

  /**
   * Parse yoga data
   */
  parseYogas(yogas) {
    if (!Array.isArray(yogas)) return [];

    return yogas.map(yoga => ({
      name: yoga.name || 'Unknown',
      nameHindi: yoga.name_hindi || 'अज्ञात',
      description: yoga.description || '',
      descriptionHindi: yoga.description_hindi || '',
      severity: yoga.severity || 'Normal',
      benefits: yoga.benefits || [],
      remedies: yoga.remedies || [],
    }));
  }

  /**
   * Parse dosha data with remedies
   */
  parseDoshas(doshas) {
    if (!Array.isArray(doshas)) return [];

    return doshas.map(dosha => ({
      name: dosha.name || 'Unknown',
      nameHindi: dosha.name_hindi || 'अज्ञात',
      severity: dosha.severity || 'Unknown',
      description: dosha.description || '',
      remedy: dosha.remedy || '',
      remedyHindi: dosha.remedy_hindi || '',
      yantra: dosha.yantra || '',
      mantra: dosha.mantra || '',
      rudraksha: dosha.rudraksha || '',
      impact: dosha.impact || '',
    }));
  }

  /**
   * Parse dasha data
   */
  parseDashas(dashas) {
    if (!Array.isArray(dashas)) return [];

    return dashas.map(dasha => ({
      name: dasha.name || 'Unknown',
      nameHindi: dasha.name_hindi || 'अज्ञात',
      lord: dasha.lord || 'Unknown',
      startDate: new Date(dasha.start_date || Date.now()),
      endDate: new Date(dasha.end_date || Date.now()),
      years: dasha.years || 0,
      description: dasha.description || '',
      benefits: dasha.benefits || [],
      challenges: dasha.challenges || [],
    }));
  }

  /**
   * Get zodiac sign index from name
   */
  getZodiacIndex(signName) {
    const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    return signs.findIndex(s => s.toLowerCase() === (signName || '').toLowerCase());
  }

  /**
   * Get nakshatra index from name
   */
  getNakshatraIndex(nakshatraName) {
    const nakshatras = ['Ashwini', 'Bharani', 'Kritika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
    return nakshatras.findIndex(n => n.toLowerCase() === (nakshatraName || '').toLowerCase());
  }

  /**
   * Get zodiac sign details with elements, ruling planets, and traits
   */
  getZodiacDetails(signIndex) {
    const details = [
      { name: 'Aries', nameHindi: 'मेष', element: 'Fire', rulingPlanet: 'Mars', traits: 'Courageous, Determined, Confident' },
      { name: 'Taurus', nameHindi: 'वृष', element: 'Earth', rulingPlanet: 'Venus', traits: 'Reliable, Practical, Ambitious' },
      { name: 'Gemini', nameHindi: 'मिथुन', element: 'Air', rulingPlanet: 'Mercury', traits: 'Adaptable, Outgoing, Intelligent' },
      { name: 'Cancer', nameHindi: 'कर्क', element: 'Water', rulingPlanet: 'Moon', traits: 'Intuitive, Emotional, Protective' },
      { name: 'Leo', nameHindi: 'सिंह', element: 'Fire', rulingPlanet: 'Sun', traits: 'Creative, Generous, Leader' },
      { name: 'Virgo', nameHindi: 'कन्या', element: 'Earth', rulingPlanet: 'Mercury', traits: 'Analytical, Practical, Diligent' },
      { name: 'Libra', nameHindi: 'तुला', element: 'Air', rulingPlanet: 'Venus', traits: 'Balanced, Diplomatic, Social' },
      { name: 'Scorpio', nameHindi: 'वृश्चिक', element: 'Water', rulingPlanet: 'Mars', traits: 'Passionate, Determined, Secretive' },
      { name: 'Sagittarius', nameHindi: 'धनु', element: 'Fire', rulingPlanet: 'Jupiter', traits: 'Optimistic, Freedom-loving, Adventurous' },
      { name: 'Capricorn', nameHindi: 'मकर', element: 'Earth', rulingPlanet: 'Saturn', traits: 'Disciplined, Ambitious, Responsible' },
      { name: 'Aquarius', nameHindi: 'कुंभ', element: 'Air', rulingPlanet: 'Saturn', traits: 'Independent, Intellectual, Humanitarian' },
      { name: 'Pisces', nameHindi: 'मीन', element: 'Water', rulingPlanet: 'Jupiter', traits: 'Compassionate, Creative, Intuitive' },
    ];
    return details[signIndex % 12];
  }

  /**
   * Get Nakshatra details
   */
  getNakshatraDetails(nakshatraIndex) {
    const nakshatras = [
      { name: 'Ashwini', nameHindi: 'अश्विनी', rulingPlanet: 'Ketu', element: 'Fire', traits: 'Quick, Active, Adventurous' },
      { name: 'Bharani', nameHindi: 'भरणी', rulingPlanet: 'Venus', element: 'Earth', traits: 'Practical, Cautious, Responsible' },
      { name: 'Kritika', nameHindi: 'कृत्तिका', rulingPlanet: 'Sun', element: 'Fire', traits: 'Brilliant, Ambitious, Creative' },
      { name: 'Rohini', nameHindi: 'रोहिणी', rulingPlanet: 'Moon', element: 'Earth', traits: 'Attractive, Artistic, Emotional' },
      { name: 'Mrigashira', nameHindi: 'मृगशिरा', rulingPlanet: 'Mars', element: 'Air', traits: 'Curious, Communicative, Restless' },
      { name: 'Ardra', nameHindi: 'आर्द्रा', rulingPlanet: 'Rahu', element: 'Air', traits: 'Intelligent, Independent, Eccentric' },
      { name: 'Punarvasu', nameHindi: 'पुनर्वसु', rulingPlanet: 'Jupiter', element: 'Water', traits: 'Optimistic, Generous, Spiritual' },
      { name: 'Pushya', nameHindi: 'पुष्य', rulingPlanet: 'Saturn', element: 'Water', traits: 'Serious, Disciplined, Fortunate' },
      { name: 'Ashlesha', nameHindi: 'अश्लेषा', rulingPlanet: 'Mercury', element: 'Water', traits: 'Secretive, Analytical, Mysterious' },
      { name: 'Magha', nameHindi: 'मघा', rulingPlanet: 'Ketu', element: 'Fire', traits: 'Authoritative, Proud, Dignified' },
      { name: 'Purva Phalguni', nameHindi: 'पूर्व फाल्गुनी', rulingPlanet: 'Venus', element: 'Fire', traits: 'Creative, Luxurious, Artistic' },
      { name: 'Uttara Phalguni', nameHindi: 'उत्तर फाल्गुनी', rulingPlanet: 'Sun', element: 'Earth', traits: 'Reliable, Practical, Organized' },
      { name: 'Hasta', nameHindi: 'हस्त', rulingPlanet: 'Mercury', element: 'Earth', traits: 'Skillful, Practical, Intelligent' },
      { name: 'Chitra', nameHindi: 'चित्रा', rulingPlanet: 'Mars', element: 'Fire', traits: 'Creative, Ambitious, Competitive' },
      { name: 'Swati', nameHindi: 'स्वाति', rulingPlanet: 'Rahu', element: 'Air', traits: 'Independent, Intellectual, Free-spirited' },
      { name: 'Vishakha', nameHindi: 'विशाखा', rulingPlanet: 'Jupiter', element: 'Fire', traits: 'Determined, Ambitious, Questioning' },
      { name: 'Anuradha', nameHindi: 'अनुराधा', rulingPlanet: 'Saturn', element: 'Water', traits: 'Faithful, Disciplined, Devoted' },
      { name: 'Jyeshtha', nameHindi: 'ज्येष्ठा', rulingPlanet: 'Mercury', element: 'Water', traits: 'Serious, Protective, Moral' },
      { name: 'Mula', nameHindi: 'मूल', rulingPlanet: 'Ketu', element: 'Air', traits: 'Spiritual, Philosophical, Intense' },
      { name: 'Purva Ashadha', nameHindi: 'पूर्व आषाढ़ा', rulingPlanet: 'Venus', element: 'Fire', traits: 'Invincible, Generous, Lucky' },
      { name: 'Uttara Ashadha', nameHindi: 'उत्तर आषाढ़ा', rulingPlanet: 'Sun', element: 'Earth', traits: 'Steadfast, Honorable, Determined' },
      { name: 'Shravana', nameHindi: 'श्रवण', rulingPlanet: 'Moon', element: 'Air', traits: 'Learned, Humble, Responsible' },
      { name: 'Dhanishta', nameHindi: 'धनिष्ठा', rulingPlanet: 'Mars', element: 'Air', traits: 'Ambitious, Wealthy, Musical' },
      { name: 'Shatabhisha', nameHindi: 'शतभिषा', rulingPlanet: 'Rahu', element: 'Air', traits: 'Mysterious, Scientific, Unconventional' },
      { name: 'Purva Bhadrapada', nameHindi: 'पूर्व भाद्रपद', rulingPlanet: 'Jupiter', element: 'Water', traits: 'Fierce, Spiritual, Clever' },
      { name: 'Uttara Bhadrapada', nameHindi: 'उत्तर भाद्रपद', rulingPlanet: 'Saturn', element: 'Water', traits: 'Calm, Spiritual, Charitable' },
      { name: 'Revati', nameHindi: 'रेवती', rulingPlanet: 'Mercury', element: 'Water', traits: 'Compassionate, Fortunate, Shy' },
    ];
    return nakshatras[nakshatraIndex % 27];
  }

  /**
   * Get Varna details based on zodiac sign
   */
  getVarnaDetails(signIndex) {
    const varnas = [
      { name: 'Brahmin', nameHindi: 'ब्राह्मण', type: 'Knowledge Seeker', element: 'Fire', characteristics: 'Intellectual, Spiritual, Knowledgeable' },
      { name: 'Kshatriya', nameHindi: 'क्षत्रिय', type: 'Warrior', element: 'Air', characteristics: 'Courageous, Leader, Protective' },
      { name: 'Vaishya', nameHindi: 'वैश्य', type: 'Merchant', element: 'Water', characteristics: 'Practical, Business-minded, Responsible' },
      { name: 'Shudra', nameHindi: 'शूद्र', type: 'Service', element: 'Earth', characteristics: 'Humble, Hardworking, Supportive' },
      { name: 'Brahmin', nameHindi: 'ब्राह्मण', type: 'Knowledge Seeker', element: 'Fire', characteristics: 'Intellectual, Spiritual, Knowledgeable' },
      { name: 'Kshatriya', nameHindi: 'क्षत्रिय', type: 'Warrior', element: 'Air', characteristics: 'Courageous, Leader, Protective' },
      { name: 'Vaishya', nameHindi: 'वैश्य', type: 'Merchant', element: 'Water', characteristics: 'Practical, Business-minded, Responsible' },
      { name: 'Shudra', nameHindi: 'शूद्र', type: 'Service', element: 'Earth', characteristics: 'Humble, Hardworking, Supportive' },
      { name: 'Brahmin', nameHindi: 'ब्राह्मण', type: 'Knowledge Seeker', element: 'Fire', characteristics: 'Intellectual, Spiritual, Knowledgeable' },
      { name: 'Kshatriya', nameHindi: 'क्षत्रिय', type: 'Warrior', element: 'Air', characteristics: 'Courageous, Leader, Protective' },
      { name: 'Vaishya', nameHindi: 'वैश्य', type: 'Merchant', element: 'Water', characteristics: 'Practical, Business-minded, Responsible' },
      { name: 'Shudra', nameHindi: 'शूद्र', type: 'Service', element: 'Earth', characteristics: 'Humble, Hardworking, Supportive' },
    ];
    return varnas[signIndex % 12];
  }

  /**
   * Fallback calculation when API is unavailable
   * Uses simplified algorithm based on birth date/time
   */
  fallbackCalculation(birthDetails) {
    console.log('📊 Using fallback calculation for Kundali');

    const { day, month, year, hour = 0, minute = 0 } = birthDetails;
    const birthDate = new Date(year, month - 1, day, hour, minute);
    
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

    const dayOfYear = Math.floor((birthDate - new Date(year, 0, 0)) / 86400000);
    const timeOfDay = hour + minute / 60;
    
    const sunSignPos = ((dayOfYear + 79) / 30.44) % 12;
    const moonSignPos = ((dayOfYear * 12.37 + timeOfDay) % 12);
    const ascendantPos = ((timeOfDay * 15) % 360) / 30;

    const ascendantSignIndex = Math.floor(ascendantPos) % 12;
    const moonSignIndex = Math.floor(moonSignPos) % 12;
    const nakshatraIndex = Math.floor((ascendantPos * 9) % 27);

    const birthChart = {
      ascendant: {
        sign: zodiacSigns[ascendantSignIndex],
        signHindi: zodiacSignsHindi[ascendantSignIndex],
        degree: (ascendantPos % 1) * 60,
        nakshatra: 'Ashwini',
      },
      houses: Array.from({ length: 12 }, (_, i) => ({
        number: i + 1,
        sign: zodiacSigns[(Math.floor(ascendantPos) + i) % 12],
        signHindi: zodiacSignsHindi[(Math.floor(ascendantPos) + i) % 12],
        degree: 0,
        planets: [],
      })),
      planets: planets.map((planet, index) => {
        let housePos;
        if (index === 0) housePos = 1; // Sun in house 1
        else if (index === 1) housePos = 2; // Moon in house 2
        else if (index === 2) housePos = 8; // Mercury in house 8
        else if (index === 3) housePos = 9; // Venus in house 9
        else if (index === 4) housePos = 5; // Mars in house 5
        else if (index === 5) housePos = 4; // Jupiter in house 4
        else if (index === 6) housePos = 7; // Saturn in house 7
        else if (index === 7) housePos = 2; // Rahu in house 2
        else housePos = 12; // Ketu in house 12
        
        return {
          name: planet,
          nameHindi: planetsHindi[index],
          sign: zodiacSigns[Math.floor((sunSignPos + index * 1.5) % 12)],
          signHindi: zodiacSignsHindi[Math.floor((sunSignPos + index * 1.5) % 12)],
          degree: Math.floor(((sunSignPos + index * 1.5) % 1) * 60),
          minute: 0,
          second: 0,
          house: housePos,
          retrograde: false,
        };
      }),
    };

    // Get sign details for Lagna and Rashi
    const lagnaDetails = this.getZodiacDetails(ascendantSignIndex);
    const rashiDetails = this.getZodiacDetails(moonSignIndex);
    const nakshatraDetails = this.getNakshatraDetails(nakshatraIndex);
    const varnaDetails = this.getVarnaDetails(ascendantSignIndex);

    const kundaliInfo = {
      // Lagna Details (Ascendant)
      lagna: {
        name: lagnaDetails.name,
        nameHindi: lagnaDetails.nameHindi,
        rulingPlanet: lagnaDetails.rulingPlanet,
        element: lagnaDetails.element,
        traits: lagnaDetails.traits,
      },
      // Rashi Details (Moon Sign)
      rashi: {
        name: rashiDetails.name,
        nameHindi: rashiDetails.nameHindi,
        rulingPlanet: rashiDetails.rulingPlanet,
        element: rashiDetails.element,
        traits: rashiDetails.traits,
      },
      // Nakshatra Details
      nakshatra: {
        name: nakshatraDetails.name,
        nameHindi: nakshatraDetails.nameHindi,
        rulingPlanet: nakshatraDetails.rulingPlanet,
        element: nakshatraDetails.element,
        traits: nakshatraDetails.traits,
      },
      // Varna Details
      varna: {
        name: varnaDetails.name,
        nameHindi: varnaDetails.nameHindi,
        type: varnaDetails.type,
        element: varnaDetails.element,
        characteristics: varnaDetails.characteristics,
      },
      // Additional predictions
      yogas: [{
        name: 'Birth Chart Generated',
        nameHindi: 'जन्म पत्रिका तैयार',
        description: 'Chart calculated from fallback algorithm',
        descriptionHindi: 'फॉलबैक एल्गोरिदम से गणना की गई',
      }],
      doshas: [{
        name: 'No Major Dosha',
        nameHindi: 'कोई प्रमुख दोष नहीं',
        severity: 'None',
        remedy: 'Regular prayers and meditation',
        remedyHindi: 'नियमित प्रार्थना और ध्यान',
      }],
      luckNumbers: [(day % 9) || 9, (month % 9) || 9],
      luckDays: ['Thursday', 'Friday'],
      luckyColors: ['Yellow', 'Orange', 'White'],
      luckyStone: 'Yellow Sapphire',
      luckyMetals: ['Gold', 'Copper'],
      careerPrediction: {
        suitableProfessions: ['Finance', 'Business', 'Technology'],
        businessSuitability: 'Good',
      },
      healthPrediction: {
        physicalStrength: 'Good',
        mentalStrength: 'Strong',
        vulnerabilities: [],
        recommendations: ['Regular exercise', 'Balanced diet'],
      },
      relationshipPrediction: {
        temperament: 'Balanced',
        compatibilityType: 'Compatible',
        marriageAge: '25-30 years',
        spousalTraits: 'Supportive and caring',
      },
    };

    return {
      birthChart,
      kundaliInfo,
      dashas: [],
      currentTransits: { date: new Date(), planets: [] },
      calculatedAt: new Date(),
      source: 'fallback',
      accuracy: 'medium',
    };
  }

  /**
   * Get location coordinates from city name
   */
  async getLocationCoordinates(cityName, countryCode = 'IN') {
    const locationMap = {
      'delhi': { lat: 28.7041, lon: 77.1025 },
      'mumbai': { lat: 19.0760, lon: 72.8777 },
      'bangalore': { lat: 12.9716, lon: 77.5946 },
      'kolkata': { lat: 22.5726, lon: 88.3639 },
      'chennai': { lat: 13.0827, lon: 80.2707 },
      'pune': { lat: 18.5204, lon: 73.8567 },
      'hyderabad': { lat: 17.3850, lon: 78.4867 },
      'jaipur': { lat: 26.9124, lon: 75.7873 },
      'ahmedabad': { lat: 23.0225, lon: 72.5714 },
      'lucknow': { lat: 26.8467, lon: 80.9462 },
    };

    const normalized = cityName.toLowerCase();
    if (locationMap[normalized]) {
      return locationMap[normalized];
    }

    // If not in map, try to fetch from geolocation API (optional)
    console.warn(`⚠️ City '${cityName}' not found in location map. Using Delhi as default.`);
    return locationMap['delhi'];
  }
}

module.exports = new KundaliService();