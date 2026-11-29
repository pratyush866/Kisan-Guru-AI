/**
 * DeepTechRozgarHub.js — 3-in-1 Unified Combo:
 * Global Export Cluster + No-Lab Carbon Credits + Satellite Digital Twin & Drone + High-Tech Village Rozgar
 */
import { DeepTechWealthEngine } from '../services/DeepTechWealthEngine.js';

export class DeepTechRozgarHub {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'w-full pb-28 animate-fade-in';

    this.subTab = 'combo'; // 'combo' | 'export' | 'carbon' | 'twin' | 'jobs'

    this.selectedCrop = 'turmeric';
    this.acres = 2;
    this.carbonInputs = {
      noTill: true,
      organicCompost: true,
      agroforestry: false,
      dripIrrigation: true
    };

    this.combo = DeepTechWealthEngine.runUnifiedCombo(this.selectedCrop, this.acres, this.carbonInputs);
    this.selectedZone = this.combo.twinReport.zones.find(z => z.status === 'critical') || this.combo.twinReport.zones[6];
    this.droneDispatched = false;
    this.registeredRole = localStorage.getItem('kisan_tech_rozgar_role') || null;
  }

  refreshCombo() {
    this.combo = DeepTechWealthEngine.runUnifiedCombo(this.selectedCrop, this.acres, this.carbonInputs);
    this.selectedZone = this.combo.twinReport.zones.find(z => z.status === 'critical') || this.combo.twinReport.zones[6];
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
              ⚡
            </div>
            <div>
              <div class="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">
                Kisan Guru 3-in-1 Deep-Tech OS
              </div>
              <h1 class="text-lg font-black leading-tight">
                एक्सपोर्ट + कार्बन + सैटेलाइट/ड्रोन कॉम्बो
              </h1>
            </div>
          </div>
          <button onclick="window._dtSpeakOverview()"
            class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl">
            🔊
          </button>
        </div>

        <!-- SUB-TAB NAVIGATION -->
        <div class="grid grid-cols-5 gap-1 bg-black/30 p-1 rounded-2xl mt-3">
          ${[
            { id: 'combo', emoji: '⚡', label: 'कॉम्बो' },
            { id: 'export', emoji: '🌍', label: 'एक्सपोर्ट' },
            { id: 'carbon', emoji: '🌱', label: 'कार्बन' },
            { id: 'twin', emoji: '🛰️', label: 'सैटेलाइट' },
            { id: 'jobs', emoji: '💼', label: 'रोजगार' }
          ].map(t => `
            <button onclick="window._dtTab('${t.id}')"
              class="py-2 px-1 rounded-xl text-center transition-all ${this.subTab === t.id ? 'bg-emerald-500 text-white font-black shadow' : 'text-slate-300 hover:bg-white/10'}">
              <div class="text-sm leading-none">${t.emoji}</div>
              <div class="text-[9px] mt-1 font-bold truncate">${t.label}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- TAB BODY -->
      <div class="px-4 py-4 space-y-4">
        ${this.subTab === 'combo' ? this.renderComboTab() : ''}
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
  // UNIFIED 3-IN-1 COMBO TAB
  // ══════════════════════════════════════════════════════════════════
  renderComboTab() {
    const c = this.combo;
    const exp = c.exportReport;
    const carb = c.carbonReport;
    const twin = c.twinReport;

    return `
      <!-- 1-TAP CROP & ACRES SELECTOR -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-slate-700 space-y-3">
        <div class="text-xs font-bold text-gray-500 uppercase">फसल और जमीन चुनें (3-in-1 कॉम्बो तुरंत दिखेगा):</div>
        <div class="grid grid-cols-2 gap-2">
          ${Object.values(DeepTechWealthEngine.EXPORT_CLUSTERS).map(item => `
            <button onclick="window._dtSelectCrop('${item.id}')"
              class="p-2.5 rounded-2xl border-2 text-left transition-all flex items-center space-x-2 ${this.selectedCrop === item.id ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 font-bold' : 'border-gray-200 dark:border-slate-700'}">
              <span class="text-xl">${item.emoji}</span>
              <div class="text-xs font-bold text-gray-800 dark:text-white truncate">${item.name}</div>
            </button>
          `).join('')}
        </div>
        <div class="flex items-center justify-between pt-1">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">जमीन (एकड़):</span>
          <div class="flex space-x-1.5">
            ${[1, 2, 5, 10].map(a => `
              <button onclick="window._dtSetAcres(${a})"
                class="px-3 py-1 rounded-xl text-xs font-bold ${this.acres === a ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200'}">
                ${a} एकड़
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- GRAND TOTAL COMBINED WEALTH BANNER -->
      <div class="bg-gradient-to-br from-emerald-600 via-teal-700 to-indigo-900 rounded-3xl p-5 text-white shadow-xl">
        <div class="flex items-center justify-between mb-2">
          <span class="px-3 py-1 bg-amber-400 text-slate-900 rounded-full text-[11px] font-black">
            ⚡ ${c.combinedMultiplier}x कुल कमाई (3-in-1 कॉम्बो)
          </span>
          <span class="px-2.5 py-1 bg-white/20 rounded-full text-[11px] font-bold">
            💼 ${c.totalVillageJobs} टेक नौकरियां
          </span>
        </div>

        <div class="text-xs text-emerald-100 mt-1">
          लोकल मंडी में सिर्फ <span class="line-through font-bold">₹${exp.localOnlyIncome.toLocaleString('en-IN')}</span> मिलते, पर 3-in-1 कॉम्बो से:
        </div>
        <div class="text-3xl font-black text-amber-300 mt-1">
          ₹${c.totalCombinedWealth.toLocaleString('en-IN')}
        </div>

        <!-- 3-PILLAR BREAKDOWN -->
        <div class="grid grid-cols-3 gap-2 mt-4">
          <div class="bg-black/25 rounded-2xl p-2.5 text-center">
            <div class="text-base">🌍</div>
            <div class="text-[10px] text-emerald-200 font-bold">विदेश एक्सपोर्ट</div>
            <div class="text-xs font-black">₹${exp.exportIncome.toLocaleString('en-IN')}</div>
          </div>
          <div class="bg-black/25 rounded-2xl p-2.5 text-center">
            <div class="text-base">🌱</div>
            <div class="text-[10px] text-lime-200 font-bold">कार्बन बोनस</div>
            <div class="text-xs font-black">+₹${carb.farmerNetCash.toLocaleString('en-IN')}</div>
          </div>
          <div class="bg-black/25 rounded-2xl p-2.5 text-center">
            <div class="text-base">🛰️</div>
            <div class="text-[10px] text-amber-200 font-bold">ड्रोन दवाई बचत</div>
            <div class="text-xs font-black">+₹${c.pesticideSavedINR.toLocaleString('en-IN')}</div>
          </div>
        </div>

        <button onclick="window._dtSpeakOverview()"
          class="w-full mt-4 py-3 bg-white text-emerald-900 font-black rounded-2xl text-xs shadow flex items-center justify-center space-x-2 active:scale-98">
          <span>🔊</span>
          <span>पूरा 3-in-1 कॉम्बो प्लान बोलकर सुनो</span>
        </button>
      </div>

      <!-- STEP 1: EXPORT CLUSTER SUMMARY -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm space-y-2">
        <div class="flex items-center justify-between">
          <div class="font-bold text-sm text-gray-800 dark:text-white">1️⃣ 🌍 वर्चुअल एक्सपोर्ट क्लस्टर</div>
          <span class="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-lg font-bold">${exp.batchId}</span>
        </div>
        <p class="text-xs text-gray-600 dark:text-gray-300">
          आपके ब्लॉक के <strong>${exp.cluster.clusterFarmers} किसान</strong> (${exp.cluster.clusterAcres} एकड़) मिलकर <strong>${exp.cluster.buyerName}</strong> (${exp.cluster.targetMarkets[0]}) को सीधे बेचेंगे। AI ने <strong>78% Grade-A (${exp.gradeAKg.toLocaleString('en-IN')} kg)</strong> अलग किया।
        </p>
      </div>

      <!-- STEP 2: CARBON CREDIT SUMMARY -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm space-y-2">
        <div class="flex items-center justify-between">
          <div class="font-bold text-sm text-gray-800 dark:text-white">2️⃣ 🌱 बिना लैब कार्बन क्रेडिट</div>
          <span class="text-xs font-black text-lime-600">${carb.totalTons} टन CO₂</span>
        </div>
        <p class="text-xs text-gray-600 dark:text-gray-300">
          कम जुताई + जैविक खाद + ड्रिप सिंचाई से <strong>₹${carb.farmerNetCash.toLocaleString('en-IN')}</strong> किसान को और <strong>₹${carb.youthAuditorShare.toLocaleString('en-IN')}</strong> गांव के युवा कार्बन ऑडिटर को मिलेंगे।
        </p>
      </div>

      <!-- STEP 3: SATELLITE DIGITAL TWIN + DRONE DISPATCH -->
      ${this.renderTwinTab()}

      <!-- STEP 4: HIGH-TECH VILLAGE JOBS CREATED -->
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-indigo-200 dark:border-indigo-800 shadow-sm space-y-2">
        <div class="font-bold text-sm text-indigo-700 dark:text-indigo-300">
          4️⃣ 💼 इस 1 कॉम्बो से गांव में पैदा हुए ${c.totalVillageJobs} हाई-टेक रोजगार:
        </div>
        <div class="space-y-1.5">
          ${exp.cluster.jobsCreated.map(j => `
            <div class="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-xl">
              <span class="font-semibold text-gray-700 dark:text-gray-200">${j.role} (${j.count} पद)</span>
              <span class="font-bold text-emerald-600">${j.salary}</span>
            </div>
          `).join('')}
          <div class="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/50 px-3 py-2 rounded-xl">
            <span class="font-semibold text-gray-700 dark:text-gray-200">🚁 सर्टिफाइड ड्रोन पायलट + 🌍 कार्बन ऑडिटर (2 पद)</span>
            <span class="font-bold text-emerald-600">₹30,000 - ₹55,000/माह</span>
          </div>
        </div>
        <button onclick="window._dtTab('jobs')"
          class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl mt-2">
          🚀 युवा रोजगार के लिए अभी जुड़ें →
        </button>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 2: EXPORT DETAILS
  // ══════════════════════════════════════════════════════════════════
  renderExportTab() {
    const r = this.combo.exportReport;
    const c = r.cluster;

    return `
      <div class="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-3xl p-5 text-white shadow-xl">
        <div class="flex items-center justify-between mb-3">
          <span class="px-3 py-1 bg-white/20 rounded-full text-xs font-extrabold">🚀 ${r.multiplier}x ज्यादा कमाई</span>
          <span class="text-xs text-emerald-200 font-bold">${c.targetMarkets[0]}</span>
        </div>
        <div class="grid grid-cols-2 gap-3 bg-black/20 rounded-2xl p-3.5 mb-3">
          <div>
            <div class="text-[10px] text-red-200 uppercase font-bold">❌ लोकल मंडी</div>
            <div class="text-lg font-bold line-through opacity-80">₹${r.localOnlyIncome.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-slate-300">₹${c.localRatePerKg}/kg</div>
          </div>
          <div class="border-l border-white/20 pl-3">
            <div class="text-[10px] text-emerald-200 uppercase font-bold">✅ AI एक्सपोर्ट</div>
            <div class="text-2xl font-black text-amber-300">₹${r.exportIncome.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-emerald-100">अतिरिक्त: +₹${r.extraGain.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div class="bg-white/10 rounded-2xl p-3 text-xs space-y-1">
          <div class="font-bold text-amber-200">🤝 वर्चुअल मेगा-फार्म (${c.clusterFarmers} किसान • ${c.clusterAcres} एकड़)</div>
          <div>खरीदार: <strong>${c.buyerName}</strong> • QR Batch: <strong>${r.batchId}</strong></div>
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 3: CARBON DETAILS
  // ══════════════════════════════════════════════════════════════════
  renderCarbonTab() {
    const cr = this.combo.carbonReport;

    return `
      <div class="bg-gradient-to-br from-lime-600 to-emerald-800 rounded-3xl p-5 text-white shadow-xl">
        <div class="text-xs font-bold text-lime-200 uppercase mb-1">🌍 बिना लैब टेस्ट के कार्बन कमाई</div>
        <h2 class="text-xl font-black mb-2">फसल के अलावा ₹${cr.farmerNetCash.toLocaleString('en-IN')} मुफ्त बोनस!</h2>
        <div class="grid grid-cols-2 gap-3 bg-black/20 rounded-2xl p-3.5">
          <div>
            <div class="text-[10px] text-lime-200 uppercase font-bold">🌾 किसान का बोनस</div>
            <div class="text-2xl font-black">₹${cr.farmerNetCash.toLocaleString('en-IN')}</div>
            <div class="text-[10px] text-lime-200">${cr.totalTons} टन CO₂</div>
          </div>
          <div class="border-l border-white/20 pl-3">
            <div class="text-[10px] text-amber-200 uppercase font-bold">🧑‍💻 युवा ऑडिटर (12%)</div>
            <div class="text-xl font-black text-amber-300">₹${cr.youthAuditorShare.toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-100 dark:border-slate-700 space-y-2.5">
        <div class="text-xs font-bold text-gray-500 uppercase">खेती के तरीके चुनें:</div>
        ${[
          { key: 'noTill', label: '🚜 कम जुताई / जीरो-टिलेज', bonus: '+1.4 टन CO₂/एकड़' },
          { key: 'organicCompost', label: '🐄 गोबर / जीवामृत खाद', bonus: '+1.6 टन CO₂/एकड़' },
          { key: 'agroforestry', label: '🌳 खेत की मेड़ पर पेड़', bonus: '+2.5 टन CO₂/एकड़' },
          { key: 'dripIrrigation', label: '💧 ड्रिप सिंचाई', bonus: '+0.9 टन CO₂/एकड़' }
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
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 4: SATELLITE DIGITAL TWIN & DRONE DISPATCH
  // ══════════════════════════════════════════════════════════════════
  renderTwinTab() {
    const t = this.combo.twinReport;
    const z = this.selectedZone;

    return `
      <div class="bg-slate-900 text-white rounded-3xl p-4 shadow-xl border border-emerald-500/30">
        <div class="flex items-center justify-between mb-2">
          <div>
            <div class="text-[10px] font-bold text-emerald-400 uppercase">🛰️ ${t.satelliteSource}</div>
            <div class="text-sm font-black">3️⃣ बिना सेंसर सैटेलाइट Digital Twin</div>
          </div>
          <span class="px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-lg text-[10px] font-bold">${t.lastScan}</span>
        </div>

        <div class="grid grid-cols-4 gap-2 my-3">
          ${t.zones.map(zone => {
            const bg = zone.status === 'critical'
              ? 'bg-red-500/90 border-red-300 animate-pulse'
              : zone.status === 'watch'
                ? 'bg-amber-500/80 border-amber-300'
                : 'bg-emerald-600/70 border-emerald-400/50';
            const isSel = this.selectedZone?.id === zone.id;
            return `
              <button onclick="window._dtSelectZone(${zone.id})"
                class="p-2 rounded-xl border-2 text-center transition-all ${bg} ${isSel ? 'ring-4 ring-white scale-105' : ''}">
                <div class="text-xs font-black">#${zone.id}</div>
                <div class="text-[9px] opacity-90">NDVI ${zone.ndvi}</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="bg-white/10 rounded-2xl p-3 text-xs space-y-1 mb-3">
          <div class="flex justify-between font-bold">
            <span>📍 खंड #${z.id}</span>
            <span>नमी: ${z.moisture}% • NDVI: ${z.ndvi}</span>
          </div>
          <div class="text-amber-200 font-semibold">${z.prediction}</div>
        </div>

        <div class="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-3.5">
          <div class="flex items-center justify-between text-xs mb-2">
            <span class="text-emerald-300 font-bold">💊 दवाई बचत: ${t.pesticideSavedPercent}%</span>
            <span class="text-white font-bold">स्प्रे खर्च: ₹${t.droneCostINR}</span>
          </div>
          ${this.droneDispatched ? `
            <div class="bg-emerald-500 text-white rounded-xl p-3 text-center font-bold text-xs">
              ✅ ड्रोन पायलट ${t.nearestDronePilot.name} (${t.nearestDronePilot.distance}) को ऑर्डर भेज दिया गया! ETA: ${t.nearestDronePilot.eta}
            </div>
          ` : `
            <button onclick="window._dtDispatchDrone()"
              class="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black rounded-xl text-xs shadow-lg active:scale-98">
              🚁 खराब ${t.infectedPercent}% हिस्से के लिए ड्रोन पायलट बुलाएं (₹${t.droneCostINR})
            </button>
          `}
        </div>
      </div>
    `;
  }

  // ══════════════════════════════════════════════════════════════════
  // TAB 5: HIGH-TECH VILLAGE ROZGAR
  // ══════════════════════════════════════════════════════════════════
  renderJobsTab() {
    const roles = DeepTechWealthEngine.getTechRozgarRoles();

    return `
      <div class="bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-3xl p-4 shadow-lg">
        <h2 class="text-base font-black">💼 गांव में रहकर हाई-टेक कमाई (Tech Rozgar)</h2>
        <p class="text-xs text-indigo-100 mt-1">
          शहर जाने की जरूरत नहीं — Kisan Guru AI के साथ अपने गांव में ₹24,000 से ₹55,000/माह कमाएं।
        </p>
      </div>

      ${this.registeredRole ? `
        <div class="bg-green-50 dark:bg-green-900/30 border-2 border-green-500 rounded-2xl p-4 text-center">
          <div class="text-2xl mb-1">🎉</div>
          <div class="text-sm font-black text-green-800 dark:text-green-200">
            "${this.registeredRole}" के लिए रजिस्ट्रेशन हो गया!
          </div>
        </div>
      ` : ''}

      <div class="space-y-3">
        ${roles.map(role => `
          <div class="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm space-y-2">
            <div class="flex items-start justify-between">
              <div>
                <h3 class="text-sm font-black text-gray-800 dark:text-white">${role.title}</h3>
                <span class="inline-block text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full mt-1">${role.income}</span>
              </div>
              <span class="text-[10px] font-bold text-indigo-600">${role.qualification}</span>
            </div>
            <p class="text-xs text-gray-600 dark:text-gray-300">${role.description}</p>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[10px] text-amber-600 font-bold">🔥 ${role.demand}</span>
              <button onclick="window._dtApplyJob('${role.title}')"
                class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow">
                🚀 जुड़ें
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  bindEvents() {
    window._dtTab = (t) => { this.subTab = t; this.render(); };
    window._dtSelectCrop = (id) => { this.selectedCrop = id; this.refreshCombo(); this.render(); };
    window._dtSetAcres = (a) => { this.acres = a; this.refreshCombo(); this.render(); };
    window._dtToggleCarbon = (key) => { this.carbonInputs[key] = !this.carbonInputs[key]; this.refreshCombo(); this.render(); };
    window._dtSelectZone = (id) => { this.selectedZone = this.combo.twinReport.zones.find(z => z.id === id); this.render(); };
    window._dtDispatchDrone = () => {
      this.droneDispatched = true;
      const t = this.combo.twinReport;
      this.speak(`ड्रोन पायलट को ऑर्डर भेज दिया गया है। सिर्फ ${t.infectedPercent} प्रतिशत खराब हिस्से पर स्प्रे होगा और ${t.pesticideSavedPercent} प्रतिशत दवाई बचेगी।`);
      this.render();
    };
    window._dtApplyJob = (title) => {
      this.registeredRole = title;
      localStorage.setItem('kisan_tech_rozgar_role', title);
      this.speak(`बधाई हो! आपका नाम ${title} रोजगार के लिए दर्ज हो गया है।`);
      this.render();
    };
    window._dtSpeakOverview = () => {
      const c = this.combo;
      this.speak(`किसान गुरु 3 इन 1 कॉम्बो रिपोर्ट: ${c.acres} एकड़ में लोकल मंडी के बजाय इस कॉम्बो से आपकी कुल कमाई ${c.totalCombinedWealth} रुपये होगी, जो ${c.combinedMultiplier} गुना ज्यादा है। इसमें विदेश एक्सपोर्ट से ${c.exportReport.exportIncome} रुपये, बिना लैब कार्बन क्रेडिट से ${c.carbonReport.farmerNetCash} रुपये बोनस, और सैटेलाइट ड्रोन से ${c.pesticideSavedINR} रुपये की बचत शामिल है। साथ ही गांव में ${c.totalVillageJobs} हाई टेक रोजगार भी बनेंगे।`);
    };
  }

  update() {}
}
