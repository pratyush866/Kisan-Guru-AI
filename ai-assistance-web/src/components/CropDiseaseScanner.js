/**
 * CropDiseaseScanner.js — Gemini Vision AI for Crop Disease Detection
 * Features: Camera capture, gallery upload, real Gemini Vision analysis,
 *           color-coded severity, voice readout, offline fallback
 */
import { context } from '../context/AppContext.js';
import { GeminiService } from '../services/GeminiService.js';

export class CropDiseaseScanner {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28';

    this.state = {
      step: 'home',       // 'home' | 'preview' | 'analyzing' | 'result' | 'error'
      imageData: null,    // base64 image data
      imageType: 'image/jpeg',
      result: null,
      error: null,
      cropHint: ''
    };
  }

  render() {
    this.container.innerHTML = '';
    this.container.appendChild(this.renderStep());
    return this.container;
  }

  renderStep() {
    switch (this.state.step) {
      case 'home': return this.renderHome();
      case 'preview': return this.renderPreview();
      case 'analyzing': return this.renderAnalyzing();
      case 'result': return this.renderResult();
      case 'error': return this.renderError();
      default: return this.renderHome();
    }
  }

  // ─── HOME: Camera / Upload Selection ─────────────────────────────
  renderHome() {
    const isHindi = context.state.language !== 'english';
    const el = document.createElement('div');
    el.className = 'px-4 py-5';

    el.innerHTML = `
      <!-- HEADER -->
      <div class="text-center mb-6">
        <div class="text-6xl mb-3">📷</div>
        <h1 class="text-2xl font-bold text-gray-800 dark:text-white">
          ${isHindi ? 'फसल रोग स्कैनर' : 'Fasal Rog Scanner'}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-2">
          ${isHindi ? 'अपनी बीमार फसल की फोटो खींचो — AI तुरंत बताएगा क्या करना है' : 'Bimaar fasal ki photo khicho — AI bol dega kya karna hai'}
        </p>
      </div>

      <!-- GEMINI API WARNING if not configured -->
      ${!GeminiService.isConfigured() ? `
        <div class="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-4">
          <div class="flex items-start space-x-3">
            <span class="text-2xl">🔑</span>
            <div class="flex-1">
              <div class="font-bold text-amber-800 dark:text-amber-300 text-sm">
                ${isHindi ? 'Gemini AI Key डालें' : 'Gemini API Key zaroori hai'}
              </div>
              <div class="text-xs text-amber-700 dark:text-amber-400 mt-1">
                ${isHindi ? 'Real AI analysis ke liye free Gemini key chahiye' : 'Real AI analysis ke liye free Gemini key chahiye'}
              </div>
              <input type="text" id="gemini-key-input" placeholder="AIza..." 
                class="mt-2 w-full text-xs px-3 py-2 border border-amber-300 rounded-lg bg-white dark:bg-slate-800 dark:text-white dark:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
                value="${GeminiService.getApiKey()}">
              <button onclick="window._saveGeminiKey()" 
                class="mt-2 w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold">
                ${isHindi ? '💾 Key Save करें' : '💾 Key Save Karein'}
              </button>
              <p class="text-xs text-amber-600 dark:text-amber-500 mt-1">
                Free key: <a href="https://aistudio.google.com/app/apikey" target="_blank" class="underline font-bold">aistudio.google.com</a>
              </p>
            </div>
          </div>
        </div>
      ` : `
        <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-3 mb-4 flex items-center space-x-2">
          <span class="text-xl">✅</span>
          <div class="text-sm text-green-700 dark:text-green-300 font-medium">
            ${isHindi ? 'Gemini AI ready है — Photo lo!' : 'Gemini AI ready hai — Photo lo!'}
          </div>
        </div>
      `}

      <!-- CROP HINT -->
      <div class="mb-5">
        <label class="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2 block">
          🌱 ${isHindi ? 'कौन सी फसल है? (optional)' : 'Kaun si fasal hai? (optional)'}
        </label>
        <div class="grid grid-cols-4 gap-2" id="crop-selector">
          ${['गेहूं 🌾', 'धान 🍚', 'टमाटर 🍅', 'आलू 🥔', 'सरसों 🌼', 'मक्का 🌽', 'कपास ☁️', 'अन्य 🌿'].map((c, i) => `
            <button onclick="window._selectCrop('${c}')" 
              class="crop-chip px-2 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-green-50 dark:hover:bg-green-900/20 hover:border-green-400 transition-all text-center">
              ${c}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- ACTION BUTTONS -->
      <div class="space-y-3">
        <!-- Camera Button -->
        <label class="block w-full cursor-pointer">
          <input type="file" accept="image/*" capture="environment" id="camera-input" class="hidden">
          <div class="w-full py-5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl text-white text-center shadow-lg shadow-green-500/30 hover:shadow-xl transition-all active:scale-99">
            <div class="text-4xl mb-1">📷</div>
            <div class="text-lg font-bold">${isHindi ? 'कैमरा खोलो' : 'Camera Kholo'}</div>
            <div class="text-sm text-green-100">${isHindi ? 'फोटो खींचो और AI को दिखाओ' : 'Photo lo aur AI ko dikhao'}</div>
          </div>
        </label>

        <!-- Gallery Button -->
        <label class="block w-full cursor-pointer">
          <input type="file" accept="image/*" id="gallery-input" class="hidden">
          <div class="w-full py-4 bg-white dark:bg-slate-800 border-2 border-dashed border-green-400 rounded-2xl text-center hover:bg-green-50 dark:hover:bg-green-900/10 transition-all active:scale-99">
            <div class="text-3xl mb-1">🖼️</div>
            <div class="text-base font-bold text-gray-700 dark:text-gray-200">${isHindi ? 'गैलरी से चुनो' : 'Gallery se Chuno'}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">${isHindi ? 'पहले से ली हुई फोटो' : 'Pehle li hui photo'}</div>
          </div>
        </label>
      </div>

      <!-- HOW IT WORKS -->
      <div class="mt-6 bg-gray-50 dark:bg-slate-800/50 rounded-2xl p-4">
        <div class="text-sm font-bold text-gray-600 dark:text-gray-300 mb-3">
          ${isHindi ? '📖 कैसे करें?' : '📖 Kaise Karen?'}
        </div>
        <div class="space-y-2">
          ${[
            isHindi ? ['1️⃣', 'बीमार पत्ते या तने की फोटो खींचो'] : ['1️⃣', 'Bimaar patte ya tane ki photo khicho'],
            isHindi ? ['2️⃣', 'AI photo देखकर बीमारी पहचानेगा'] : ['2️⃣', 'AI photo dekhkar bimari pahchanegi'],
            isHindi ? ['3️⃣', 'तुरंत दवाई और इलाज बताएगा'] : ['3️⃣', 'Turant dawai aur ilaaj bataega'],
            isHindi ? ['4️⃣', 'बोलकर भी सुन सकते हो'] : ['4️⃣', 'Bolkar bhi sun sakte ho']
          ].map(([num, text]) => `
            <div class="flex items-center space-x-2 text-xs text-gray-600 dark:text-gray-400">
              <span>${num}</span><span>${text}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Event listeners
    el.querySelector('#camera-input').addEventListener('change', (e) => this.handleImageFile(e));
    el.querySelector('#gallery-input').addEventListener('change', (e) => this.handleImageFile(e));

    window._saveGeminiKey = () => {
      const key = document.getElementById('gemini-key-input')?.value?.trim();
      if (key) { GeminiService.saveApiKey(key); this.render(); }
    };

    window._selectCrop = (cropName) => {
      this.state.cropHint = cropName;
      document.querySelectorAll('.crop-chip').forEach(btn => {
        btn.classList.toggle('bg-green-100', btn.textContent.trim() === cropName);
        btn.classList.toggle('border-green-500', btn.textContent.trim() === cropName);
        btn.classList.toggle('text-green-700', btn.textContent.trim() === cropName);
      });
    };

    return el;
  }

  // ─── Preview & Confirm ────────────────────────────────────────────
  renderPreview() {
    const isHindi = context.state.language !== 'english';
    const el = document.createElement('div');
    el.className = 'px-4 py-5';

    el.innerHTML = `
      <div class="text-center mb-4">
        <h2 class="text-xl font-bold text-gray-800 dark:text-white">
          ${isHindi ? '📷 फोटो जांचें' : '📷 Photo Janchein'}
        </h2>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          ${isHindi ? 'सही है? तो AI से पूछो' : 'Sahi hai? To AI se pucho'}
        </p>
      </div>

      <div class="rounded-3xl overflow-hidden shadow-lg mb-5 border-4 border-green-300">
        <img src="${this.state.imageData}" alt="crop" class="w-full object-cover max-h-80">
      </div>

      <div class="space-y-3">
        <button onclick="window._analyzeNow()"
          class="w-full py-5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl text-white text-center shadow-lg font-bold text-lg hover:shadow-xl transition-all active:scale-99">
          🔍 ${isHindi ? 'AI से जांच कराओ' : 'AI se Jaanch Karao'}
        </button>
        <button onclick="window._resetScanner()"
          class="w-full py-3 bg-gray-100 dark:bg-slate-800 rounded-2xl text-gray-600 dark:text-gray-300 font-semibold text-sm">
          🔄 ${isHindi ? 'दूसरी फोटो लो' : 'Doosri Photo Lo'}
        </button>
      </div>
    `;

    window._analyzeNow = () => this.analyzeImage();
    window._resetScanner = () => { this.state.step = 'home'; this.render(); };

    return el;
  }

  // ─── Analyzing Spinner ────────────────────────────────────────────
  renderAnalyzing() {
    const isHindi = context.state.language !== 'english';
    const el = document.createElement('div');
    el.className = 'px-4 py-5 flex flex-col items-center justify-center min-h-96';

    el.innerHTML = `
      <div class="relative mb-8">
        <div class="w-32 h-32 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <div class="text-6xl animate-bounce">🔬</div>
        </div>
        <div class="absolute inset-0 rounded-full border-4 border-green-500 border-t-transparent animate-spin"></div>
      </div>
      <div class="text-center">
        <h2 class="text-xl font-bold text-gray-800 dark:text-white mb-2">
          ${isHindi ? 'AI देख रहा है...' : 'AI dekh raha hai...'}
        </h2>
        <div class="space-y-1 text-sm text-gray-500 dark:text-gray-400">
          <div class="animate-pulse">🌿 ${isHindi ? 'फसल पहचान रहा है...' : 'Fasal pahchan raha hai...'}</div>
          <div class="animate-pulse delay-300">🔍 ${isHindi ? 'बीमारी ढूंढ रहा है...' : 'Bimari dhundh raha hai...'}</div>
          <div class="animate-pulse delay-700">💊 ${isHindi ? 'इलाज तैयार कर रहा है...' : 'Ilaaj tayar kar raha hai...'}</div>
        </div>
      </div>
    `;

    return el;
  }

  // ─── Result Display ───────────────────────────────────────────────
  renderResult() {
    const isHindi = context.state.language !== 'english';
    const result = this.state.result;
    const el = document.createElement('div');
    el.className = 'px-4 py-5';

    const severityConfig = {
      healthy: { bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-400', text: 'text-green-700', icon: '🟢', label: isHindi ? 'फसल स्वस्थ है!' : 'Fasal Swasth Hai!' },
      low: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', border: 'border-yellow-400', text: 'text-yellow-700', icon: '🟡', label: isHindi ? 'हल्की समस्या' : 'Halki Samasya' },
      medium: { bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-400', text: 'text-orange-700', icon: '🟠', label: isHindi ? 'ध्यान दें' : 'Dhyan Den' },
      high: { bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-400', text: 'text-red-700', icon: '🔴', label: isHindi ? 'तुरंत करें!' : 'Turant Karen!' },
      unknown: { bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-400', text: 'text-blue-700', icon: '🔵', label: isHindi ? 'AI विश्लेषण' : 'AI Analysis' }
    };

    const sev = severityConfig[result.severity] || severityConfig.unknown;

    // Format result text with line breaks and bold
    const formatted = result.text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    el.innerHTML = `
      <!-- Severity Banner -->
      <div class="${sev.bg} border-2 ${sev.border} rounded-3xl p-4 mb-4 text-center">
        <div class="text-4xl mb-1">${sev.icon}</div>
        <div class="text-lg font-bold ${sev.text}">${sev.label}</div>
      </div>

      <!-- Image Thumbnail -->
      <div class="rounded-2xl overflow-hidden shadow-md mb-4 h-40">
        <img src="${this.state.imageData}" alt="analyzed crop" class="w-full h-full object-cover">
      </div>

      <!-- AI Result Text -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-slate-700 mb-4">
        <div class="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
          ${formatted}
        </div>
      </div>

      <!-- ACTION BUTTONS -->
      <div class="space-y-3">
        <button onclick="window._speakResult()"
          class="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white font-bold text-base shadow-lg flex items-center justify-center space-x-2">
          <span class="text-2xl">🔊</span>
          <span>${isHindi ? 'सुनो — बोलकर बताओ' : 'Suno — Bolkar Batao'}</span>
        </button>

        <div class="grid grid-cols-2 gap-3">
          <button onclick="window._saveReport()"
            class="py-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-2xl font-semibold text-sm flex items-center justify-center space-x-1">
            <span>⭐</span><span>${isHindi ? 'Save करो' : 'Save Karo'}</span>
          </button>
          <button onclick="window._resetScanner()"
            class="py-3 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 rounded-2xl font-semibold text-sm flex items-center justify-center space-x-1">
            <span>📷</span><span>${isHindi ? 'दूसरी फोटो' : 'Doosri Photo'}</span>
          </button>
        </div>
      </div>
    `;

    // Register handlers
    window._speakResult = () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(result.text.replace(/\*\*/g, ''));
        utterance.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
        utterance.rate = 0.85;
        window.speechSynthesis.speak(utterance);
      }
    };

    window._saveReport = () => {
      const report = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        image: this.state.imageData,
        severity: result.severity,
        text: result.text,
        cropHint: this.state.cropHint
      };
      context.addDiagnostic(report);
      const btn = document.querySelector('button[onclick="_saveReport()"]');
      if (btn) btn.textContent = '✅ Saved!';
    };

    window._resetScanner = () => {
      this.state = { step: 'home', imageData: null, imageType: 'image/jpeg', result: null, error: null, cropHint: '' };
      this.render();
    };

    // Auto-speak on result
    setTimeout(() => {
      if (result.severity === 'high') {
        const short = result.text.substring(0, 200).replace(/\*\*/g, '');
        if (window.speechSynthesis) {
          const utt = new SpeechSynthesisUtterance(short);
          utt.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
          window.speechSynthesis.speak(utt);
        }
      }
    }, 500);

    return el;
  }

  // ─── Error State ──────────────────────────────────────────────────
  renderError() {
    const isHindi = context.state.language !== 'english';
    const el = document.createElement('div');
    el.className = 'px-4 py-10 text-center';

    el.innerHTML = `
      <div class="text-6xl mb-4">😕</div>
      <h2 class="text-xl font-bold text-gray-800 dark:text-white mb-2">
        ${isHindi ? 'कुछ गलत हुआ' : 'Kuch Galat Hua'}
      </h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">${this.state.error}</p>
      ${!GeminiService.isConfigured() ? `
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-4 text-sm text-amber-700">
          ${isHindi ? '🔑 Gemini API key set karein Profile Settings mein' : '🔑 Gemini API key set karein Profile mein'}
        </div>
      ` : ''}
      <button onclick="window._resetScanner()"
        class="w-full py-4 bg-green-500 text-white rounded-2xl font-bold">
        🔄 ${isHindi ? 'फिर कोशिश करो' : 'Phir Koshish Karo'}
      </button>
    `;

    window._resetScanner = () => {
      this.state = { step: 'home', imageData: null, imageType: 'image/jpeg', result: null, error: null, cropHint: '' };
      this.render();
    };

    return el;
  }

  // ─── IMAGE HANDLING ───────────────────────────────────────────────
  handleImageFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      this.state.imageData = e.target.result; // full data URL
      this.state.imageType = file.type || 'image/jpeg';
      this.state.step = 'preview';
      this.render();
    };
    reader.readAsDataURL(file);
  }

  async analyzeImage() {
    this.state.step = 'analyzing';
    this.render();

    try {
      // Extract base64 from data URL
      const base64 = this.state.imageData.split(',')[1];
      const mimeType = this.state.imageType;
      const language = context.state.language;

      const result = await GeminiService.analyzeImage(base64, mimeType, language, this.state.cropHint);

      this.state.result = result;
      this.state.step = 'result';
    } catch (err) {
      let errorMsg = 'AI se connect nahi ho paya. Thodi der baad try karein.';
      if (err.message === 'NO_API_KEY') {
        errorMsg = 'Gemini API key nahi hai. Profile mein daalein — bilkul free hai.';
      } else if (err.message === 'INVALID_API_KEY') {
        errorMsg = 'API key sahi nahi hai. Phir se check karein.';
      } else if (err.message?.includes('timeout')) {
        errorMsg = 'Internet slow hai ya AI busy hai. Dobara try karein.';
      }
      this.state.error = errorMsg;
      this.state.step = 'error';
    }

    this.render();
  }

  update(state) {
    // No auto-rerender needed
  }
}
