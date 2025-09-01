// Gerenciador de armazenamento local
class StorageManager {
  constructor() {
    this.prefix = 'allinone_';
  }
  
  // Salvar configurações de voz
  saveVoiceSettings(settings) {
    try {
      localStorage.setItem(this.prefix + 'voice_settings', JSON.stringify(settings));
      return true;
    } catch (error) {
      console.warn('Erro ao salvar configurações:', error);
      return false;
    }
  }
  
  // Carregar configurações de voz
  loadVoiceSettings() {
    try {
      const saved = localStorage.getItem(this.prefix + 'voice_settings');
      return saved ? JSON.parse(saved) : this.getDefaultSettings();
    } catch (error) {
      console.warn('Erro ao carregar configurações:', error);
      return this.getDefaultSettings();
    }
  }
  
  // Configurações padrão
  getDefaultSettings() {
    return {
      voice: 'zephiro',
      speed: 1.15,
      quality: 'standard',
      mode: 'single'
    };
  }
  
  // Salvar histórico de textos
  saveTextHistory(text) {
    try {
      let history = this.getTextHistory();
      history.unshift({
        text: text,
        timestamp: Date.now(),
        id: Math.random().toString(36).substr(2, 9)
      });
      
      // Manter apenas os últimos 20 textos
      history = history.slice(0, 20);
      
      localStorage.setItem(this.prefix + 'text_history', JSON.stringify(history));
      return true;
    } catch (error) {
      console.warn('Erro ao salvar histórico:', error);
      return false;
    }
  }
  
  // Obter histórico de textos
  getTextHistory() {
    try {
      const saved = localStorage.getItem(this.prefix + 'text_history');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.warn('Erro ao carregar histórico:', error);
      return [];
    }
  }
  
  // Limpar histórico
  clearHistory() {
    try {
      localStorage.removeItem(this.prefix + 'text_history');
      return true;
    } catch (error) {
      console.warn('Erro ao limpar histórico:', error);
      return false;
    }
  }
}

// Instância global
window.storageManager = new StorageManager();