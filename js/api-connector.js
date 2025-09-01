// Conector para integração com API do chat
class APIConnector {
  constructor() {
    this.baseUrl = window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '');
    this.timeout = 30000;
  }
  
  // Enviar texto para a API Gemini e converter resposta em voz
  async processTextWithAI(text) {
    try {
      const response = await fetch(`${this.baseUrl}/cod.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: text }),
        signal: AbortSignal.timeout(this.timeout)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      return {
        success: true,
        text: data.text,
        originalPrompt: text
      };
      
    } catch (error) {
      console.error('Erro na API:', error);
      return {
        success: false,
        error: error.message,
        originalPrompt: text
      };
    }
  }
  
  // Processar e falar resposta da IA
  async processAndSpeak(prompt) {
    try {
      // Mostrar loading
      this.showProcessingState(true);
      
      // Processar com IA
      const result = await this.processTextWithAI(prompt);
      
      if (result.success) {
        // Adicionar ao histórico
        if (window.storageManager) {
          window.storageManager.saveTextHistory(result.text);
        }
        
        // Configurar texto no player
        const textInput = document.getElementById('speaker1Text');
        if (textInput) {
          textInput.value = result.text;
        }
        
        // Iniciar síntese de voz
        if (window.voicePlayer) {
          window.voicePlayer.speechTexts = [result.text];
          window.voicePlayer.start();
        }
        
        this.showNotification('✅ Texto processado e convertido em voz!', 'success');
        
      } else {
        this.showNotification('❌ Erro: ' + result.error, 'error');
      }
      
    } catch (error) {
      console.error('Erro no processamento:', error);
      this.showNotification('❌ Erro interno no processamento', 'error');
    } finally {
      this.showProcessingState(false);
    }
  }
  
  // Mostrar estado de processamento
  showProcessingState(isProcessing) {
    const button = document.querySelector('.run-button');
    if (button) {
      if (isProcessing) {
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processando...';
        button.disabled = true;
      } else {
        button.innerHTML = '<i class="fa-solid fa-cog"></i> Gerar';
        button.disabled = false;
      }
    }
  }
  
  // Mostrar notificação
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      z-index: 10000;
      animation: slideIn 0.3s ease;
      background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
  
  // Verificar status da API
  async checkAPIStatus() {
    try {
      const response = await fetch(`${this.baseUrl}/cod.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'teste' }),
        signal: AbortSignal.timeout(5000)
      });
      
      const data = await response.json();
      return !data.error || !data.error.includes('Chave da API não configurada');
      
    } catch (error) {
      return false;
    }
  }
}

// CSS para animações
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Instância global
window.apiConnector = new APIConnector();