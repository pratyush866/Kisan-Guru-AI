/**
 * GovernmentSchemes.js — Government Agricultural Schemes for Kisan Guru AI
 * Features: PM-KISAN, PM-KUSUM, KCC, e-NAM, one-click apply links,
 *           eligibility checker, voice readout
 */
import { context } from '../context/AppContext.js';

export class GovernmentSchemes {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28';
    this.activeScheme = null;
    this.searchQuery = '';
  }

  getSchemes() {
    const isHindi = context.state.language !== 'english';
    return [
      {
        id: 'pmkisan',
        emoji: '💰',
        name: 'PM-KISAN',
        hindi: 'प्रधानमंत्री किसान सम्मान निधि',
        benefit: isHindi ? '₹6,000 सालाना — 3 किस्तों में सीधे खाते में' : '₹6,000 per year — 3 installments directly to bank',
        eligibility: isHindi ? '2 हेक्टेयर से कम जमीन वाले किसान' : 'Farmers with less than 2 hectares land',
        documents: isHindi ? ['आधार कार्ड', 'बैंक पासबुक', 'जमीन के कागजात (खतौनी)', 'मोबाइल नंबर'] : ['Aadhaar Card', 'Bank Passbook', 'Land Papers (Khatauni)', 'Mobile Number'],
        applyUrl: 'https://pmkisan.gov.in',
        checkStatusUrl: 'https://pmkisan.gov.in/BeneficiaryStatus_New.aspx',
        color: 'from-green-500 to-emerald-600',
        textColor: 'text-green-700',
        bgColor: 'bg-green-50 dark:bg-green-900/20',
        borderColor: 'border-green-300',
        badge: isHindi ? 'सबसे लोकप्रिय' : 'Most Popular',
        badgeColor: 'bg-green-500',
        helpline: '155261'
      },
      {
        id: 'pmkusum',
        emoji: '☀️',
        name: 'PM-KUSUM',
        hindi: 'प्रधानमंत्री कुसुम योजना',
        benefit: isHindi ? 'सोलर पंप लगाने पर 90% सब्सिडी — 5 साल मुफ्त बिजली' : '90% subsidy on solar pump — 5 years free electricity',
        eligibility: isHindi ? 'सभी किसान जिनके पास कृषि भूमि है' : 'All farmers with agricultural land',
        documents: isHindi ? ['आधार कार्ड', 'जमीन के कागजात', 'बिजली बिल', 'बैंक खाता'] : ['Aadhaar Card', 'Land Papers', 'Electricity Bill', 'Bank Account'],
        applyUrl: 'https://pmkusum.mnre.gov.in',
        checkStatusUrl: 'https://pmkusum.mnre.gov.in',
        color: 'from-yellow-500 to-orange-600',
        textColor: 'text-yellow-700',
        bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
        borderColor: 'border-yellow-300',
        badge: isHindi ? '90% सब्सिडी' : '90% Subsidy',
        badgeColor: 'bg-yellow-500',
        helpline: '1800-180-3333'
      },
      {
        id: 'kcc',
        emoji: '💳',
        name: 'KCC',
        hindi: 'किसान क्रेडिट कार्ड',
        benefit: isHindi ? '₹3 लाख तक loan सिर्फ 4% ब्याज पर' : '₹3 lakh loan at only 4% interest rate',
        eligibility: isHindi ? 'सभी किसान, बटाईदार और मछुआरे भी' : 'All farmers, tenant farmers, fishermen too',
        documents: isHindi ? ['आधार कार्ड', 'पैन कार्ड', 'जमीन के कागजात', '2 पासपोर्ट फोटो', 'बैंक खाता'] : ['Aadhaar Card', 'PAN Card', 'Land Papers', '2 Passport Photos', 'Bank Account'],
        applyUrl: 'https://www.pmkisan.gov.in/kcc.aspx',
        checkStatusUrl: 'https://sbi.co.in/web/agri-rural/agriculture-banking/crop-loan/kisan-credit-card',
        color: 'from-blue-500 to-indigo-600',
        textColor: 'text-blue-700',
        bgColor: 'bg-blue-50 dark:bg-blue-900/20',
        borderColor: 'border-blue-300',
        badge: isHindi ? 'सिर्फ 4% ब्याज' : 'Only 4% Interest',
        badgeColor: 'bg-blue-500',
        helpline: '1800-11-0001'
      },
      {
        id: 'pmfby',
        emoji: '🛡️',
        name: 'PM-FBY',
        hindi: 'प्रधानमंत्री फसल बीमा योजना',
        benefit: isHindi ? 'फसल नष्ट होने पर मुआवजा — सिर्फ 1.5-2% premium' : 'Compensation for crop loss — only 1.5-2% premium',
        eligibility: isHindi ? 'सभी किसान — KCC वालों के लिए अनिवार्य' : 'All farmers — mandatory for KCC holders',
        documents: isHindi ? ['आधार कार्ड', 'बुआई प्रमाण पत्र', 'बैंक खाता', 'जमीन के कागजात'] : ['Aadhaar Card', 'Sowing Certificate', 'Bank Account', 'Land Papers'],
        applyUrl: 'https://pmfby.gov.in',
        checkStatusUrl: 'https://pmfby.gov.in/beneficiarystatus',
        color: 'from-purple-500 to-violet-600',
        textColor: 'text-purple-700',
        bgColor: 'bg-purple-50 dark:bg-purple-900/20',
        borderColor: 'border-purple-300',
        badge: isHindi ? 'फसल बीमा' : 'Crop Insurance',
        badgeColor: 'bg-purple-500',
        helpline: '1800-200-7710'
      },
      {
        id: 'enam',
        emoji: '📱',
        name: 'e-NAM',
        hindi: 'राष्ट्रीय कृषि बाजार',
        benefit: isHindi ? 'मंडी जाए बिना online अपनी फसल बेचें — ज्यादा कीमत मिलेगी' : 'Sell crops online without going to mandi — better prices',
        eligibility: isHindi ? 'सभी किसान जिनके पास smartphone है' : 'All farmers with a smartphone',
        documents: isHindi ? ['आधार कार्ड', 'बैंक खाता', 'मोबाइल नंबर'] : ['Aadhaar Card', 'Bank Account', 'Mobile Number'],
        applyUrl: 'https://enam.gov.in',
        checkStatusUrl: 'https://enam.gov.in/web/registration/sign-up',
        color: 'from-teal-500 to-cyan-600',
        textColor: 'text-teal-700',
        bgColor: 'bg-teal-50 dark:bg-teal-900/20',
        borderColor: 'border-teal-300',
        badge: isHindi ? 'Online बेचो' : 'Sell Online',
        badgeColor: 'bg-teal-500',
        helpline: '1800-270-0224'
      },
      {
        id: 'mgnrega',
        emoji: '👷',
        name: 'MGNREGA',
        hindi: 'मनरेगा — गारंटीड काम',
        benefit: isHindi ? 'साल में 100 दिन काम की गारंटी — ₹230-₹363/दिन (राज्य अनुसार)' : '100 days work guarantee — ₹230-₹363/day (state-wise)',
        eligibility: isHindi ? 'ग्रामीण परिवार — 18 साल से ऊपर' : 'Rural households — above 18 years',
        documents: isHindi ? ['आधार कार्ड', 'जॉब कार्ड (ग्राम पंचायत से)', 'बैंक खाता'] : ['Aadhaar Card', 'Job Card (from Gram Panchayat)', 'Bank Account'],
        applyUrl: 'https://nrega.nic.in',
        checkStatusUrl: 'https://nrega.nic.in/MGNREGA_new/Nrega_Account.aspx',
        color: 'from-orange-500 to-red-600',
        textColor: 'text-orange-700',
        bgColor: 'bg-orange-50 dark:bg-orange-900/20',
        borderColor: 'border-orange-300',
        badge: isHindi ? '100 दिन काम' : '100 Days Work',
        badgeColor: 'bg-orange-500',
        helpline: '1800-111-555'
      },
      {
        id: 'atma',
        emoji: '📚',
        name: 'ATMA',
        hindi: 'कृषि प्रौद्योगिकी प्रबंधन एजेंसी',
        benefit: isHindi ? 'मुफ्त कृषि प्रशिक्षण, बीज, और सरकारी सलाह' : 'Free agricultural training, seeds, and expert advice',
        eligibility: isHindi ? 'सभी किसान और उनके परिवार' : 'All farmers and their families',
        documents: isHindi ? ['आधार कार्ड', 'किसान पंजीकरण (KVK से)'] : ['Aadhaar Card', 'Farmer Registration (from KVK)'],
        applyUrl: 'https://extensionreforms.dacnet.nic.in',
        checkStatusUrl: 'https://mkisan.gov.in',
        color: 'from-lime-500 to-green-600',
        textColor: 'text-lime-700',
        bgColor: 'bg-lime-50 dark:bg-lime-900/20',
        borderColor: 'border-lime-300',
        badge: isHindi ? 'मुफ्त Training' : 'Free Training',
        badgeColor: 'bg-lime-500',
        helpline: '1551'
      }
    ];
  }

  render() {
    const isHindi = context.state.language !== 'english';
    const schemes = this.getSchemes();

    this.container.innerHTML = `
      <!-- HEADER -->
      <div class="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-5 text-white mb-4">
        <h1 class="text-xl font-bold">🏛️ ${isHindi ? 'सरकारी योजनाएं' : 'Sarkari Yojnaein'}</h1>
        <p class="text-sm text-blue-100 mt-1">
          ${isHindi ? 'सभी योजनाएं मुफ्त हैं — किसी दलाल को पैसे मत दो' : 'Sabhi yojanaein muft hain — kisi dalal ko paise mat do'}
        </p>
        <div class="mt-3 bg-white/20 rounded-xl px-3 py-2 text-sm font-bold text-white flex items-center space-x-2">
          <span>⚠️</span>
          <span>${isHindi ? 'सरकारी वेबसाइट पर खुद करें — कोई भी दलाल नहीं चाहिए' : 'Sarkari website par khud karein — koi dalal nahi chahiye'}</span>
        </div>
      </div>

      <!-- QUICK ELIGIBILITY CHECK -->
      <div class="px-4 mb-5">
        <div class="bg-green-50 dark:bg-green-900/20 border border-green-300 rounded-2xl p-4">
          <div class="font-bold text-green-700 dark:text-green-300 text-sm mb-3">
            ✅ ${isHindi ? 'आप किन योजनाओं के लिए eligible हैं?' : 'Aap kin yojanaon ke liye eligible hain?'}
          </div>
          <div class="grid grid-cols-3 gap-2 mb-3">
            <div class="text-center">
              <div class="text-xs text-gray-500 mb-1">${isHindi ? 'जमीन (हेक्टेयर)' : 'Land (Hectare)'}</div>
              <input type="number" id="land-input" placeholder="2" value="1"
                class="w-full text-sm text-center px-2 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-400">
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-500 mb-1">${isHindi ? 'उम्र' : 'Age'}</div>
              <input type="number" id="age-input" placeholder="35" value="35"
                class="w-full text-sm text-center px-2 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-400">
            </div>
            <div class="text-center">
              <div class="text-xs text-gray-500 mb-1">${isHindi ? 'Smart phone' : 'Smart Phone'}</div>
              <select id="phone-input"
                class="w-full text-xs text-center px-1 py-2 border border-gray-200 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 dark:text-white focus:outline-none">
                <option value="yes">${isHindi ? 'हां' : 'Yes'}</option>
                <option value="no">${isHindi ? 'नहीं' : 'No'}</option>
              </select>
            </div>
          </div>
          <button onclick="window._checkEligibility()"
            class="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm">
            🔍 ${isHindi ? 'योजनाएं देखें' : 'Yojanaein Dekho'}
          </button>
          <div id="eligibility-result" class="mt-3 hidden"></div>
        </div>
      </div>

      <!-- SCHEMES LIST -->
      <div class="px-4 space-y-4">
        ${schemes.map(scheme => this.renderSchemeCard(scheme)).join('')}
      </div>

      <!-- HELPLINE -->
      <div class="px-4 mt-5 mb-5">
        <div class="bg-gray-50 dark:bg-slate-800 rounded-2xl p-4 border border-gray-200 dark:border-slate-700">
          <div class="font-bold text-gray-700 dark:text-gray-200 mb-3">📞 ${isHindi ? 'सहायता नंबर' : 'Helpline Numbers'}</div>
          <div class="space-y-2">
            ${[
              { label: 'Kisan Call Center', num: '1800-180-1551', emoji: '📞' },
              { label: 'PM-KISAN Helpline', num: '155261', emoji: '💰' },
              { label: 'Krishi Vigyan Kendra (KVK)', num: '1800-425-1556', emoji: '🌾' },
              { label: 'Soil Health Card', num: '1800-180-1551', emoji: '🌱' }
            ].map(h => `
              <a href="tel:${h.num}"
                class="flex items-center justify-between p-2 bg-white dark:bg-slate-700 rounded-xl border border-gray-100 dark:border-slate-600 hover:bg-green-50 transition-all">
                <div class="flex items-center space-x-2">
                  <span class="text-xl">${h.emoji}</span>
                  <span class="text-sm text-gray-700 dark:text-gray-200">${h.label}</span>
                </div>
                <div class="font-bold text-green-600 dark:text-green-400 text-sm">${h.num}</div>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Event handlers
    window._checkEligibility = () => {
      const land = parseFloat(document.getElementById('land-input')?.value) || 0;
      const age = parseInt(document.getElementById('age-input')?.value) || 0;
      const hasPhone = document.getElementById('phone-input')?.value === 'yes';

      const eligible = [];
      if (land <= 2) eligible.push('PM-KISAN');
      if (land > 0) eligible.push('PM-KUSUM', 'KCC', 'PM-FBY');
      if (age >= 18) eligible.push('MGNREGA');
      if (hasPhone) eligible.push('e-NAM');
      eligible.push('ATMA');

      const result = document.getElementById('eligibility-result');
      if (result) {
        result.classList.remove('hidden');
        result.innerHTML = `
          <div class="bg-green-100 dark:bg-green-900/30 border border-green-300 rounded-xl p-3">
            <div class="text-sm font-bold text-green-700 dark:text-green-300 mb-2">
              ✅ ${isHindi ? `आप ${eligible.length} योजनाओं के लिए eligible हैं:` : `You are eligible for ${eligible.length} schemes:`}
            </div>
            <div class="flex flex-wrap gap-2">
              ${eligible.map(e => `<span class="px-2 py-1 bg-green-500 text-white rounded-lg text-xs font-bold">${e}</span>`).join('')}
            </div>
          </div>
        `;
      }
    };

    window._openScheme = (url) => window.open(url, '_blank');
    window._speakScheme = (name, benefit) => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const text = `${name}. ${benefit}`;
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
        utt.rate = 0.9;
        window.speechSynthesis.speak(utt);
      }
    };

    return this.container;
  }

  renderSchemeCard(scheme) {
    const isHindi = context.state.language !== 'english';
    return `
      <div class="${scheme.bgColor} border ${scheme.borderColor} rounded-3xl overflow-hidden">
        <!-- Card Header -->
        <div class="bg-gradient-to-r ${scheme.color} p-4 text-white">
          <div class="flex items-center justify-between mb-1">
            <div class="flex items-center space-x-2">
              <span class="text-3xl">${scheme.emoji}</span>
              <div>
                <div class="font-bold text-lg">${scheme.name}</div>
                <div class="text-xs text-white/80">${scheme.hindi}</div>
              </div>
            </div>
            <span class="text-xs font-bold bg-white/20 px-2 py-1 rounded-full">${scheme.badge}</span>
          </div>
        </div>

        <!-- Card Body -->
        <div class="p-4">
          <!-- Benefit -->
          <div class="mb-3">
            <div class="text-xs font-bold ${scheme.textColor} uppercase mb-1">💎 ${isHindi ? 'फायदा' : 'Benefit'}</div>
            <div class="text-sm font-semibold text-gray-700 dark:text-gray-200">${scheme.benefit}</div>
          </div>

          <!-- Eligibility -->
          <div class="mb-3">
            <div class="text-xs font-bold ${scheme.textColor} uppercase mb-1">✅ ${isHindi ? 'कौन apply कर सकता है' : 'Who can apply'}</div>
            <div class="text-sm text-gray-600 dark:text-gray-300">${scheme.eligibility}</div>
          </div>

          <!-- Documents needed -->
          <div class="mb-4">
            <div class="text-xs font-bold ${scheme.textColor} uppercase mb-1">📋 ${isHindi ? 'जरूरी कागजात' : 'Documents Needed'}</div>
            <div class="flex flex-wrap gap-1">
              ${scheme.documents.map(d => `
                <span class="text-xs bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 px-2 py-0.5 rounded-full text-gray-600 dark:text-gray-300">${d}</span>
              `).join('')}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="grid grid-cols-3 gap-2">
            <a href="${scheme.applyUrl}" target="_blank"
              class="col-span-2 py-3 bg-gradient-to-r ${scheme.color} text-white rounded-xl font-bold text-sm text-center shadow-sm hover:shadow-md transition-all active:scale-99">
              🚀 ${isHindi ? 'Apply करें' : 'Apply Karein'}
            </a>
            <button onclick="window._speakScheme('${scheme.name}', \`${scheme.benefit.replace(/`/g, '')}\`)"
              class="py-3 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl ${scheme.textColor} font-bold text-sm hover:bg-gray-50 transition-all active:scale-99">
              🔊
            </button>
          </div>

          <!-- Helpline -->
          <a href="tel:${scheme.helpline}" class="mt-2 flex items-center space-x-1 text-xs ${scheme.textColor} justify-center">
            <span>📞</span>
            <span>${isHindi ? 'Helpline:' : 'Helpline:'} <strong>${scheme.helpline}</strong></span>
          </a>
        </div>
      </div>
    `;
  }

  update(state) {}
}
