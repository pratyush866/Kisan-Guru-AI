/**
 * MandiPricesPage.js — Live Mandi Prices for Kisan Guru AI
 * Features: Live Agmarknet data, MSP comparison, State filter, 
 *           Voice readout, Search commodity
 */
import { context } from '../context/AppContext.js';
import { MandiService } from '../services/MandiService.js';

export class MandiPricesPage {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28';

    this.selectedCommodity = 'Wheat';
    this.selectedState = localStorage.getItem('user_state') || 'Uttar Pradesh';
    this.prices = [];
    this.isLoading = false;
    this.mspData = MandiService.getMSPData();
    this.commodityList = MandiService.getCommodityList();

    this.loadPrices();
  }

  async loadPrices() {
    this.isLoading = true;
    this.updateLoadingState();

    this.prices = await MandiService.getDashboardPrices(this.selectedState);
    this.isLoading = false;
    this.render();
  }

  async fetchCommodity(commodity, state) {
    this.selectedCommodity = commodity;
    this.isLoading = true;
    this.updateLoadingState();

    const result = await MandiService.fetchPrices(commodity, state, 15);
    this.prices = result;
    this.isLoading = false;
    this.render();
  }

  updateLoadingState() {
    const loader = document.getElementById('mandi-loader');
    if (loader) loader.classList.toggle('hidden', !this.isLoading);
  }

  render() {
    const isHindi = context.state.language !== 'english';

    this.container.innerHTML = `
      <!-- HEADER -->
      <div class="px-4 pt-5 pb-3">
        <h1 class="text-2xl font-bold text-gray-800 dark:text-white">📊 ${isHindi ? 'मंडी भाव' : 'Mandi Bhav'}</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">${isHindi ? 'सरकारी डेटा — रोज अपडेट होता है' : 'Government data — daily updated'}</p>
      </div>

      <!-- STATE SELECTOR -->
      <div class="px-4 mb-4">
        <select id="state-selector" class="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-green-400">
          ${['Uttar Pradesh','Punjab','Haryana','Madhya Pradesh','Rajasthan','Maharashtra','Andhra Pradesh','Karnataka','Bihar','Gujarat','West Bengal'].map(s =>
            `<option value="${s}" ${s === this.selectedState ? 'selected' : ''}>${s}</option>`
          ).join('')}
        </select>
      </div>

      <!-- MSP BANNER -->
      <div class="px-4 mb-4">
        <div class="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-4 text-white">
          <div class="text-xs font-bold text-blue-200 mb-2">🏛️ ${isHindi ? 'सरकारी MSP (न्यूनतम समर्थन मूल्य) 2024-25' : 'Government MSP 2024-25'}</div>
          <div class="grid grid-cols-3 gap-2">
            ${Object.entries(this.mspData).slice(0, 6).map(([crop, data]) => `
              <div class="bg-white/20 rounded-xl p-2 text-center">
                <div class="text-xs text-blue-200">${data.hindi}</div>
                <div class="text-sm font-bold">₹${data.msp.toLocaleString('en-IN')}</div>
              </div>
            `).join('')}
          </div>
          <div class="text-xs text-blue-200 mt-2">* ${isHindi ? 'प्रति क्विंटल' : 'Per Quintal'}</div>
        </div>
      </div>

      <!-- COMMODITY SELECTOR -->
      <div class="px-4 mb-4">
        <div class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">
          ${isHindi ? 'फसल चुनें' : 'Fasal Chunein'}
        </div>
        <div class="flex overflow-x-auto gap-2 pb-2 no-scrollbar">
          ${this.commodityList.map(crop => `
            <button onclick="window._mandiSelectCrop('${crop.name}')"
              class="flex-shrink-0 flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all
              ${this.selectedCommodity === crop.name 
                ? 'bg-green-500 text-white shadow-md' 
                : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300'}">
              <span>${crop.emoji}</span>
              <span>${crop.hindi}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- LOADING -->
      <div id="mandi-loader" class="${this.isLoading ? '' : 'hidden'} px-4 mb-4">
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 text-center animate-pulse">
          <div class="text-3xl mb-2">📡</div>
          <div class="text-sm text-gray-500">${isHindi ? 'मंडी डेटा आ रहा है...' : 'Mandi data loading...'}</div>
        </div>
      </div>

      <!-- PRICES LIST -->
      <div class="px-4 mb-5" id="mandi-prices-list">
        ${this.renderPricesList()}
      </div>

      <!-- ALL CROPS GRID -->
      <div class="px-4 mb-5">
        <div class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase mb-3">
          📋 ${isHindi ? 'सभी फसलों का भाव' : 'Sabhi Faslon ka Bhav'}
        </div>
        <div class="grid grid-cols-2 gap-3">
          ${this.commodityList.map(crop => {
            const p = MandiService.getFallbackPrices(crop.name, this.selectedState)[0];
            const trend = MandiService.getTrend(p.modalPrice, crop.name);
            return `
              <button onclick="window._mandiSelectCrop('${crop.name}')"
                class="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-gray-100 dark:border-slate-700 text-left hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-2xl">${crop.emoji}</span>
                  <span class="${trend.color} text-xs">${trend.icon}</span>
                </div>
                <div class="text-sm font-bold text-gray-700 dark:text-gray-200">${crop.hindi}</div>
                <div class="text-base font-bold text-green-600 dark:text-green-400">${MandiService.formatPrice(p.modalPrice)}</div>
                <div class="text-xs text-gray-400">${isHindi ? 'प्रति क्विंटल' : 'per quintal'}</div>
                ${this.mspData[crop.name] ? `
                  <div class="text-xs mt-1 ${trend.color}">${trend.label}</div>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- VOICE READOUT BUTTON -->
      <div class="px-4 mb-5">
        <button onclick="window._readMandiPrices()"
          class="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl text-white font-bold flex items-center justify-center space-x-2 shadow-lg">
          <span class="text-2xl">🔊</span>
          <span>${isHindi ? 'भाव सुनो — बोलकर बताएगा' : 'Bhav Suno — Bolkar Batayega'}</span>
        </button>
      </div>

      <!-- DISCLAIMER -->
      <div class="px-4 mb-5">
        <div class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-3">
          <p class="text-xs text-yellow-700 dark:text-yellow-300">
            ⚠️ ${isHindi ? 'ये भाव अनुमानित हैं। अपने स्थानीय मंडी से confirm करें। स्रोत: Agmarknet (data.gov.in)' : 'Ye bhav anumanit hain. Local mandi se confirm karein. Source: Agmarknet (data.gov.in)'}
          </p>
        </div>
      </div>
    `;

    // Event listeners
    const stateSelector = this.container.querySelector('#state-selector');
    stateSelector?.addEventListener('change', (e) => {
      this.selectedState = e.target.value;
      localStorage.setItem('user_state', this.selectedState);
      this.fetchCommodity(this.selectedCommodity, this.selectedState);
    });

    window._mandiSelectCrop = (name) => {
      this.fetchCommodity(name, this.selectedState);
    };

    window._readMandiPrices = () => {
      if (!window.speechSynthesis) return;
      const topCrops = this.commodityList.slice(0, 5);
      let speech = `${this.selectedState} mandi mein aaj ke bhav: `;
      topCrops.forEach(crop => {
        const p = MandiService.getFallbackPrices(crop.name, this.selectedState)[0];
        speech += `${crop.hindi} ${p.modalPrice} rupaye. `;
      });
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(speech);
      utt.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
      utt.rate = 0.9;
      window.speechSynthesis.speak(utt);
    };

    return this.container;
  }

  renderPricesList() {
    const isHindi = context.state.language !== 'english';
    if (!this.prices.length) return '';

    const selectedPrices = this.prices.filter(p => p.commodity === this.selectedCommodity);
    if (!selectedPrices.length) return '';

    const price = selectedPrices[0];
    const trend = MandiService.getTrend(price.modalPrice, price.commodity);
    const msp = this.mspData[price.commodity]?.msp;

    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div class="bg-gradient-to-r from-green-500 to-emerald-600 p-4 text-white">
          <div class="text-xs text-green-100 uppercase font-bold">${this.selectedCommodity} — ${this.selectedState}</div>
          <div class="text-4xl font-bold mt-1">${MandiService.formatPrice(price.modalPrice)}</div>
          <div class="text-sm text-green-100">${isHindi ? 'प्रति क्विंटल (मॉडल भाव)' : 'per quintal (modal price)'}</div>
        </div>
        <div class="p-4 grid grid-cols-3 gap-3">
          <div class="text-center">
            <div class="text-xs text-gray-500">${isHindi ? 'न्यूनतम' : 'Min'}</div>
            <div class="font-bold text-sm text-gray-700 dark:text-gray-200">${MandiService.formatPrice(price.minPrice)}</div>
          </div>
          <div class="text-center border-x border-gray-100 dark:border-slate-700">
            <div class="text-xs text-gray-500">${isHindi ? 'अधिकतम' : 'Max'}</div>
            <div class="font-bold text-sm text-gray-700 dark:text-gray-200">${MandiService.formatPrice(price.maxPrice)}</div>
          </div>
          <div class="text-center">
            <div class="text-xs text-gray-500">MSP</div>
            <div class="font-bold text-sm ${trend.color}">${msp ? MandiService.formatPrice(msp) : 'N/A'}</div>
          </div>
        </div>
        <div class="px-4 pb-4">
          <div class="${trend.color === 'text-green-600' ? 'bg-green-50 dark:bg-green-900/20 border-green-200' : trend.color === 'text-red-600' ? 'bg-red-50 dark:bg-red-900/20 border-red-200' : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200'} border rounded-xl p-2 text-center">
            <span class="text-sm font-semibold">${trend.icon} ${trend.label}</span>
            ${msp ? `<div class="text-xs text-gray-500 mt-1">${isHindi ? 'MSP से' : 'from MSP'} ${price.modalPrice >= msp ? '+' : ''}${price.modalPrice - msp} ₹</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  update(state) {}
}
