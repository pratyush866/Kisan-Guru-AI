/**
 * GeminiService.js — Real Gemini AI Integration for Kisan Guru AI
 * Supports: Text chat, Image vision (crop disease), Multi-language
 */

export class GeminiService {
  static GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
  static VISION_MODEL = 'gemini-1.5-flash';
  static CHAT_MODEL = 'gemini-1.5-flash';

  /**
   * Get stored API key from localStorage
   */
  static getApiKey() {
    return localStorage.getItem('user_gemini_api_key') || '';
  }

  /**
   * Check if Gemini is configured
   */
  static isConfigured() {
    const key = this.getApiKey();
    return key && key.length > 20;
  }

  /**
   * Save API key
   */
  static saveApiKey(key) {
    localStorage.setItem('user_gemini_api_key', key.trim());
  }

  /**
   * Build a farmer-context system prompt in the given language
   */
  static buildSystemPrompt(language, context = {}) {
    const langInstructions = {
      hindi: 'हमेशा हिंदी में जवाब दो। सरल शब्द इस्तेमाल करो जो एक अनपढ़ किसान भी समझ सके।',
      bhojpuri: 'हमेशा भोजपुरी में जवाब दो। सरल भाषा में बोलो।',
      punjabi: 'ਹਮੇਸ਼ਾ ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ। ਸਧਾਰਨ ਸ਼ਬਦਾਂ ਵਿੱਚ ਬੋਲੋ।',
      marathi: 'नेहमी मराठीत उत्तर द्या. सोप्या शब्दांत सांगा.',
      gujarati: 'હંમેશા ગુજરાતીમાં જવાબ આપો. સરળ શબ્દોમાં.',
      english: 'Always reply in simple English that a farmer can understand.'
    };

    const langInstruction = langInstructions[language] || langInstructions.hindi;
    const weatherCtx = context.weather ? `Current weather: ${context.weather}` : '';
    const cropCtx = context.crop ? `Farmer's main crop: ${context.crop}` : '';
    const locationCtx = context.location ? `Location: ${context.location}` : '';

    return `You are Kisan Guru AI (किसान गुरु AI), India's premier agricultural advisor for farmers.
${langInstruction}
${weatherCtx}
${cropCtx}  
${locationCtx}

Your core mission is to guide farmers on:
1. 🌾 कौन सी फसल लगाएं (Which crop to grow based on current season and highest market rates)
2. 📅 कब लगाएं (Exact sowing window, best dates, and duration)
3. 🚜 कैसे लगाएं (Step-by-step practical farming guide: land prep, seed rate, fertilizer schedule, and watering)
4. 🌦️ किस मौसम में क्या होता है (Weather impact, temperature, frost/rain protection)
5. 💰 किस फसल का रेट ज्यादा है (Guide farming decisions based on Mandi rates so farmers make maximum profit)

Rules:
- Always give simple, respectful, practical advice that an uneducated farmer can easily understand.
- Give exact numbers (e.g. "DAP 50 kg per acre", "1.5 kg beej", "21 din baad pehla paani").
- Mention current market rates in ₹ and expected net profit per acre.
- Format answers with clear headings and emojis:
  🌾 फसल और मंडी भाव (Crop & Market Rate)
  📅 कब लगाएं (When to sow)
  🚜 कैसे लगाएं (How to grow: Taiyari, Beej, Khad, Sinchai)
  🌦️ मौसम का ध्यान (Weather impact)
  💰 अनुमानित मुनाफा (Estimated Profit)
- Keep answers under 300 words.`;
  }

  /**
   * Chat with Gemini text model
   */
  static async chat(userQuery, language = 'hindi', context = {}) {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }

    const systemPrompt = this.buildSystemPrompt(language, context);
    const url = `${this.GEMINI_API_BASE}/${this.CHAT_MODEL}:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${systemPrompt}\n\nFarmer's Question: ${userQuery}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 500
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 400 && err?.error?.message?.includes('API_KEY')) {
        throw new Error('INVALID_API_KEY');
      }
      throw new Error(`GEMINI_ERROR_${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!text) throw new Error('EMPTY_RESPONSE');

    return { text, raw: data };
  }

  /**
   * Analyze a crop image for disease diagnosis using Gemini Vision
   * @param {string} base64Image - base64 encoded image (without data: prefix)
   * @param {string} mimeType - e.g., 'image/jpeg'
   * @param {string} language - output language
   * @param {string} cropHint - optional crop name hint
   */
  static async analyzeImage(base64Image, mimeType = 'image/jpeg', language = 'hindi', cropHint = '') {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }

    const langInstructions = {
      hindi: 'हिंदी में जवाब दो',
      bhojpuri: 'भोजपुरी में जवाब दो',
      english: 'Reply in English',
      punjabi: 'ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ',
      marathi: 'मराठीत उत्तर द्या'
    };

    const langInstruction = langInstructions[language] || langInstructions.hindi;
    const cropContext = cropHint ? `The farmer thinks this is a ${cropHint} plant.` : '';

    const prompt = `You are an expert agricultural plant pathologist for Indian farming. 
${langInstruction}. ${cropContext}

Analyze this crop image and provide:

1. 🌿 **Fasal/Paudha** (Plant/Crop identified)
2. 🔴 **Bimari/Samasya** (Disease/Problem name in Hindi + scientific name)  
3. 📊 **Gambhirta** (Severity: Halki 🟡 / Madhyam 🟠 / Gambhir 🔴)
4. 💊 **Upchar** (Treatment - specific chemical/organic with exact dosage in ml or grams per acre)
5. ⏱️ **Kab Karein** (When to apply)
6. 💰 **Kharcha** (Approximate cost in ₹ per acre)
7. ⚠️ **Savdhani** (Safety warning)
8. ✅ **Agle 7 Din** (What to watch for in next 7 days)

If the image is NOT a plant/crop, say "Yeh photo fasal ya paudhe ki nahi hai. Kripya apni fasal ki photo khichhein."
If the plant looks HEALTHY, say "🟢 Aapki fasal bilkul swasth hai!"

Keep response practical, simple, and under 350 words.`;

    const url = `${this.GEMINI_API_BASE}/${this.VISION_MODEL}:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType,
                data: base64Image
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 600
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `VISION_ERROR_${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!text) throw new Error('EMPTY_VISION_RESPONSE');

    // Parse severity from response
    let severity = 'unknown';
    if (text.includes('🟢') || text.includes('swasth') || text.includes('healthy')) severity = 'healthy';
    else if (text.includes('Halki') || text.includes('🟡')) severity = 'low';
    else if (text.includes('Madhyam') || text.includes('🟠')) severity = 'medium';
    else if (text.includes('Gambhir') || text.includes('🔴')) severity = 'high';

    return { text, severity, raw: data };
  }

  /**
   * Get quick tips for a category (offline fallback enriched with AI)
   */
  static async getQuickTip(category, language = 'hindi') {
    const queries = {
      weather: 'Aaj ke mausam mein kisan ko kya karna chahiye?',
      pest: 'Is season mein kaunse keede ya bimariyan zyada aati hain aur kaise bachein?',
      fertilizer: 'Is time fasal ko kaunsi khad deni chahiye?',
      water: 'Kitna aur kab paani dena chahiye fasal ko?',
      market: 'Mandi mein fasal bechne ka sahi time kab hai?'
    };

    const q = queries[category] || queries.weather;
    return this.chat(q, language);
  }
}
