/**
 * DeepTechRozgarHub.js — Interactive UI for World-First Deep-Tech & Rural Rozgar
 * Sub-tabs:
 * 1. 🌍 Global Export & Jobs (Farm-to-Dubai/USA + QR Passport + High-Tech Jobs)
 * 2. 🌱 Carbon Credit कमाई (No-Lab Carbon Scanner + Free Bonus Cash)
 * 3. 🛰️ Satellite Digital Twin & Drone Dispatch (Zero-Sensor 14-Day Prediction)
 */
import { context } from '../context/AppContext.js';
import { DeepTechWealthEngine } from '../services/DeepTechWealthEngine.js';

export class DeepTechRozgarHub {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28 animate-fade-in';

    this.subTab = 'export'; // 'export' | 'carbon' | 'twin' | 'jobs'

    // Export state
    this.selectedCrop = 'turmeric';
    this.exportAcres = 2;
    this.exportResult = DeepTechWealthEngine.runExportGradeSimulation(this.selectedCrop, this.exportAcres);

    // Carbon state
    this.carbonInputs = {
      acres: 2,
      noTill: true,
      organicCompost: true,
      agroforestry: false,
      dripIrrigation: true
    };
    this.carbonResult = DeepTechWealthEngine.calculateCarbonCredits(this.carbonInputs);

    // Digital Twin state
    this.twinData = DeepTechWealthEngine.generateDigitalTwinGrid();
    this.selectedZone = this.twinData.zones.find(z => z.status === 'critical') || this.twinData.zones[6];
    this.droneDispatched = false;

    // Youth Job Registration state
    this.registeredRole = localStorage.getItem('kisan_tech_rozgar_role') || null;
  }

  speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text.replace(/[*#₹]/g, ' '));
    utt.lang = 'hi-IN';
    utt.rate = 0.9;
    window.speechSynthesis.speak(utt);
  }

  render() {
    this.container.innerHTML = `
      <!-- HERO HEADER -->
      <div class="bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-900 text-white px-4 py-5 shadow-xl">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center space-x-2.5">
            <div class="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl">
              🚀
            </div>
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">
                World-First Deep-Tech OS
              </div>
              <h1 class="text-lg font-black leading-tight">
                ग्लोबल कमाई व हाई-टेक रोजगार
              </h1>
            </div>
          </div>
          <button onclick="window._dtSpeakOverview()"
            class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl">
            🔊
          </button>
        </div>
        <p class="text-xs text-slate-300">
          गांव से सीधे विदेश एक्सपोर्ट • हवा/मिट्टी से कार्बन कमाई • बिना सेंसर सैटेलाइट व ड्रोन जॉब्स
        </p>

        <!-- SUB-TAB NAVIGATION -->
        <div class="grid grid-cols-4 gap-1.5 bg-black/30 p-1 rounded-2xl mt-4">
          ${[
            { id: 'export', emoji: '🌍', label: 'विदेश एक्सपोर्ट' },
            { id: 'carbon', emoji: '🌱', label: 'कार्बन कमाई' },
            { id: 'twin', emoji: '🛰️', label: 'सैटेलाइट/ड्रोन' },
            { id: 'jobs', emoji: '💼', label: 'टेक रोजगार' }
          ].map(t => `
            <button onclick="window._dtTab('${t.id}')"
              class="py-2 px-1 rounded-xl text-center transition-all ${this.subTab === t.id ? 'bg-emerald-500 text-white font-black shadow' : 'text-slate-300 hover:bg-white/10'}">
              <div class="text-base leading-none">${t.emoji}</div>
              <div class="text-[10px] mt-1 font-bold truncate">${t.label}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- TAB BODY -->
      <div class="px-4 py-4 space-y-4">
        ${this.subTab === 'export' ? this.renderExportTab() : ''}
        ${this.subTab === 'carbon' ? this.renderCarbonTab() : ''}
        ${this.subTab === 'twin' ? this.renderTwinTab() : ''}
        ${this.subTab === 'jobs' ? this.renderJobsTab() : ''}
      </div>
    `;

    this.bindEvents();
    return this.container;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 1: GLOBAL EXPORT CLUSTER & AI GRADER
  // ══════════════════════════════════════════════════════════════════
  renderExportTab() {
    const r = this.exportResult;
    const c = r.cluster;

    return `
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-slate-700 space-y-3">
        <div class="text-xs font-bold text-gray-500 uppercase">1. एक्सपोर्ट फसल चुनें (गांव से सीधे विदेश):</div>
        <div class="grid grid-cols-2 gap-2">
          ${Object.values(DeepTechWealthEngine.EXPORT_CLUSTERS).map(item => `
            <button onclick="window._dtSelectExportCrop('${item.id}')"
              class="p-2.5 rounded-2xl border-2 text-left transition-all flex items-center space-x-2 ${this.selectedCrop === item.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 font-bold' : 'border-gray-200 dark:border-slate-700'}">
              <span class="text-2xl">${item.emoji}</span>
              <div>
                <div class="text-xs font-bold text-gray-800 dark:text-white">${item.name}</div>
                <div class="text-[10px] text-emerald-600 font-semibold">विदेश रेट: ₹${item.exportRatePerKg}/kg</div>
              </div>
            </button>
          `).join('')}
        </div>

        <div class="flex items-center justify-between pt-2">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">आपकी जमीन (एकड़):</span>
          <div class="flex items-center space-x-2">
            ${[1, 2, 5, 10].map(a => `
              <button onclick="window._dtSetExportAcres(${a})"
                class="px-3 py-1 rounded-xl text-xs font-bold ${this.exportAcres === a ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200'}">
                ${a} एकड़
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- LOCAL VS GLOBAL COMPARISON -->
      <div class="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-3xl p-5 text-white shadow-xl">
        <div class="flex items-center justify-between mb-3">
          <span class="px-3 py-1 bg-white/20 rounded-full text-xs font-extrabold">
            🚀 ${r.multiplier}x ज्यादा कमाई (बिना बिचौलिये के)
          </span>
          <span class="text-xs text-emerald-200 font-bold">${c.targetMarkets[0]}</span>
        </div>

        <div class="grid grid-cols-2 gap-3 bg-black/20 rounded-2xl p-3.5 mb-3">
          <div>
            <div class="text-[10px] text-red-200 uppercase font-bold">❌ लोकल मंडी में कमाई</div>
            <div class="text-lg font-bold line-through opacity-80">₹${r.localOnlyIncome.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-slate-300">रेट: ₹${c.localRatePerKg}/kg</div>
          </div>
          <div class="border-l border-white/20 pl-3">
            <div class="text-[10px] text-emerald-200 uppercase font-bold">✅ AI एक्सपोर्ट से कमाई</div>
            <div class="text-2xl font-black text-amber-300">₹${r.exportIncome.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-emerald-100">अतिरिक्त फायदा: +₹${r.extraGain.toLocaleString('en-IN')}</div>
          </div>
        </div>

        <!-- VIRTUAL MEGA-FARM CLUSTER -->
        <div class="bg-white/10 rounded-2xl p-3 text-xs space-y-1">
          <div class="font-bold text-amber-200">🤝 वर्चुअल मेगा-फार्म क्लस्टर (Virtual Cluster):</div>
          <p>• आपके ब्लॉक के <strong>${c.clusterFarmers} छोटे किसान</strong> जुड़कर <strong>${c.clusterAcres} एकड़</strong> का बड़ा ऑर्डर पूरा कर रहे हैं।</p>
          <p>• विदेशी खरीदार: <strong>${c.buyerName}</strong> (${c.targetMarkets.join(', ')})</p>
        </div>
      </div>

      <!-- AI QUALITY GRADING + QR PASSPORT -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <div class="font-bold text-sm text-gray-800 dark:text-white">📲 AI क्वालिटी ग्रेडिंग व QR पासपोर्ट</div>
          <span class="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-lg font-bold">${r.batchId}</span>
        </div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="p-2.5 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <div class="font-bold text-green-700 dark:text-green-300">🟢 Export Grade-A (78%)</div>
            <div class="text-lg font-black text-green-800 dark:text-green-200">${r.gradeAKg.toLocaleString('en-IN')} kg</div>
            <div class="text-[10px] text-gray-500">${c.curcuminTarget}</div>
          </div>
          <div class="p-2.5 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
            <div class="font-bold text-amber-700 dark:text-amber-300">🟡 Domestic Grade-B (22%)</div>
            <div class="text-lg font-black text-amber-800 dark:text-amber-200">${r.gradeBKg.toLocaleString('en-IN')} kg</div>
            <div class="text-[10px] text-gray-500">लोकल मंडी / प्रोसेसिंग</div>
          </div>
        </div>

        <!-- VILLAGE JOBS CREATED BY THIS CLUSTER -->
        <div class="pt-2 border-t border-gray-100 dark:border-slate-700">
          <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            💼 इस एक्सपोर्ट क्लस्टर से गांव में पैदा हुई नई नौकरियां:
          </div>
          <div class="space-y-1.5">
            ${c.jobsCreated.map(j => `
              <div class="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-xl">
                <span class="font-semibold text-gray-700 dark:text-gray-200">${j.role} (${j.count} पद)</span>
                <span class="font-bold text-emerald-600">${j.salary}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 2: NO-LAB AI CARBON CREDIT WEALTH ENGINE
  // ══════════════════════════════════════════════════════════════════
  renderCarbonTab() {
    const cr = this.carbonResult;

    return `
      <div class="bg-gradient-to-br from-lime-600 to-emerald-800 rounded-3xl p-5 text-white shadow-xl">
        <div class="text-xs font-bold text-lime-200 uppercase mb-1">🌍 बिना लैब टेस्ट के कार्बन कमाई</div>
        <h2 class="text-xl font-black mb-2">फसल के अलावा ₹${cr.farmerNetCash.toLocaleString('en-IN')} मुफ्त बोनस!</h2>
        <p class="text-xs text-lime-100 mb-4">
          आपकी खेती के तरीकों से जमीन में <strong>${cr.totalTons} टन CO₂</strong> बचा। Google, Microsoft, Tata जैसी कंपनियां इसे खरीदती हैं!
        </p>

        <div class="grid grid-cols-2 gap-3 bg-black/20 rounded-2xl p-3.5">
          <div>
            <div class="text-[10px] text-lime-200 uppercase font-bold">🌾 किसान का शुद्ध बोनस</div>
            <div class="text-2xl font-black text-white">₹${cr.farmerNetCash.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-lime-200">${cr.totalTons} Credits × ₹${cr.pricePerCreditINR}</div>
          </div>
          <div class="border-l border-white/20 pl-3">
            <div class="text-[10px] text-amber-200 uppercase font-bold">🧑‍💻 युवा ऑडिटर कमाई (12%)</div>
            <div class="text-xl font-black text-amber-300">₹${cr.youthAuditorShare.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-amber-100">प्रति खेत वेरिफिकेशन</div>
          </div>
        </div>
      </div>

      <!-- INTERACTIVE CARBON PRACTICES TOGGLE -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-100 dark:border-slate-700 space-y-3">
        <div class="text-xs font-bold text-gray-500 uppercase">अपनी खेती की आदतें चुनें (कमाई तुरंत बढ़ेगी):</div>

        ${[
          { key: 'noTill', label: '🚜 कम जुताई / जीरो-टिलेज (No-Till)', bonus: '+1.4 टन CO₂/एकड़' },
          { key: 'organicCompost', label: '🐄 गोबर / जीवामृत खाद का उपयोग', bonus: '+1.6 टन CO₂/एकड़' },
          { key: 'agroforestry', label: '🌳 खेत की मेड़ पर पेड़ लगाना', bonus: '+2.5 टन CO₂/एकड़' },
          { key: 'dripIrrigation', label: '💧 ड्रिप सिंचाई (पानी की बचत)', bonus: '+0.9 टन CO₂/एकड़' }
        ].map(p => `
          <button onclick="window._dtToggleCarbon('${p.key}')"
            class="w-full p-3 rounded-2xl border-2 flex items-center justify-between transition-all ${this.carbonInputs[p.key] ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30' : 'border-gray-200 dark:border-slate-700'}">
            <div class="text-left">
              <div class="text-xs font-bold text-gray-800 dark:text-white">${p.label}</div>
              <div class="text-[10px] text-emerald-600 font-semibold">${p.bonus}</div>
            </div>
            <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${this.carbonInputs[p.key] ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}">
              ${this.carbonInputs[p.key] ? '✓' : '+'}
            </div>
          </button>
        `).join('')}

        <div class="pt-2 flex items-center justify-between">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">खेत का आकार:</span>
          <div class="flex space-x-2">
            ${[1, 2, 5, 10].map(a => `
              <button onclick="window._dtSetCarbonAcres(${a})"
                class="px-3 py-1 rounded-xl text-xs font-bold ${this.carbonInputs.acres === a ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200'}">
                ${a} एकड़
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 3: ZERO-SENSOR SATELLITE DIGITAL TWIN & DRONE DISPATCH
  // ══════════════════════════════════════════════════════════════════
  renderTwinTab() {
    const t = this.twinData;
    const z = this.selectedZone;

    return `
      <div class="bg-slate-900 text-white rounded-3xl p-4 shadow-xl border border-emerald-500/30">
        <div class="flex items-center justify-between mb-2">
          <div>
            <div class="text-[10px] font-bold text-emerald-400 uppercase">🛰️ ${t.satelliteSource}</div>
            <div class="text-sm font-black">खेत का लाइव सैटेलाइट Digital Twin (बिना सेंसर)</div>
          </div>
          <span class="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-lg text-[10px] font-bold">
            ${t.lastScan}
          </span>
        </div>

        <p class="text-xs text-slate-300 mb-3">
          किसी भी खंड (Block) पर क्लिक करके देखें — 14 दिन पहले की भविष्यवाणी:
        </p>

        <!-- 4x4 SATELLITE FIELD HEATMAP -->
        <div class="grid grid-cols-4 gap-2 mb-4">
          ${t.zones.map(zone => {
            const bg = zone.status === 'critical'
              ? 'bg-red-500/90 border-red-300 animate-pulse'
              : zone.status === 'watch'
                ? 'bg-amber-500/80 border-amber-300'
                : 'bg-emerald-600/70 border-emerald-400/50';
            const isSel = this.selectedZone?.id === zone.id;
            return `
              <button onclick="window._dtSelectZone(${zone.id})"
                class="p-2.5 rounded-xl border-2 text-center transition-all ${bg} ${isSel ? 'ring-4 ring-white scale-105' : ''}">
                <div class="text-xs font-black">#${zone.id}</div>
                <div class="text-[9px] opacity-90">NDVI ${zone.ndvi}</div>
              </button>
            `;
          }).join('')}
        </div>

        <!-- SELECTED ZONE DETAILS -->
        <div class="bg-white/10 rounded-2xl p-3 text-xs space-y-1 mb-3">
          <div class="flex justify-between font-bold">
            <span>📍 चुना गया हिस्सा: खंड #${z.id}</span>
            <span>नमी: ${z.moisture}% • NDVI: ${z.ndvi}</span>
          </div>
          <div class="text-amber-200 font-semibold">${z.prediction}</div>
        </div>

        <!-- SAVINGS & DRONE DISPATCH -->
        <div class="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-3.5">
          <div class="flex items-center justify-between text-xs mb-2">
            <span class="text-emerald-300 font-bold">💊 दवाई की बचत: ${t.pesticideSavedPercent}%</span>
            <span class="text-white font-bold">खर्च: ₹${t.droneCostINR} (पूरा खेत ₹${t.fullFieldCostINR})</span>
          </div>

          ${this.droneDispatched ? `
            <div class="bg-emerald-500 text-white rounded-xl p-3 text-center font-bold text-xs animate-fade-in">
              ✅ ड्रोन पायलट ${t.nearestDronePilot.name} (${t.nearestDronePilot.distance}) को ऑर्डर भेज दिया गया! वह ${t.nearestDronePilot.eta} में पहुंचेंगे।
            </div>
          ` : `
            <button onclick="window._dtDispatchDrone()"
              class="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-black rounded-xl text-xs shadow-lg active:scale-98 transition-all">
              🚁 सिर्फ खराब ${t.infectedPercent}% हिस्से के लिए गांव का ड्रोन बुलाएं (₹${t.droneCostINR})
            </button>
          `}
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 4: HIGH-TECH VILLAGE ROZGAR (YOUTH JOBS)
  // ══════════════════════════════════════════════════════════════════
  renderJobsTab() {
    const roles = DeepTechWealthEngine.getTechRozgarRoles();

    return `
      <div class="bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-3xl p-4 shadow-lg">
        <h2 class="text-base font-black">💼 गांव में रहकर हाई-टेक कमाई (Tech Rozgar)</h2>
        <p class="text-xs text-indigo-100 mt-1">
          अब शहर जाकर मजदूरी करने की जरूरत नहीं! Kisan Guru AI के साथ अपने गांव में ₹25,000 से ₹55,000/माह कमाएं।
        </p>
      </div>

      ${this.registeredRole ? `
        <div class="bg-green-50 dark:bg-green-900/30 border-2 border-green-500 rounded-2xl p-4 text-center">
          <div class="text-3xl mb-1">🎉</div>
          <div class="text-sm font-black text-green-800 dark:text-green-200">
            आपका रजिस्ट्रेशन "${this.registeredRole}" के लिए हो गया है!
          </div>
          <div class="text-xs text-green-700 dark:text-green-300 mt-1">
            नजदीकी कृषि विज्ञान केंद्र (KVK) से ट्रेनिंग और कस्टमर अलर्ट जल्द शुरू होंगे।
          </div>
        </div>
      ` : ''}

      <div class="space-y-3">
        ${roles.map(role => `
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm space-y-2">
            <div class="flex items-start justify-between">
              <div>
                <h3 class="text-sm font-black text-gray-800 dark:text-white">${role.title}</h3>
                <span class="inline-block text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full mt-1">
                  ${role.income}
                </span>
              </div>
              <span class="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">${role.qualification}</span>
            </div>
            <p class="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">${role.description}</p>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[10px] text-amber-600 font-bold">🔥 ${role.demand}</span>
              <button onclick="window._dtApplyJob('${role.title}')"
                class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow active:scale-95 transition-all">
                🚀 काम के लिए जुड़ें
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  bindEvents() {
    window._dtTab = (t) => { this.subTab = t; this.render(); };
    window._dtSelectExportCrop = (id) => {
      this.selectedCrop = id;
      this.exportResult = DeepTechWealthEngine.runExportGradeSimulation(id, this.exportAcres);
      this.render();
    };
    window._dtSetExportAcres = (a) => {
      this.exportAcres = a;
      this.exportResult = DeepTechWealthEngine.runExportGradeSimulation(this.selectedCrop, a);
      this.render();
    };
    window._dtToggleCarbon = (key) => {
      this.carbonInputs[key] = !this.carbonInputs[key];
      this.carbonResult = DeepTechWealthEngine.calculateCarbonCredits(this.carbonInputs);
      this.render();
    };
    window._dtSetCarbonAcres = (a) => {
      this.carbonInputs.acres = a;
      this.carbonResult = DeepTechWealthEngine.calculateCarbonCredits(this.carbonInputs);
      this.render();
    };
    window._dtSelectZone = (id) => {
      this.selectedZone = this.twinData.zones.find(z => z.id === id);
      this.render();
    };
    window._dtDispatchDrone = () => {
      this.droneDispatched = true;
      this.speak(`ड्रोन पायलट को ऑर्डर भेज दिया गया है। सिर्फ ${this.twinData.infectedPercent} प्रतिशत खराब हिस्से पर स्प्रे होगा और ${this.twinData.pesticideSavedPercent} प्रतिशत दवाई बचेगी।`);
      this.render();
    };
    window._dtApplyJob = (title) => {
      this.registeredRole = title;
      localStorage.setItem('kisan_tech_rozgar_role', title);
      this.speak(`बधाई हो! आपका नाम ${title} रोजगार के लिए दर्ज हो गया है।`);
      this.render();
    };
    window._dtSpeakOverview = () => {
      if (this.subTab === 'export') {
        const r = this.exportResult;
        this.speak(`एक्सपोर्ट क्लस्टर से आपकी ${r.acres} एकड़ फसल लोकल मंडी के बजाय सीधे दुबई या यूरोप जाएगी, जिससे आपकी कमाई ${r.multiplier} गुना बढ़कर ${r.exportIncome} रुपये हो जाएगी।`);
      } else if (this.subTab === 'carbon') {
        this.speak(`बिना किसी लैब टेस्ट के, आपकी खेती से ${this.carbonResult.totalTons} टन कार्बन बचा है, जिससे आपको ${this.carbonResult.farmerNetCash} रुपये मुफ्त बोनस मिलेगा।`);
      } else if (this.subTab === 'twin') {
        this.speak(`सैटेलाइट डिजिटल ट्विन बिना किसी सेंसर के 14 दिन पहले बीमारी बता देता है। सिर्फ खराब हिस्से पर ड्रोन भेजने से 80 प्रतिशत से ज्यादा दवाई बचती है।`);
      } else {
        this.speak(`गांव के युवा ड्रोन पायलट, कार्बन ऑडिटर और एक्सपोर्ट क्वालिटी ग्रेडर बनकर अपने ही गांव में 25 से 55 हजार रुपये महीना कमा सकते हैं।`);
      }
    };
  }

  update() {}
}
