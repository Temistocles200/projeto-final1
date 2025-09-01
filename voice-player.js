// Classe para gerenciar o player de voz
class VoicePlayer {
  constructor() {
    this.isPlaying = false;
    this.progress = 0;
    this.duration = 0;
    this.currentUtterance = null;
    this.interval = null;
    this.speechTexts = [];
    
    this.init();
  }
  
  async init() {
    this.bindEvents();
    this.loadVoices();
    
    // Inicializar melhorador de áudio
    if (window.audioEnhancer) {
      await window.audioEnhancer.initAudioContext();
    }
  }
  
  bindEvents() {
    document.getElementById('playPauseBtn')?.addEventListener('click', () => this.togglePlayPause());
    
    // Aguardar vozes carregarem
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener('voiceschanged', () => this.loadVoices());
    }
  }
  
  loadVoices() {
    const voices = speechSynthesis.getVoices();
    console.log('Vozes disponíveis:', voices.length);
  }
  
  validateInput() {
    this.speechTexts = [];
    const inputs = document.querySelectorAll('.speaker-input input');
    let hasErrors = false;
    
    // Limpar erros anteriores
    InputValidator.clearErrors(document.querySelector('.script-builder'));
    
    inputs.forEach(input => {
      if (input.closest('.speaker-input').style.display !== 'none') {
        const validation = InputValidator.validateText(input.value, 500);
        
        if (!validation.valid) {
          InputValidator.showError(validation.error, input);
          hasErrors = true;
        } else {
          this.speechTexts.push(validation.text);
        }
      }
    });
    
    return !hasErrors && this.speechTexts.length > 0;
  }
  
  start() {
    if (!this.validateInput()) {
      alert('Digite algum texto para gerar o áudio!');
      return;
    }
    
    this.showPlayer();
    this.isPlaying = true;
    this.progress = 0;
    this.updateUI();
    this.speak();
  }
  
  speak() {
    const text = this.processTextForNaturalSpeech(this.speechTexts.join('. ').trim());
    const rate = this.getRate();
    
    this.currentUtterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance.lang = 'pt-BR';
    this.currentUtterance.rate = Math.max(0.7, Math.min(1.3, rate * 0.85)); // Mais suave
    this.currentUtterance.pitch = this.calculateNaturalPitch();
    this.currentUtterance.volume = 0.8; // Volume mais suave
    
    this.setVoice();
    this.bindSpeechEvents();
    
    this.duration = Math.max(3, text.length / 8); // Duração mais realista
    speechSynthesis.speak(this.currentUtterance);
  }
  
  processTextForNaturalSpeech(text) {
    // Adiciona pausas naturais
    let processedText = text
      .replace(/([.!?])\s*/g, '$1 ') // Pausa após pontuação
      .replace(/,\s*/g, ', ') // Pausa leve após vírgulas
      .replace(/;\s*/g, '; ') // Pausa média após ponto e vírgula
      .replace(/:\s*/g, ': ') // Pausa após dois pontos
      .replace(/\s+/g, ' ') // Remove espaços extras
      .trim();
    
    // Adiciona respiração natural em textos longos
    if (processedText.length > 100) {
      processedText = processedText.replace(/([.!?])\s+([A-ZÁÊÇÕ])/g, '$1 $2');
    }
    
    // Melhora pronúncia de números e abreviações
    processedText = processedText
      .replace(/\b(\d+)\b/g, (match) => this.numberToWords(match))
      .replace(/\bDr\./g, 'Doutor')
      .replace(/\bSr\./g, 'Senhor')
      .replace(/\bSra\./g, 'Senhora')
      .replace(/\betc\./g, 'etcétera');
    
    return processedText + (processedText.match(/[.!?]$/) ? '' : '.');
  }
  
  calculateNaturalPitch() {
    const voiceSelect = document.getElementById('speaker1Voice');
    const selectedVoice = voiceSelect ? voiceSelect.value : 'zephiro';
    
    // Pitch mais natural por tipo de voz
    const naturalPitch = {
      'lara': 1.1,    // Feminino suave
      'disco': 1.15,  // Feminino energético
      'ricardo': 0.9, // Masculino grave
      'zephiro': 0.95 // Masculino profissional
    };
    
    return naturalPitch[selectedVoice] || 1.0;
  }
  
  numberToWords(num) {
    const numbers = {
      '0': 'zero', '1': 'um', '2': 'dois', '3': 'três', '4': 'quatro',
      '5': 'cinco', '6': 'seis', '7': 'sete', '8': 'oito', '9': 'nove',
      '10': 'dez', '11': 'onze', '12': 'doze', '13': 'treze', '14': 'quatorze',
      '15': 'quinze', '16': 'dezesseis', '17': 'dezessete', '18': 'dezoito',
      '19': 'dezenove', '20': 'vinte'
    };
    
    return numbers[num] || num;
  }
  
  setVoice() {
    const voices = speechSynthesis.getVoices();
    const voiceSelect = document.getElementById('speaker1Voice');
    const selectedVoice = voiceSelect ? voiceSelect.value : 'zephiro';
    
    // Preferência por vozes de alta qualidade
    const voicePreferences = {
      'lara': ['Google português do Brasil', 'Microsoft Maria', 'Luciana', 'Fernanda'],
      'disco': ['Google português do Brasil', 'Microsoft Maria', 'Luciana', 'Fernanda'],
      'ricardo': ['Google português do Brasil', 'Microsoft Daniel', 'Felipe', 'Ricardo'],
      'zephiro': ['Google português do Brasil', 'Microsoft Daniel', 'Felipe', 'Ricardo']
    };
    
    const preferences = voicePreferences[selectedVoice] || voicePreferences['zephiro'];
    let bestVoice = null;
    
    // Busca pela melhor voz disponível
    for (const pref of preferences) {
      bestVoice = voices.find(voice => 
        voice.name.toLowerCase().includes(pref.toLowerCase()) &&
        (voice.lang.includes('pt-BR') || voice.lang.includes('pt'))
      );
      if (bestVoice) break;
    }
    
    // Fallback para qualquer voz em português
    if (!bestVoice) {
      bestVoice = voices.find(voice => 
        voice.lang.includes('pt-BR') || voice.lang.includes('pt')
      );
    }
    
    if (bestVoice) {
      this.currentUtterance.voice = bestVoice;
      console.log('🎤 Voz selecionada:', bestVoice.name);
      
      // Aplicar melhorias de áudio
      if (window.audioEnhancer) {
        window.audioEnhancer.adjustForVoiceType(selectedVoice);
      }
    }
  }
  
  bindSpeechEvents() {
    let startTime;
    
    this.currentUtterance.onstart = () => {
      startTime = Date.now();
      this.startProgressTracking(startTime);
    };
    
    this.currentUtterance.onend = () => {
      this.clearInterval();
      setTimeout(() => this.stop(), 200);
    };
    
    this.currentUtterance.onerror = (event) => {
      console.error('Erro na síntese:', event.error);
      this.stop();
    };
  }
  
  startProgressTracking(startTime) {
    this.interval = setInterval(() => {
      if (speechSynthesis.speaking) {
        this.progress = (Date.now() - startTime) / 1000;
        this.updateProgress();
      } else if (this.progress > 0) {
        this.clearInterval();
      }
    }, 100);
  }
  
  togglePlayPause() {
    if (!this.isPlaying) {
      this.start();
    } else {
      this.pause();
    }
  }
  
  pause() {
    this.isPlaying = false;
    this.clearInterval();
    speechSynthesis.cancel();
    this.currentUtterance = null;
    this.updateUI();
  }
  
  stop() {
    this.pause();
    this.progress = 0;
    this.updateProgress();
  }
  
  getRate() {
    const slider = document.getElementById('tempSlider');
    const value = slider ? parseFloat(slider.value) : 1.15;
    return Math.max(0.5, Math.min(2.0, value));
  }
  
  showPlayer() {
    const player = document.getElementById('audioSimulation');
    if (player) player.style.display = 'block';
  }
  
  updateUI() {
    const playBtn = document.getElementById('playPauseBtn');
    const player = document.querySelector('.audio-player');
    
    if (playBtn) {
      playBtn.innerHTML = this.isPlaying ? 
        '<i class="fa-solid fa-pause"></i>' : 
        '<i class="fa-solid fa-play"></i>';
    }
    
    if (player) {
      player.classList.toggle('playing', this.isPlaying);
    }
  }
  
  updateProgress() {
    const progressBar = document.getElementById('progress');
    const percentage = Math.min(100, (this.progress / this.duration) * 100);
    
    if (progressBar) {
      progressBar.style.width = percentage + '%';
    }
    
    this.updateTimeDisplay();
  }
  
  updateTimeDisplay() {
    const display = document.getElementById('timeDisplay');
    if (!display) return;
    
    const formatTime = (seconds) => {
      const min = Math.floor(seconds / 60);
      const sec = Math.floor(seconds % 60);
      return `${min}:${sec.toString().padStart(2, '0')}`;
    };
    
    display.textContent = `${formatTime(this.progress)} / ${formatTime(this.duration)}`;
  }
  
  clearInterval() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}

// Inicializar player
const voicePlayer = new VoicePlayer();

// Funções globais para compatibilidade
window.runScript = () => voicePlayer.start();
window.togglePlayPause = () => voicePlayer.togglePlayPause();