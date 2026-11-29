/**
 * Dashboard.js — New Farmer-First Dashboard for Kisan Guru AI
 * Features: Big Voice Button, Live Weather, Quick Actions, Mandi Prices
 */
import { context } from '../context/AppContext.js';
import { TranslationUtils } from '../utils/translator.js';
import { MandiService } from '../services/MandiService.js';
import { GeminiService } from '../services/GeminiService.js';

export class Dashboard {
  constructor(onQuickAsk) {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28';
    this.onQuickAsk = onQuickAsk;

    this.voiceActive = false;
    this.recognition = null;
    this.weatherData = null;
    this.mandiPrices = [];
    this.isLoadingWeather = false;
    this.voiceError = null;

    this.setupVoiceRecognition();
    this.loadWeather();
    this.loadMandiPrices();
  }

  // ─── VOICE RECOGNITION SETUP ──────────────────────────────────────
  setupVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;

    const lang = context.state.language;
    const langMap = {
      hindi: 'hi-IN', bhojpuri: 'hi-IN', english: 'en-IN',
      punjabi: 'pa-IN', marathi: 'mr-IN', gujarati: 'gu-IN',
      bengali: 'bn-IN', telugu: 'te-IN', tamil: 'ta-IN'
    };
    this.recognition.lang = langMap[lang] || 'hi-IN';

    this.recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(r => r[0].transcript).join('');

      const interim = document.getElementById('voice-interim-text');
      if (interim) interim.textContent = transcript;

      if (event.results[event.results.length - 1].isFinal) {
        this.stopVoice();
        if (transcript.trim() && this.onQuickAsk) {
          this.onQuickAsk(transcript.trim());
          context.setTab('chat');
        }
      }
    };

    this.recognition.onerror = (e) => {
      this.voiceActive = false;
      this.voiceError = e.error === 'not-allowed'
        ? 'Mic ki permission chahiye. Settings mein allow karein.'
        : 'Awaaz nahi suni. Phir koshish karein.';
      this.updateVoiceButton();
      this.speak(this.voiceError);
    };

    this.recognition.onend = () => {
      if (this.voiceActive) {
        this.voiceActive = false;
        this.updateVoiceButton();
      }
    };
  }

  startVoice() {
    if (!this.recognition) {
      this.voiceError = 'Aapka browser voice ko support nahi karta';
      this.render(); return;
    }
    this.voiceError = null;
    this.voiceActive = true;
    this.recognition.lang = this.getRecognitionLang();
    this.recognition.start();
    this.updateVoiceButton();
    this.speak(this.getListeningPrompt());
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  }

  stopVoice() {
    this.voiceActive = false;
    if (this.recognition) this.recognition.stop();
    this.updateVoiceButton();
  }

  toggleVoice() {
    if (this.voiceActive) this.stopVoice();
    else this.startVoice();
  }

  getRecognitionLang() {
    const langMap = {
      hindi: 'hi-IN', bhojpuri: 'hi-IN', english: 'en-IN',
      punjabi: 'pa-IN', marathi: 'mr-IN', gujarati: 'gu-IN'
    };
    return langMap[context.state.language] || 'hi-IN';
  }

  getListeningPrompt() {
    const prompts = {
      hindi: 'बोलिए... मैं सुन रहा हूं',
      bhojpuri: 'बोलीं... हम सुनत बानी',
      english: 'Listening... speak your question',
      punjabi: 'ਬੋਲੋ... ਮੈਂ ਸੁਣ ਰਿਹਾ ਹਾਂ'
    };
    return prompts[context.state.language] || prompts.hindi;
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
      hindi: 'hi-IN', bhojpuri: 'hi-IN', english: 'en-IN',
      punjabi: 'pa-IN', marathi: 'mr-IN', gujarati: 'gu-IN'
    };
    utterance.lang = langMap[context.state.language] || 'hi-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }

  updateVoiceButton() {
    const btn = document.getElementById('voice-main-btn');
    const ring = document.getElementById('voice-ring');
    const label = document.getElementById('voice-label');
    const interim = document.getElementById('voice-interim-text');

    if (!btn) return;

    if (this.voiceActive) {
      btn.className = 'w-28 h-28 rounded-full bg-red-500 shadow-2xl shadow-red-500/50 flex items-center justify-center transition-all transform scale-110 border-4 border-red-300';
      btn.innerHTML = '<div class="text-white text-5xl animate-pulse">🎙️</div>';
      if (ring) ring.className = 'absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-75';
      if (label) label.textContent = 'Ruk jaiye...';
    } else {
      btn.className = 'w-28 h-28 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 shadow-2xl shadow-green-500/40 flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 border-4 border-green-300';
      btn.innerHTML = '<div class="text-white text-5xl">🎤</div>';
      if (ring) ring.className = 'absolute inset-0 rounded-full border-4 border-green-400 opacity-0';
      if (label) label.textContent = this.getVoiceLabel();
      if (interim) interim.textContent = '';
    }
  }

  getVoiceLabel() {
    const labels = {
      hindi: 'बोलो — पूछो कुछ भी 🌾',
      bhojpuri: 'बोलीं — कुछ भी पूछीं 🌾',
      english: 'Tap & Ask anything 🌾',
      punjabi: 'ਬੋਲੋ — ਕੁਝ ਵੀ ਪੁੱਛੋ 🌾'
    };
    return labels[context.state.language] || labels.hindi;
  }

  // ─── WEATHER ──────────────────────────────────────────────────────
  async loadWeather() {
    if (this.isLoadingWeather) return;
    this.isLoadingWeather = true;

    const city = localStorage.getItem('user_district') || localStorage.getItem('user_state') || 'Lucknow';
    const apiKey = '31653a00555b81f3666a0cc2008c3916';

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=hi`,
        { signal: AbortSignal.timeout(8000) }
      );

      if (res.ok) {
        const d = await res.json();
        this.weatherData = {
          temp: Math.round(d.main.temp),
          feels: Math.round(d.main.feels_like),
          humidity: d.main.humidity,
          description: d.weather[0]?.description || '',
          wind: Math.round(d.wind?.speed || 0),
          city: d.name || city,
          icon: this.getWeatherIcon(d.weather[0]?.main || '', d.main.temp),
          advisory: this.getWeatherAdvisory(d)
        };
        this.updateWeatherCard();
      }
    } catch (e) {
      // Silently fail — show default
    } finally {
      this.isLoadingWeather = false;
    }
  }

  getWeatherIcon(condition, temp) {
    const c = condition.toLowerCase();
    if (c.includes('rain') || c.includes('drizzle')) return '🌧️';
    if (c.includes('storm') || c.includes('thunder')) return '⛈️';
    if (c.includes('snow')) return '❄️';
    if (c.includes('cloud')) return '⛅';
    if (c.includes('mist') || c.includes('fog') || c.includes('haze')) return '🌫️';
    if (temp > 38) return '🌡️';
    return '☀️';
  }

  getWeatherAdvisory(d) {
    const rain = d.rain?.['1h'] || d.rain?.['3h'] || 0;
    const temp = d.main.temp;
    const humidity = d.main.humidity;
    const wind = d.wind?.speed || 0;

    if (rain > 0) return '🚫 Aaj spray mat karein — baarish ho rahi hai';
    if (wind > 15) return '⚠️ Tez hawaayen — spray se bachein';
    if (temp > 38) return '☀️ Dhoop bahut tez — subah ya shaam kaam karein';
    if (humidity > 85) return '💧 Nami zyada — fungas ka khatra, dekh ke rahein';
    if (temp < 5) return '🥶 Thanda bahut hai — fasal ko pathaav se bachayein';
    return '✅ Mausam theek hai — khet ka kaam kar sakte hain';
  }

  updateWeatherCard() {
    const card = document.getElementById('weather-card-content');
    if (!card || !this.weatherData) return;
    const w = this.weatherData;
    card.innerHTML = `
      <div class="flex items-center justify-between">
        <div>
          <div class="text-5xl font-bold text-white">${w.icon} ${w.temp}°C</div>
          <div class="text-green-100 text-sm mt-1">${w.city} • ${w.description}</div>
          <div class="text-xs text-green-200 mt-1">💧 Nami: ${w.humidity}% | 💨 Hawa: ${w.wind} km/h</div>
        </div>
      </div>
      <div class="mt-3 bg-white/20 rounded-xl px-3 py-2 text-sm text-white font-medium">
        ${w.advisory}
      </div>
    `;
  }

  // ─── MANDI PRICES ─────────────────────────────────────────────────
  async loadMandiPrices() {
    const state = localStorage.getItem('user_state') || 'Uttar Pradesh';
    this.mandiPrices = await MandiService.getDashboardPrices(state);
    this.updateMandiSection();
  }

  updateMandiSection() {
    const section = document.getElementById('mandi-prices-grid');
    if (!section || !this.mandiPrices.length) return;

    const crops = MandiService.getCommodityList().slice(0, 6);
    section.innerHTML = crops.map(crop => {
      const price = this.mandiPrices.find(p => p.commodity === crop.name);
      const modal = price?.modalPrice || 0;
      const trend = MandiService.getTrend(modal, crop.name);
      return `
        <button onclick="window._kisanSetTab('mandi')" class="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-gray-100 dark:border-slate-700 text-left hover:shadow-md transition-all active:scale-95">
          <div class="text-2xl">${crop.emoji}</div>
          <div class="text-xs font-bold text-gray-700 dark:text-gray-200 mt-1">${crop.hindi}</div>
          <div class="text-sm font-bold text-green-600 dark:text-green-400">${modal ? MandiService.formatPrice(modal) : 'Loading...'}</div>
          <div class="text-xs ${trend.color}">${trend.icon} ${trend.label}</div>
        </button>
      `;
    }).join('');
  }

  // ─── RENDER ───────────────────────────────────────────────────────
  render() {
    const user = context.state.user;
    const lang = context.state.language;
    const isHindi = lang !== 'english';

    this.container.innerHTML = `
      <!-- GREETING HEADER -->
      <div class="px-4 pt-5 pb-3">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-xl font-bold text-gray-800 dark:text-white">
              🌾 ${isHindi ? 'नमस्ते' : 'Namaste'}, ${user?.name?.split(' ')[0] || (isHindi ? 'किसान भाई' : 'Kisan Bhai')}!
            </h1>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              ${new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
          <div class="text-4xl">${this.getDayEmoji()}</div>
        </div>
      </div>

      <!-- WEATHER CARD -->
      <div class="px-4 mb-4">
        <div class="bg-gradient-to-br from-green-500 to-emerald-700 rounded-3xl p-4 shadow-lg shadow-green-500/20">
          <div class="text-xs text-green-200 font-semibold mb-2 uppercase tracking-wide">🌦️ ${isHindi ? 'आज का मौसम' : 'Aaj ka Mausam'}</div>
          <div id="weather-card-content">
            <div class="text-white opacity-70 text-sm animate-pulse">📡 Mausam dekha ja raha hai...</div>
          </div>
        </div>
      </div>

      <!-- BIG VOICE BUTTON (CENTER OF APP) -->
      <div class="px-4 mb-5">
        <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-lg border border-gray-100 dark:border-slate-700 text-center">
          <p class="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">
            ${isHindi ? '🎤 बोलो — Kisan Guru AI सुन रहा है' : '🎤 Speak — Kisan Guru AI is listening'}
          </p>
          <div class="relative flex justify-center mb-4">
            <div id="voice-ring" class="absolute inset-0 w-28 h-28 mx-auto rounded-full border-4 border-green-400 opacity-0"></div>
            <button id="voice-main-btn"
              class="w-28 h-28 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 shadow-2xl shadow-green-500/40 flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 border-4 border-green-300"
              onclick="window._kisanToggleVoice()">
              <div class="text-white text-5xl">🎤</div>
            </button>
          </div>
          <p id="voice-label" class="text-base font-bold text-gray-700 dark:text-gray-200">${this.getVoiceLabel()}</p>
          <p id="voice-interim-text" class="text-sm text-green-600 dark:text-green-400 mt-2 min-h-[1.5rem] italic"></p>
          ${this.voiceError ? `<p class="text-xs text-red-500 mt-2">${this.voiceError}</p>` : ''}
        </div>
      </div>

      <!-- DEEP-TECH EXPORT, CARBON & ROZGAR CARD -->
      <div class="px-4 mb-5">
        <button onclick="window._kisanSetTab('deeptech')"
          class="w-full bg-gradient-to-r from-slate-900 via-indigo-950 to-emerald-900 rounded-3xl p-5 text-white text-left shadow-xl border border-emerald-500/30 hover:shadow-2xl transition-all active:scale-98 relative overflow-hidden">
          <div class="flex items-center space-x-2 text-[10px] font-black bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full max-w-max mb-2 border border-emerald-400/30">
            <span>🚀 WORLD-FIRST DEEP-TECH</span>
          </div>
          <div class="text-lg font-black mb-1">
            ${isHindi ? '🌍 विदेश एक्सपोर्ट • कार्बन कमाई • टेक रोजगार' : '🌍 Global Export • Carbon Credits • Tech Jobs'}
          </div>
          <div class="text-xs text-slate-300 mb-3">
            ${isHindi ? 'गांव से सीधे दुबई/अमेरिका एक्सपोर्ट (3x कमाई) + ड्रोन पायलट व कार्बन ऑडिटर नौकरियां' : 'Direct export, no-lab carbon cash, satellite digital twin & youth jobs'}
          </div>
          <div class="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow">
            <span>${isHindi ? 'खोलें और देखें' : 'Launch Deep-Tech Hub'}</span>
            <span>→</span>
          </div>
        </button>
      </div>

      <!-- HERO: KAUN SI FASAL LAGAYEIN (PROFIT ADVISOR) -->
      <div class="px-4 mb-5">
        <button onclick="window._kisanSetTab('fasal')"
          class="w-full bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 rounded-3xl p-5 text-white text-left shadow-xl shadow-green-600/30 hover:shadow-2xl transition-all active:scale-98 relative overflow-hidden group">
          <div class="absolute -right-4 -bottom-4 text-8xl opacity-15 select-none pointer-events-none">🌾</div>
          <div class="flex items-center space-x-2 text-xs font-black bg-white/20 px-3 py-1 rounded-full max-w-max mb-3">
            <span>⭐</span>
            <span>${isHindi ? 'मुनाफा सलाहकार (Crop Advisor)' : 'Profit Crop Advisor'}</span>
          </div>
          <div class="text-xl font-black mb-1">
            ${isHindi ? '🌾 कौन सी फसल लगाएं? (मुनाफे के हिसाब से)' : '🌾 Which crop to grow for maximum profit?'}
          </div>
          <div class="text-xs text-green-100 mb-3 leading-relaxed">
            ${isHindi ? 'मौसम और मंडी के सबसे ऊंचे भाव के अनुसार क्या, कब और कैसे लगाएं — पूरी सलाह देखें' : 'Season, highest rates, sowing calendar & guide'}
          </div>
          <div class="inline-flex items-center space-x-2 px-4 py-2 bg-white text-green-800 font-extrabold text-xs rounded-xl shadow">
            <span>${isHindi ? 'सलाह देखें' : 'View Advice'}</span>
            <span>→</span>
          </div>
        </button>
      </div>

      <!-- QUICK ACTIONS GRID -->
      <div class="px-4 mb-5">
        <h2 class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
          ⚡ ${isHindi ? 'मुख्य सेवाएं' : 'Key Services'}
        </h2>
        <div class="grid grid-cols-2 gap-3">
          ${this.renderQuickAction('🌾', isHindi ? 'क्या व कब लगाएं' : 'What & When to Grow', 'fasal', 'from-emerald-500 to-green-600')}
          ${this.renderQuickAction('💰', isHindi ? 'आज का मंडी भाव' : 'Aaj ka Mandi Bhav', 'mandi', 'from-yellow-500 to-orange-500')}
          ${this.renderQuickAction('🤖', isHindi ? 'किसान गुरु से पूछो' : 'Ask AI Guru', 'chat', 'from-blue-500 to-indigo-600')}
          ${this.renderQuickAction('📷', isHindi ? 'फसल रोग जांच' : 'Crop Disease Scan', 'scan', 'from-orange-400 to-red-500')}
        </div>
      </div>

      <!-- QUICK TIPS (AI-Powered) -->
      <div class="px-4 mb-5">
        <h2 class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
          💡 ${isHindi ? 'आज की सलाह' : "Aaj ki Salah"}
        </h2>
        <div class="space-y-2">
          ${this.renderTips()}
        </div>
      </div>

      <!-- MANDI PRICES MINI -->
      <div class="px-4 mb-5">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            📊 ${isHindi ? 'मंडी भाव' : 'Mandi Bhav'} (₹/क्विंटल)
          </h2>
          <button onclick="window._kisanSetTab('mandi')" class="text-xs text-green-600 dark:text-green-400 font-semibold">
            ${isHindi ? 'सब देखें →' : 'Sab dekho →'}
          </button>
        </div>
        <div id="mandi-prices-grid" class="grid grid-cols-3 gap-2">
          ${[...Array(6)].map(() => `
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-gray-100 dark:border-slate-700 animate-pulse">
              <div class="h-6 w-6 bg-gray-200 dark:bg-slate-700 rounded"></div>
              <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded mt-2"></div>
              <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded mt-1 w-3/4"></div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- GOVT SCHEME BANNER -->
      <div class="px-4 mb-5">
        <button onclick="window._kisanSetTab('schemes')"
          class="w-full bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-4 text-white text-left shadow-lg shadow-blue-500/20 hover:shadow-xl transition-all active:scale-99">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-bold text-lg">🏛️ ${isHindi ? 'PM-KISAN ₹6000 पाएं' : 'PM-KISAN ₹6000 Pao'}</div>
              <div class="text-blue-200 text-sm mt-1">${isHindi ? 'क्लिक करके आवेदन करें — बिल्कुल मुफ्त' : 'Click karke apply karein — bilkul free'}</div>
            </div>
            <div class="text-4xl">→</div>
          </div>
        </button>
      </div>

      <!-- OFFLINE INDICATOR -->
      ${context.state.isOffline ? `
        <div class="mx-4 mb-4 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 rounded-2xl p-3 flex items-center space-x-2">
          <span class="text-xl">📵</span>
          <div>
            <div class="text-sm font-bold text-yellow-800 dark:text-yellow-300">${isHindi ? 'ऑफलाइन मोड' : 'Offline Mode'}</div>
            <div class="text-xs text-yellow-700 dark:text-yellow-400">${isHindi ? 'Internet नहीं है — बेसिक सलाह मिलेगी' : 'Internet nahi — basic advice milegi'}</div>
          </div>
        </div>
      ` : ''}
    `;

    // Register global voice toggle
    window._kisanToggleVoice = () => this.toggleVoice();
    window._kisanSetTab = (tab) => context.setTab(tab);

    // Load data
    this.updateWeatherCard();
    this.updateMandiSection();

    return this.container;
  }

  renderQuickAction(emoji, label, tab, gradient) {
    return `
      <button onclick="window._kisanSetTab('${tab}')"
        class="bg-gradient-to-br ${gradient} rounded-2xl p-4 text-white text-left shadow-md hover:shadow-lg transition-all active:scale-95 hover:-translate-y-0.5">
        <div class="text-3xl mb-2">${emoji}</div>
        <div class="text-sm font-bold leading-tight">${label}</div>
      </button>
    `;
  }

  renderTips() {
    const lang = context.state.language;
    const isHindi = lang !== 'english';
    const month = new Date().getMonth();

    const tips = this.getSeasonalTips(month, isHindi);
    return tips.slice(0, 3).map(tip => `
      <button onclick="window._kisanSetTab('chat')"
        class="w-full bg-white dark:bg-slate-800 rounded-2xl p-3 text-left border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all active:scale-99 flex items-start space-x-3">
        <span class="text-2xl flex-shrink-0">${tip.icon}</span>
        <div>
          <div class="text-sm font-semibold text-gray-700 dark:text-gray-200">${tip.title}</div>
          <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">${tip.desc}</div>
        </div>
        <span class="text-gray-400 ml-auto flex-shrink-0 text-xs mt-1">→</span>
      </button>
    `).join('');
  }

  getSeasonalTips(month, isHindi) {
    // Rabi (Oct-Mar) vs Kharif (Apr-Sep)
    if (month >= 9 || month <= 2) {
      // Rabi season
      return isHindi ? [
        { icon: '🌾', title: 'गेहूं की बुआई', desc: 'नवंबर में HD-2967 या DBW-187 बोएं — 100 kg/ha बीज' },
        { icon: '🌡️', title: 'पाले से बचाव', desc: 'ठंड में हल्की सिंचाई करें, फसल पाले से बचेगी' },
        { icon: '🐛', title: 'माहू कीड़ा', desc: 'पत्तियों पर हरे कीड़े दिखें तो Imidacloprid स्प्रे करें' }
      ] : [
        { icon: '🌾', title: 'Wheat Sowing Time', desc: 'Nov mein HD-2967 ya DBW-187 boyen — 100 kg/ha beej' },
        { icon: '🌡️', title: 'Frost Protection', desc: 'Thandi mein halki sinchai karein — fasal safe rahegi' },
        { icon: '🐛', title: 'Aphid Alert', desc: 'Patiyon par hare keede dikhen to Imidacloprid spray karein' }
      ];
    } else {
      // Kharif season
      return isHindi ? [
        { icon: '🍚', title: 'धान की रोपाई', desc: 'जून-जुलाई में रोपाई — 20x15 cm दूरी पर' },
        { icon: '💧', title: 'सिंचाई प्रबंधन', desc: 'खेत में 5 cm पानी हमेशा रखें, धान के लिए जरूरी' },
        { icon: '🌱', title: 'सोयाबीन खाद', desc: 'बुआई पर NPK 30:60:40 kg/ha डालें' }
      ] : [
        { icon: '🍚', title: 'Paddy Transplanting', desc: 'June-July mein ropai — 20x15 cm doori par' },
        { icon: '💧', title: 'Irrigation Management', desc: 'Khet mein 5 cm paani hamesha rakhen, dhan ke liye zaroori' },
        { icon: '🌱', title: 'Soybean Fertilizer', desc: 'Buaai par NPK 30:60:40 kg/ha dalen' }
      ];
    }
  }

  getDayEmoji() {
    const hour = new Date().getHours();
    if (hour < 6) return '🌙';
    if (hour < 12) return '🌅';
    if (hour < 17) return '☀️';
    if (hour < 20) return '🌆';
    return '🌙';
  }

  update(state) {
    // Re-render on state changes
    this.render();
  }
}
