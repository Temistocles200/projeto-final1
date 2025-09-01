// Melhorias de acessibilidade
class AccessibilityManager {
  constructor() {
    this.init();
  }
  
  init() {
    this.addKeyboardSupport();
    this.addAriaLabels();
    this.addFocusManagement();
  }
  
  addKeyboardSupport() {
    // Suporte a teclas para o player
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      switch(e.key) {
        case ' ':
        case 'Enter':
          if (e.target.classList.contains('play-pause-btn')) {
            e.preventDefault();
            e.target.click();
          }
          break;
        case 'Escape':
          // Fechar sidebar
          const sidebar = document.querySelector('.sidebar.open');
          if (sidebar) {
            sidebar.classList.remove('open');
          }
          break;
      }
    });
  }
  
  addAriaLabels() {
    // Adicionar labels ARIA
    const playBtn = document.getElementById('playPauseBtn');
    if (playBtn) {
      playBtn.setAttribute('aria-label', 'Reproduzir/Pausar áudio');
      playBtn.setAttribute('role', 'button');
    }
    
    // Sliders
    const tempSlider = document.getElementById('tempSlider');
    if (tempSlider) {
      tempSlider.setAttribute('aria-label', 'Velocidade da voz');
      tempSlider.setAttribute('aria-valuemin', '0.5');
      tempSlider.setAttribute('aria-valuemax', '2.0');
    }
    
    // Inputs de texto
    document.querySelectorAll('input[type="text"]').forEach(input => {
      if (!input.getAttribute('aria-label')) {
        const label = input.previousElementSibling;
        if (label && label.tagName === 'LABEL') {
          input.setAttribute('aria-labelledby', label.id || 'label-' + Math.random().toString(36).substr(2, 9));
        }
      }
    });
  }
  
  addFocusManagement() {
    // Melhor gerenciamento de foco
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const focusable = Array.from(document.querySelectorAll(focusableElements));
        const index = focusable.indexOf(document.activeElement);
        
        if (e.shiftKey) {
          // Shift + Tab (voltar)
          if (index === 0) {
            e.preventDefault();
            focusable[focusable.length - 1].focus();
          }
        } else {
          // Tab (avançar)
          if (index === focusable.length - 1) {
            e.preventDefault();
            focusable[0].focus();
          }
        }
      }
    });
  }
  
  announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.cssText = 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
  }
}

// Inicializar acessibilidade
const accessibilityManager = new AccessibilityManager();