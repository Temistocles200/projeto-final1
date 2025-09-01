// Melhorador de áudio para voz mais natural
class AudioEnhancer {
  constructor() {
    this.audioContext = null;
    this.gainNode = null;
    this.compressor = null;
    this.filter = null;
  }
  
  async initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Compressor para suavizar a voz
      this.compressor = this.audioContext.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-24, this.audioContext.currentTime);
      this.compressor.knee.setValueAtTime(30, this.audioContext.currentTime);
      this.compressor.ratio.setValueAtTime(12, this.audioContext.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.audioContext.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.audioContext.currentTime);
      
      // Filtro para melhorar clareza
      this.filter = this.audioContext.createBiquadFilter();
      this.filter.type = 'highpass';
      this.filter.frequency.setValueAtTime(80, this.audioContext.currentTime);
      
      // Controle de volume
      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.setValueAtTime(0.8, this.audioContext.currentTime);
      
      // Conectar os nós
      this.filter.connect(this.compressor);
      this.compressor.connect(this.gainNode);
      this.gainNode.connect(this.audioContext.destination);
      
      return true;
    } catch (error) {
      console.warn('AudioContext não disponível:', error);
      return false;
    }
  }
  
  enhanceAudioElement(audioElement) {
    if (!this.audioContext) return;
    
    try {
      const source = this.audioContext.createMediaElementSource(audioElement);
      source.connect(this.filter);
      return true;
    } catch (error) {
      console.warn('Erro ao melhorar áudio:', error);
      return false;
    }
  }
  
  adjustForVoiceType(voiceType) {
    if (!this.audioContext) return;
    
    const settings = {
      'lara': { gain: 0.85, filterFreq: 100 },
      'disco': { gain: 0.9, filterFreq: 120 },
      'ricardo': { gain: 0.8, filterFreq: 60 },
      'zephiro': { gain: 0.85, filterFreq: 80 }
    };
    
    const config = settings[voiceType] || settings['zephiro'];
    
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(config.gain, this.audioContext.currentTime);
    }
    
    if (this.filter) {
      this.filter.frequency.setValueAtTime(config.filterFreq, this.audioContext.currentTime);
    }
  }
}

// Instância global
window.audioEnhancer = new AudioEnhancer();