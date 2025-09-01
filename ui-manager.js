// Gerenciador de interface
class UIManager {
  constructor() {
    this.sidebar = document.getElementById('sidebar');
    this.leftSidebar = document.getElementById('leftSidebar');
    this.mainContent = document.querySelector('.main-content');
    
    this.init();
  }
  
  init() {
    this.bindEvents();
    this.setupModeButtons();
  }
  
  bindEvents() {
    // Sidebar esquerda
    document.getElementById('open_btn')?.addEventListener('click', () => {
      this.leftSidebar.classList.toggle('open-sidebar');
    });
    
    // Sidebar direita
    document.getElementById('toggleSidebar')?.addEventListener('click', () => {
      this.openRightSidebar();
    });
    
    document.getElementById('closeSidebar')?.addEventListener('click', () => {
      this.closeRightSidebar();
    });
  }
  
  setupModeButtons() {
    const singleBtn = document.getElementById('singleSpeakerBtn');
    const multiBtn = document.getElementById('multiSpeakerBtn');
    const speaker2Settings = document.getElementById('speaker2Settings');
    
    singleBtn?.addEventListener('click', () => {
      this.setMode('single', singleBtn, multiBtn, speaker2Settings);
    });
    
    multiBtn?.addEventListener('click', () => {
      this.setMode('multi', singleBtn, multiBtn, speaker2Settings);
    });
  }
  
  setMode(mode, singleBtn, multiBtn, speaker2Settings) {
    const isMulti = mode === 'multi';
    
    singleBtn.classList.toggle('active', !isMulti);
    multiBtn.classList.toggle('active', isMulti);
    
    if (speaker2Settings) {
      speaker2Settings.style.display = isMulti ? 'block' : 'none';
    }
    
    document.querySelectorAll('.speaker2-dialog').forEach(el => {
      el.style.display = isMulti ? 'block' : 'none';
    });
    
    this.updateLabels(isMulti);
  }
  
  updateLabels(isMulti) {
    const speaker1Label = document.querySelector('label[for="speaker1Text"]');
    if (speaker1Label) {
      speaker1Label.textContent = isMulti ? 'Speaker 1:' : 'Texto:';
    }
  }
  
  openRightSidebar() {
    this.sidebar.classList.add('open');
    this.mainContent.classList.add('sidebar-open');
  }
  
  closeRightSidebar() {
    this.sidebar.classList.remove('open');
    this.mainContent.classList.remove('sidebar-open');
  }
  
  setupSlider() {
    const slider = document.getElementById('tempSlider');
    const display = document.getElementById('tempValue');
    
    slider?.addEventListener('input', () => {
      const value = parseFloat(slider.value).toFixed(2);
      if (display) {
        display.textContent = value + 'x';
        
        const speedLabel = value < 0.8 ? ' (Lento)' : 
                          value > 1.5 ? ' (Rápido)' : ' (Normal)';
        display.title = `Velocidade: ${value}x${speedLabel}`;
      }
    });
  }
}

// Inicializar UI
const uiManager = new UIManager();