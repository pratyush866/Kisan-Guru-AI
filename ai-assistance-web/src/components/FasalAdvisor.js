/**
 * FasalAdvisor.js — Master "Kaun Si Fasal Lagayein, Kab, Kaise, aur Munafa" UI
 * Specially designed for Indian farmers: Zero English jargon, clear Hindi,
 * voice playback, high contrast, traffic-light visual signals.
 */
import { context } from '../context/AppContext.js';
import { CropProfitEngine } from '../services/CropProfitEngine.js';

export class FasalAdvisor {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28 animate-fade-in';

    // Default filters based on current month
    this.selectedSeason = CropProfitEngine.getCurrentSeason(); // 'rabi' | 'kharif' | 'zaid'
    this.selectedWater = 'medium'; // 'low' | 'medium' | 'high'
    this.selectedSoil = 'loam'; // 'loam' | 'black' | 'sandy' | 'clay'

    this.recommendation = null;
    this.activeTab = 'advice'; // 'advice' | 'market_rates'
    this.expandedCropId = null;

    // Run initial calculation
    this.calculateRecommendation();
  }

  calculateRecommendation() {
    this.recommendation = CropProfitEngine.recommendBestCrops({
      season: this.selectedSeason,
      water: this.selectedWater,
      soil: this.selectedSoil
    });
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#]/g, '').replace(/₹/g, 'रुपये ');
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = 'hi-IN';
    utt.rate = 0.88;
    utt.pitch = 1;
    window.speechSynthesis.speak(utt);
  }

  render() {
    this.container.innerHTML = '';
    const isHindi = context.state.language !== 'english';
    const rec = this.recommendation;
    const top = rec.topCrop;
    const runner = rec.runnerUp;

    this.container.innerHTML = `
      <!-- TOP BANNER -->
      <div class="bg-gradient-to-br from-green-600 via-emerald-700 to-teal-800 text-white px-4 py-5 shadow-lg">
        <div class="flex items-center space-x-3 mb-2">
          <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-3xl shadow-inner">
            🌾
          </div>
          <div>
            <h1 class="text-xl font-black">
              ${isHindi ? 'कौन सी फसल लगाएं? (मुनाफा सलाहकार)' : 'Crop Profit Advisor'}
            </h1>
            <p class="text-xs text-green-100">
              ${isHindi ? 'मौसम और मंडी के सबसे ऊंचे भाव के हिसाब से सलाह' : 'Advice based on season and highest market rates'}
            </p>
          </div>
        </div>

        <!-- QUICK TAB TOGGLE -->
        <div class="flex space-x-2 bg-black/20 p-1 rounded-2xl mt-3">
          <button onclick="window._advisorTab('advice')" id="tab-btn-advice"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'advice' ? 'bg-white text-green-800 shadow' : 'text-green-100'}">
            🌱 ${isHindi ? 'फसल सलाह (क्या, कब, कैसे)' : 'Crop Advice'}
          </button>
          <button onclick="window._advisorTab('market_rates')" id="tab-btn-market"
            class="flex-1 py-2 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'market_rates' ? 'bg-white text-green-800 shadow' : 'text-green-100'}">
            💰 ${isHindi ? 'किसका रेट ज्यादा है?' : 'Highest Rate Crops'}
          </button>
        </div>
      </div>

      <!-- MAIN CONTENT -->
      <div class="px-4 py-4 space-y-5">
        ${this.activeTab === 'advice' ? this.renderAdviceView(top, runner, isHindi) : this.renderMarketRatesView(isHindi)}
      </div>
    `;

    this.bindHandlers();
    return this.container;
  }

  renderAdviceView(top, runner, isHindi) {
    return `
      <!-- 1-TAP FILTERS (SEASON, WATER, SOIL) -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-slate-700 space-y-4">
        <!-- 1. MAUSAM / SEASON -->
        <div>
          <label class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center space-x-1">
            <span>🌦️</span>
            <span>${isHindi ? '1. मौसम चुनें:' : '1. Select Season:'}</span>
          </label>
          <div class="grid grid-cols-3 gap-2 mt-2">
            ${[
              { id: 'rabi', emoji: '❄️', label: 'ठंड (रबी)', sub: 'अक्टूबर-मार्च' },
              { id: 'kharif', emoji: '🌧️', label: 'बारिश (खरीफ)', sub: 'जून-अक्टूबर' },
              { id: 'zaid', emoji: '☀️', label: 'गर्मी (जायद)', sub: 'मार्च-जून' }
            ].map(s => `
              <button onclick="window._setSeason('${s.id}')"
                class="season-btn p-2.5 rounded-2xl text-center border-2 transition-all ${this.selectedSeason === s.id ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-300 font-bold shadow-sm' : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300'}">
                <div class="text-xl">${s.emoji}</div>
                <div class="text-xs font-bold mt-1">${s.label}</div>
                <div class="text-[10px] text-gray-400">${s.sub}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 2. PAANI KI SUVIDHA / WATER -->
        <div>
          <label class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center space-x-1">
            <span>💧</span>
            <span>${isHindi ? '2. पानी की सुविधा:' : '2. Water Availability:'}</span>
          </label>
          <div class="grid grid-cols-3 gap-2 mt-2">
            ${[
              { id: 'low', label: 'कम पानी', sub: '1-2 सिंचाई' },
              { id: 'medium', label: 'सामान्य पानी', sub: '3-4 सिंचाई' },
              { id: 'high', label: 'भरपूर पानी', sub: 'नहर/ट्यूबवेल' }
            ].map(w => `
              <button onclick="window._setWater('${w.id}')"
                class="water-btn p-2 rounded-2xl text-center border-2 transition-all ${this.selectedWater === w.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 font-bold' : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300'}">
                <div class="text-xs font-bold">${w.label}</div>
                <div class="text-[10px] text-gray-400">${w.sub}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 3. MITTI KI KISM / SOIL -->
        <div>
          <label class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center space-x-1">
            <span>🌱</span>
            <span>${isHindi ? '3. मिट्टी कैसी है:' : '3. Soil Type:'}</span>
          </label>
          <div class="grid grid-cols-3 gap-2 mt-2">
            ${[
              { id: 'loam', label: 'दोमट मिट्टी', sub: 'सबसे उत्तम' },
              { id: 'black', label: 'काली मिट्टी', sub: 'नमी सोखने वाली' },
              { id: 'sandy', label: 'बलुई / रेतीली', sub: 'हल्की मिट्टी' }
            ].map(soil => `
              <button onclick="window._setSoil('${soil.id}')"
                class="soil-btn p-2 rounded-2xl text-center border-2 transition-all ${this.selectedSoil === soil.id ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 font-bold' : 'border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300'}">
                <div class="text-xs font-bold">${soil.label}</div>
                <div class="text-[10px] text-gray-400">${soil.sub}</div>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- NUMBER 1 BEST CROP CARD (HIGHEST PROFIT) -->
      ${this.renderTopCropCard(top, isHindi)}

      <!-- NUMBER 2 ALTERNATIVE CROP -->
      ${this.renderRunnerUpCard(runner, isHindi)}

      <!-- WEATHER IMPACT BOX -->
      <div class="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-3xl p-4">
        <div class="flex items-center space-x-2 text-blue-800 dark:text-blue-300 font-bold text-sm mb-2">
          <span class="text-2xl">🌦️</span>
          <span>${isHindi ? 'इस मौसम में क्या ध्यान रखें (मौसम का असर)' : 'Weather Impact on Sowing'}</span>
        </div>
        <div class="text-xs text-blue-900 dark:text-blue-200 space-y-1.5">
          <p>• <strong>तापमान:</strong> ${top.whenToGrow.idealTemp}</p>
          <p>• <strong>चेतावनी:</strong> ${top.weatherImpact.frostAlert || top.weatherImpact.rainAlert || 'मौसम सामान्य रहने पर फसल की पैदावार अच्छी होगी।'}</p>
          <p>• <strong>मौसम सलाह:</strong> बुआई के समय जमीन में पर्याप्त नमी होना बहुत जरूरी है।</p>
        </div>
      </div>
    `;
  }

  renderTopCropCard(crop, isHindi) {
    const fullSpeechText = `किसान गुरु सलाह: आपके लिए नंबर 1 फसल है ${crop.name}। मंडी में इसका भाव ${crop.rateRange} चल रहा है। एक एकड़ में लगभग ${crop.estNetProfitPerAcre} रुपये का शुद्ध मुनाफा होगा। बुआई का सही समय ${crop.sowingWindow} है। बीज की मात्रा ${crop.howToGrow.seedRate} रखें।`;

    return `
      <div class="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-800 border-2 border-green-500 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <!-- Badge -->
        <div class="flex items-center justify-between mb-3">
          <span class="px-3 py-1 bg-green-600 text-white font-extrabold text-xs rounded-full shadow">
            ${crop.profitBadge}
          </span>
          <span class="text-xs font-bold text-green-700 dark:text-green-300">
            ⏱️ ${crop.durationDays}
          </span>
        </div>

        <!-- Crop Title & Profit -->
        <div class="flex items-start justify-between mb-4">
          <div>
            <h2 class="text-2xl font-black text-gray-900 dark:text-white leading-tight">
              ${crop.name}
            </h2>
            <p class="text-xs text-gray-600 dark:text-gray-300 mt-1 font-medium">
              💡 ${crop.whyRecommended}
            </p>
          </div>
          <button onclick="window._speakCropAdvice('${encodeURIComponent(fullSpeechText)}')"
            class="flex-shrink-0 w-12 h-12 rounded-2xl bg-green-500 hover:bg-green-600 text-white flex items-center justify-center text-2xl shadow-lg active:scale-95 transition-all">
            🔊
          </button>
        </div>

        <!-- PROFIT STATS BOX -->
        <div class="grid grid-cols-2 gap-3 bg-white dark:bg-slate-900/80 p-3.5 rounded-2xl border border-green-200 dark:border-slate-700 mb-4">
          <div>
            <div class="text-[10px] font-bold text-gray-400 uppercase">💰 मंडी भाव (Rate)</div>
            <div class="text-lg font-black text-green-600 dark:text-green-400">${crop.rateRange}</div>
            <div class="text-[10px] text-gray-500">औसत रेट ₹${crop.mandiRate}</div>
          </div>
          <div class="border-l border-gray-200 dark:border-slate-700 pl-3">
            <div class="text-[10px] font-bold text-gray-400 uppercase">📈 शुद्ध मुनाफा / एकड़</div>
            <div class="text-lg font-black text-emerald-600 dark:text-emerald-400">≈ ₹${crop.estNetProfitPerAcre.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-gray-500">लागत निकाल कर</div>
          </div>
        </div>

        <!-- SECTION 1: KAB LAGAYEIN -->
        <div class="mb-4 bg-white/70 dark:bg-slate-900/50 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-700">
          <div class="text-xs font-bold text-green-800 dark:text-green-300 uppercase flex items-center space-x-1.5 mb-1.5">
            <span>📅</span>
            <span>कब लगाएं (बुआई का समय):</span>
          </div>
          <p class="text-sm font-semibold text-gray-800 dark:text-gray-200">
            ${crop.sowingWindow}
          </p>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
            <strong>उन्नत किस्में:</strong> ${crop.bestVarieties}
          </p>
          ${crop.whenToGrow.warningLate ? `<p class="text-xs text-amber-600 dark:text-amber-400 mt-1">⚠️ ${crop.whenToGrow.warningLate}</p>` : ''}
        </div>

        <!-- SECTION 2: KAISE LAGAYEIN -->
        <div class="mb-4 bg-white/70 dark:bg-slate-900/50 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-700">
          <div class="text-xs font-bold text-green-800 dark:text-green-300 uppercase flex items-center space-x-1.5 mb-2">
            <span>🚜</span>
            <span>कैसे लगाएं (खेती का तरीका):</span>
          </div>
          <div class="space-y-2 text-xs text-gray-700 dark:text-gray-200">
            <div class="flex items-start space-x-2">
              <span class="font-bold text-green-600">1.</span>
              <div><strong>खेत की तैयारी:</strong> ${crop.howToGrow.landPrep}</div>
            </div>
            <div class="flex items-start space-x-2">
              <span class="font-bold text-green-600">2.</span>
              <div><strong>बीज की मात्रा:</strong> ${crop.howToGrow.seedRate} (${crop.howToGrow.spacing})</div>
            </div>
            <div class="flex items-start space-x-2">
              <span class="font-bold text-green-600">3.</span>
              <div><strong>खाद का हिसाब:</strong> ${crop.howToGrow.fertilizer}</div>
            </div>
            <div class="flex items-start space-x-2">
              <span class="font-bold text-green-600">4.</span>
              <div><strong>सिंचाई (पानी):</strong> ${crop.howToGrow.irrigation}</div>
            </div>
          </div>
        </div>

        <!-- ACTION BUTTON -->
        <button onclick="window._speakCropAdvice('${encodeURIComponent(fullSpeechText)}')"
          class="w-full py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-black text-sm shadow-md hover:shadow-lg flex items-center justify-center space-x-2 active:scale-98 transition-all">
          <span>🔊</span>
          <span>पूरी सलाह बोलकर सुनो</span>
        </button>
      </div>
    `;
  }

  renderRunnerUpCard(crop, isHindi) {
    if (!crop) return '';
    const isExpanded = this.expandedCropId === crop.id;

    return `
      <div class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-3xl p-4 shadow-sm">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-bold text-gray-500 uppercase">🥈 दूसरा अच्छा विकल्प</span>
          <span class="text-xs font-bold text-green-600">मुनाफा: ≈ ₹${crop.estNetProfitPerAcre.toLocaleString('en-IN')}/एकड़</span>
        </div>
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-lg font-bold text-gray-800 dark:text-white">${crop.name}</h3>
            <p class="text-xs text-gray-500">मंडी भाव: ${crop.rateRange} • समय: ${crop.durationDays}</p>
          </div>
          <button onclick="window._toggleExpandCrop('${crop.id}')"
            class="px-3 py-1.5 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold">
            ${isExpanded ? 'कम देखें ▲' : 'तरीका देखें ▼'}
          </button>
        </div>

        ${isExpanded ? `
          <div class="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 space-y-2 text-xs text-gray-700 dark:text-gray-300 animate-fade-in">
            <p><strong>📅 कब लगाएं:</strong> ${crop.sowingWindow}</p>
            <p><strong>🌾 किस्में:</strong> ${crop.bestVarieties}</p>
            <p><strong>🚜 खाद व बीज:</strong> ${crop.howToGrow.fertilizer} (${crop.howToGrow.seedRate})</p>
            <p><strong>💧 पानी:</strong> ${crop.howToGrow.irrigation}</p>
            <button onclick="window._speakCropAdvice('${encodeURIComponent(`दूसरा विकल्प है ${crop.name}। मंडी भाव ${crop.rateRange} है। बुआई ${crop.sowingWindow} में करें।`)}')"
              class="w-full py-2 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-bold rounded-xl text-xs mt-2">
              🔊 बोलकर सुनो
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  renderMarketRatesView(isHindi) {
    const sortedCrops = CropProfitEngine.getCropsSortedByRate();

    return `
      <div class="space-y-3">
        <div class="bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-2xl p-3 text-xs text-amber-800 dark:text-amber-200">
          💡 <strong>रेट के हिसाब से खेती:</strong> जिस फसल का मंडी भाव और मुनाफा सबसे ज्यादा है, वो सबसे ऊपर है। इसे देखकर ही फसल चुनें!
        </div>

        <div class="space-y-2.5">
          ${sortedCrops.map((c, index) => `
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-3.5 border border-gray-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-8 h-8 rounded-full ${index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-slate-400' : 'bg-green-600'} text-white font-black text-xs flex items-center justify-center flex-shrink-0">
                  #${index + 1}
                </div>
                <div>
                  <div class="text-sm font-bold text-gray-800 dark:text-white">${c.name}</div>
                  <div class="text-[10px] text-gray-400">${c.seasonHindi} • ${c.durationDays}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm font-black text-green-600 dark:text-green-400">${c.rateRange}</div>
                <div class="text-[10px] font-semibold text-emerald-600">मुनाफा: ≈ ₹${c.estNetProfitPerAcre.toLocaleString('en-IN')}/एकड़</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  bindHandlers() {
    window._advisorTab = (tab) => {
      this.activeTab = tab;
      this.render();
    };

    window._setSeason = (season) => {
      this.selectedSeason = season;
      this.calculateRecommendation();
      this.render();
    };

    window._setWater = (water) => {
      this.selectedWater = water;
      this.calculateRecommendation();
      this.render();
    };

    window._setSoil = (soil) => {
      this.selectedSoil = soil;
      this.calculateRecommendation();
      this.render();
    };

    window._toggleExpandCrop = (cropId) => {
      this.expandedCropId = this.expandedCropId === cropId ? null : cropId;
      this.render();
    };

    window._speakCropAdvice = (encodedText) => {
      this.speak(decodeURIComponent(encodedText));
    };
  }

  update(state) {
    this.render();
  }
}
