import { context } from './context/AppContext.js';
import { AssistantPage } from './pages/AssistantPage.js';
import { AuthFlow } from './components/AuthFlow.js';

class KisanGuruApp {
  constructor() {
    this.appRoot = document.getElementById('app');
    this.assistantPage = null;

    // Register global tab switcher
    window._kisanSetTab = (tab) => context.setTab(tab);

    // Subscribe to context state changes
    context.subscribe((state) => this.onStateChange(state));
  }

  init() {
    if (context.state.isAuthenticated) {
      this.renderAssistant();
    } else {
      this.renderAuth();
    }
  }

  renderAuth() {
    this.appRoot.innerHTML = '';
    const authFlow = new AuthFlow((userProfile) => {
      context.login(true, userProfile);
    });
    this.appRoot.appendChild(authFlow.render());
  }

  renderAssistant() {
    this.appRoot.innerHTML = '';
    if (!this.assistantPage) {
      this.assistantPage = new AssistantPage();
    }
    this.appRoot.appendChild(this.assistantPage.render());
  }

  onStateChange(state) {
    if (!state.isAuthenticated) {
      this.renderAuth();
      return;
    }
    if (!this.assistantPage) {
      this.renderAssistant();
      return;
    }
    this.assistantPage.update(state);
  }
}

// Boot the app
const app = new KisanGuruApp();
app.init();
