import { context } from '../context/AppContext.js';
import { TranslationUtils } from '../utils/translator.js';
import { Dashboard } from '../components/Dashboard.js';
import { ChatBox } from '../components/ChatBox.js';
import { CropDiseaseScanner } from '../components/CropDiseaseScanner.js';
import { MandiPricesPage } from '../components/MandiPricesPage.js';
import { GovernmentSchemes } from '../components/GovernmentSchemes.js';
import { ProfileSettings } from '../components/ProfileSettings.js';
import { FasalAdvisor } from '../components/FasalAdvisor.js';
import { DeepTechRozgarHub } from '../components/DeepTechRozgarHub.js';
import { GeminiService } from '../services/GeminiService.js';
import { AIService } from '../services/AIService.js';

export class AssistantPage {
  constructor() {
    this.container = document.createElement('div');
    this.container.className = 'flex flex-col min-h-screen bg-gray-50 dark:bg-slate-900';
    this.isMenuOpen = false;

    // Lazy-instantiated components
    this._components = {};
  }

  getComponent(name) {
    if (!this._components[name]) {
      switch (name) {
        case 'fasal':
        case 'advisor':   this._components[name] = new FasalAdvisor(); break;
        case 'deeptech':
        case 'rozgar':    this._components[name] = new DeepTechRozgarHub(); break;
        case 'dashboard': this._components[name] = new Dashboard((q) => this.handleQuickAsk(q)); break;
        case 'disease':   this._components[name] = new CropDiseaseScanner(); break;
        case 'mandi':     this._components[name] = new MandiPricesPage(); break;
        case 'schemes':   this._components[name] = new GovernmentSchemes(); break;
        case 'profile':   this._components[name] = new ProfileSettings(); break;
        default: break;
      }
    }
    return this._components[name];
  }

  render() {
    this.container.innerHTML = '';
    this.container.appendChild(this.renderTopBar());
    this.container.appendChild(this.renderMainContent());
    this.container.appendChild(this.renderBottomNav());
    return this.container;
  }

  update(state) {
    // Update content and nav
    const main = this.container.querySelector('#main-content');
    if (main) {
      main.innerHTML = '';
      main.appendChild(this.renderTabContent(state.activeTab));
    }
    // Update bottom nav active states
    this.container.querySelectorAll('.bottom-nav-btn').forEach(btn => {
      const tab = btn.dataset.tab;
      const isActive = tab === state.activeTab;
      btn.className = `bottom-nav-btn flex flex-col items-center justify-center flex-1 py-2 transition-all ${isActive ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`;
      const dot = btn.querySelector('.active-dot');
      if (dot) dot.classList.toggle('opacity-100', isActive);
      if (dot) dot.classList.toggle('opacity-0', !isActive);
    });
  }

  // ─── TOP BAR ──────────────────────────────────────────────────────
  renderTopBar() {
    const bar = document.createElement('div');
    bar.className = 'sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 shadow-sm';

    const isHindi = context.state.language !== 'english';
    const user = context.state.user;
    const isDark = context.state.theme === 'dark';

    bar.innerHTML = `
      <div class="flex items-center justify-between px-4 py-3">
        <!-- Logo -->
        <div class="flex items-center space-x-2">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-black text-lg shadow-md">
            🌾
          </div>
          <div>
            <div class="text-sm font-black text-gray-800 dark:text-white leading-tight">Kisan Guru AI</div>
            <div class="text-xs text-green-600 dark:text-green-400 font-medium leading-none">
              ${isHindi ? 'किसान का डिजिटल गुरु' : 'Your Smart Farm Advisor'}
            </div>
          </div>
        </div>

        <!-- Right side -->
        <div class="flex items-center space-x-2">
          <!-- Language switcher -->
          <button onclick="window._toggleLang()"
            class="px-2.5 py-1.5 rounded-xl bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold border border-green-200 dark:border-green-800">
            ${context.state.language === 'hindi' ? '🇮🇳 हि' : context.state.language === 'bhojpuri' ? '🇮🇳 भो' : context.state.language === 'english' ? '🇬🇧 EN' : '🇮🇳 हि'}
          </button>

          <!-- Dark mode toggle -->
          <button onclick="window._toggleDark()"
            class="w-9 h-9 rounded-xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-lg">
            ${isDark ? '☀️' : '🌙'}
          </button>

          <!-- Profile avatar -->
          <button onclick="window._kisanSetTab('profile')"
            class="w-9 h-9 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold text-sm">
            ${user?.name?.charAt(0)?.toUpperCase() || '👤'}
          </button>
        </div>
      </div>

      <!-- Offline indicator -->
      ${context.state.isOffline ? `
        <div class="bg-yellow-500 px-4 py-1 text-white text-xs font-semibold text-center">
          📵 ${isHindi ? 'ऑफलाइन — Internet नहीं है' : 'Offline — No internet connection'}
        </div>
      ` : ''}
    `;

    // Register handlers
    window._toggleLang = () => {
      const langs = ['hindi', 'english', 'bhojpuri'];
      const cur = context.state.language;
      const next = langs[(langs.indexOf(cur) + 1) % langs.length];
      context.setLanguage(next);
    };

    window._toggleDark = () => {
      context.setTheme(context.state.theme === 'dark' ? 'light' : 'dark');
    };

    window._kisanSetTab = (tab) => {
      context.setTab(tab);
    };

    return bar;
  }

  // ─── MAIN CONTENT ─────────────────────────────────────────────────
  renderMainContent() {
    const main = document.createElement('main');
    main.id = 'main-content';
    main.className = 'flex-1 overflow-y-auto';
    main.appendChild(this.renderTabContent(context.state.activeTab));
    return main;
  }

  renderTabContent(tab) {
    const wrapper = document.createElement('div');

    switch (tab) {
      case 'fasal':
      case 'advisor':
      case 'recommendation':
        wrapper.appendChild(this.getComponent('fasal').render());
        break;
      case 'deeptech':
      case 'rozgar':
        wrapper.appendChild(this.getComponent('deeptech').render());
        break;
      case 'home':
        wrapper.appendChild(this.getComponent('dashboard').render());
        break;
      case 'scan':
      case 'disease':
        wrapper.appendChild(this.getComponent('disease').render());
        break;
      case 'mandi':
        wrapper.appendChild(this.getComponent('mandi').render());
        break;
      case 'schemes':
        wrapper.appendChild(this.getComponent('schemes').render());
        break;
      case 'profile':
        wrapper.appendChild(this.getComponent('profile').render());
        break;
      case 'chat':
      case 'assistant':
        wrapper.appendChild(this.renderChatView());
        break;
      default:
        wrapper.appendChild(this.getComponent('fasal').render());
    }

    return wrapper;
  }

  // ─── BOTTOM NAVIGATION ────────────────────────────────────────────
  renderBottomNav() {
    const nav = document.createElement('nav');
    nav.className = 'fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 shadow-2xl safe-area-pb';

    const isHindi = context.state.language !== 'english';
    const activeTab = context.state.activeTab;

    const tabs = [
      { id: 'fasal', emoji: '🌾', label: isHindi ? 'फसल सलाह' : 'Crop Advice' },
      { id: 'deeptech', emoji: '🚀', label: isHindi ? 'टेक/रोजगार' : 'Export & Jobs' },
      { id: 'mandi', emoji: '💰', label: isHindi ? 'मंडी रेट' : 'Mandi Rates' },
      { id: 'chat', emoji: '🤖', label: isHindi ? 'किसान गुरु' : 'AI Guru' },
      { id: 'home', emoji: '🏠', label: isHindi ? 'होम' : 'Home' }
    ];

    nav.innerHTML = `
      <div class="flex items-stretch h-16 px-2">
        ${tabs.map(t => `
          <button data-tab="${t.id}" onclick="window._kisanSetTab('${t.id}')"
            class="bottom-nav-btn flex flex-col items-center justify-center flex-1 py-2 transition-all ${(t.id === 'home' && activeTab === 'home') || t.id === activeTab ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}">
            <span class="text-2xl leading-none">${t.emoji}</span>
            <span class="text-[10px] font-bold mt-0.5">${t.label}</span>
            <div class="active-dot w-1 h-1 rounded-full bg-green-500 mt-0.5 ${(t.id === 'home' && activeTab === 'home') || t.id === activeTab ? 'opacity-100' : 'opacity-0'}"></div>
          </button>
        `).join('')}
      </div>
    `;

    return nav;
  }

  // ─── AI CHAT VIEW ─────────────────────────────────────────────────
  renderChatView() {
    const isHindi = context.state.language !== 'english';
    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col h-screen pb-20';

    const chats = context.state.chats;
    const activeChat = chats.find(c => c.id === context.state.activeChatId);

    wrapper.innerHTML = `
      <!-- Chat Header -->
      <div class="bg-gradient-to-r from-green-600 to-emerald-700 px-4 py-3 text-white flex-shrink-0">
        <h2 class="font-bold">${isHindi ? '🤖 Kisan Guru AI से पूछो' : '🤖 Ask Kisan Guru AI'}</h2>
        <p class="text-xs text-green-100">${isHindi ? 'हिंदी, भोजपुरी, English — कोई भी भाषा में' : 'Hindi, Bhojpuri, English — any language'}</p>
      </div>

      <!-- Messages -->
      <div class="flex-1 overflow-y-auto px-4 py-4 space-y-3" id="chat-messages">
        ${!activeChat || !activeChat.messages.length ? `
          <div class="text-center py-8">
            <div class="text-5xl mb-3">🌾</div>
            <div class="text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">${isHindi ? 'Kisan Guru AI यहाँ है!' : 'Kisan Guru AI is here!'}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400 mb-4">${isHindi ? 'कुछ भी पूछो — फसल, मौसम, बीमारी, मंडी भाव...' : 'Ask anything — crop, weather, disease, mandi price...'}</div>
            <div class="grid grid-cols-2 gap-2 max-w-xs mx-auto">
              ${[
                isHindi ? 'गेहूं में पीला रंग क्यों?' : 'Wheat leaves turning yellow?',
                isHindi ? 'आज कौन सी दवाई मारें?' : 'Which pesticide to use?',
                isHindi ? 'धान की खाद कब डालें?' : 'When to apply fertilizer?',
                isHindi ? 'PM-KISAN के पैसे कब आएंगे?' : 'When will PM-KISAN money come?'
              ].map(q => `
                <button onclick="window._quickAsk('${q.replace(/'/g, '')}')"
                  class="text-left text-xs px-3 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-300 hover:bg-green-100 transition-all">
                  ${q}
                </button>
              `).join('')}
            </div>
          </div>
        ` : (activeChat.messages.map(msg => this.renderChatBubble(msg)).join(''))}
        
        <!-- Generating indicator -->
        ${context.state.isGenerating ? `
          <div class="flex items-start space-x-2">
            <div class="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm flex-shrink-0">🌾</div>
            <div class="bg-white dark:bg-slate-800 rounded-2xl px-4 py-3 shadow-sm border border-gray-100 dark:border-slate-700">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-green-500 rounded-full animate-bounce" style="animation-delay: 0.15s"></div>
                <div class="w-2 h-2 bg-green-500 rounded-full animate-bounce" style="animation-delay: 0.3s"></div>
              </div>
              <div class="text-xs text-gray-400 mt-1">${isHindi ? 'सोच रहा हूं...' : 'Thinking...'}</div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Input Bar -->
      <div class="flex-shrink-0 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 px-4 py-3">
        <div class="flex items-center space-x-2">
          <!-- Voice Button -->
          <button id="chat-voice-btn" onclick="window._chatVoice()"
            class="w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center text-white text-xl shadow-md flex-shrink-0">
            🎤
          </button>

          <!-- Text Input -->
          <input type="text" id="chat-input" placeholder="${isHindi ? 'सवाल टाइप करो...' : 'Type your question...'}"
            class="flex-1 px-4 py-3 rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 border border-transparent"
            onkeypress="if(event.key==='Enter') window._sendChat()">

          <!-- Send Button -->
          <button onclick="window._sendChat()"
            class="w-12 h-12 rounded-2xl bg-green-600 flex items-center justify-center text-white text-xl shadow-md flex-shrink-0">
            ➤
          </button>
        </div>
        ${!GeminiService.isConfigured() ? `
          <div class="mt-2 text-xs text-amber-600 dark:text-amber-400 text-center">
            🔑 ${isHindi ? 'Real AI ke liye Gemini key Profile mein daalein' : 'Add Gemini key in Profile for real AI'}
            <button onclick="window._kisanSetTab('profile')" class="underline font-bold">${isHindi ? 'Profile' : 'Profile'} →</button>
          </div>
        ` : ''}
      </div>
    `;

    // Chat voice setup
    let chatVoiceActive = false;
    let chatRecognition = null;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      chatRecognition = new SpeechRecognition();
      chatRecognition.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
      chatRecognition.onresult = (e) => {
        const transcript = Array.from(e.results).map(r => r[0].transcript).join('');
        const input = document.getElementById('chat-input');
        if (input) input.value = transcript;
        if (e.results[e.results.length - 1].isFinal) {
          chatVoiceActive = false;
          const btn = document.getElementById('chat-voice-btn');
          if (btn) btn.className = 'w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center text-white text-xl shadow-md flex-shrink-0';
        }
      };
      chatRecognition.onend = () => {
        chatVoiceActive = false;
      };
    }

    window._chatVoice = () => {
      if (!chatRecognition) return;
      chatVoiceActive = !chatVoiceActive;
      const btn = document.getElementById('chat-voice-btn');
      if (chatVoiceActive) {
        chatRecognition.start();
        if (btn) btn.className = 'w-12 h-12 rounded-2xl bg-red-500 flex items-center justify-center text-white text-xl shadow-md flex-shrink-0 animate-pulse';
      } else {
        chatRecognition.stop();
        if (btn) btn.className = 'w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center text-white text-xl shadow-md flex-shrink-0';
      }
    };

    window._sendChat = () => {
      const input = document.getElementById('chat-input');
      if (input && input.value.trim()) {
        const q = input.value.trim();
        input.value = '';
        this.handleQuery(q);
      }
    };

    window._quickAsk = (q) => { this.handleQuery(q); };

    window._speakMsg = (encodedText) => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const text = decodeURIComponent(encodedText).replace(/\*\*/g, '').replace(/#{1,3} /g, '');
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = context.state.language === 'english' ? 'en-IN' : 'hi-IN';
      utt.rate = 0.9;
      window.speechSynthesis.speak(utt);
    };

    // Scroll to bottom
    setTimeout(() => {
      const msgs = document.getElementById('chat-messages');
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 100);

    return wrapper;
  }

  renderChatBubble(msg) {
    const isUser = msg.sender === 'user';
    const time = new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    if (isUser) {
      return `
        <div class="flex justify-end">
          <div class="max-w-[80%]">
            <div class="bg-green-500 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm">${msg.text}</div>
            <div class="text-xs text-gray-400 text-right mt-1">${time}</div>
          </div>
        </div>
      `;
    }

    // Bot message
    let content = '';
    if (msg.geminiResponse) {
      // Plain Gemini text response
      content = msg.geminiResponse.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    } else if (msg.data) {
      // Structured legacy response
      const d = msg.data;
      content = `
        ${d.problem ? `<div class="font-bold text-sm mb-1">🔍 ${d.problem}</div>` : ''}
        ${d.solution ? `<div class="text-sm mt-1">💊 <strong>Upchar:</strong> ${d.solution}</div>` : ''}
        ${d.cost ? `<div class="text-xs text-gray-500 mt-1">💰 ${d.cost}</div>` : ''}
        ${d.warning ? `<div class="text-xs text-red-500 mt-1">⚠️ ${d.warning}</div>` : ''}
      `;
    } else {
      content = `<div class="text-sm">${msg.text}</div>`;
    }

    return `
      <div class="flex items-start space-x-2">
        <div class="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm flex-shrink-0 shadow-md">🌾</div>
        <div class="max-w-[80%]">
          <div class="bg-white dark:bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100 dark:border-slate-700">
            ${content}
          </div>
          <div class="flex items-center space-x-2 mt-1">
            <span class="text-xs text-gray-400">${time}</span>
            <button onclick="window._speakMsg('${encodeURIComponent(msg.text || msg.data?.problem || '')}')"
              class="text-xs text-green-500 font-semibold">🔊</button>
          </div>
        </div>
      </div>
    `;
  }

  // ─── QUERY HANDLING ───────────────────────────────────────────────
  async handleQuery(text) {
    if (!text.trim()) return;

    // Create new chat if needed
    let chatId = context.state.activeChatId;
    if (!chatId) {
      chatId = Date.now().toString();
      context.addChat({
        id: chatId,
        title: text.length > 30 ? text.substring(0, 30) + '...' : text,
        createdAt: new Date().toISOString(),
        messages: []
      });
    }

    const activeChat = context.state.chats.find(c => c.id === chatId);
    if (!activeChat) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    context.updateChatMessages(chatId, [...activeChat.messages, userMsg]);
    context.setGenerating(true);
    context.setTab('chat');

    try {
      const lang = context.state.language;
      const contextPayload = {
        weather: context.state.weatherData ? `${context.state.weatherData.temp}°C` : 'Unknown',
        crop: localStorage.getItem('user_crop') || 'Wheat',
        location: localStorage.getItem('user_district') || localStorage.getItem('user_state') || 'India'
      };

      let responseText = '';

      // Try Gemini first if configured
      if (GeminiService.isConfigured()) {
        try {
          const geminiResult = await GeminiService.chat(text, lang, contextPayload);
          responseText = geminiResult.text;
        } catch (gErr) {
          console.warn('Gemini failed, using local AI:', gErr.message);
        }
      }

      // Fall back to local AI
      if (!responseText) {
        const localResult = await AIService.generateResponse(text, lang, contextPayload);
        const d = localResult.data;
        responseText = `${d.problem || ''}\n\n${d.solution ? '💊 ' + d.solution : ''}\n${d.cost ? '💰 ' + d.cost : ''}\n${d.warning ? '⚠️ ' + d.warning : ''}`;
      }

      const botMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: responseText,
        geminiResponse: responseText,
        timestamp: new Date().toISOString()
      };

      const refreshed = context.state.chats.find(c => c.id === chatId);
      context.updateChatMessages(chatId, [...(refreshed?.messages || [activeChat.messages[0]]), botMsg]);

      // Auto speak
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const short = responseText.substring(0, 300).replace(/\*\*/g, '').replace(/#{1,3} /g, '');
        const utt = new SpeechSynthesisUtterance(short);
        utt.lang = lang === 'english' ? 'en-IN' : 'hi-IN';
        utt.rate = 0.9;
        window.speechSynthesis.speak(utt);
      }

    } catch (error) {
      const errMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: '😕 Kuch gadbad ho gayi. Thodi der baad try karein.',
        timestamp: new Date().toISOString()
      };
      const refreshed = context.state.chats.find(c => c.id === chatId);
      context.updateChatMessages(chatId, [...(refreshed?.messages || []), errMsg]);
    } finally {
      context.setGenerating(false);
    }
  }

  handleQuickAsk(query) {
    context.setTab('chat');
    context.setActiveChat(null);
    setTimeout(() => this.handleQuery(query), 100);
  }
}
