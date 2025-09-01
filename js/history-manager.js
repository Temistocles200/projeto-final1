// Gerenciador de histórico de textos
class HistoryManager {
  constructor() {
    this.isVisible = false;
    this.createHistoryPanel();
  }
  
  createHistoryPanel() {
    const panel = document.createElement('div');
    panel.id = 'historyPanel';
    panel.className = 'history-panel';
    panel.innerHTML = `
      <div class="history-header">
        <h3><i class="fa-solid fa-history"></i> Histórico de Textos</h3>
        <button class="close-history" onclick="historyManager.toggle()">✕</button>
      </div>
      <div class="history-content">
        <div class="history-actions">
          <button class="clear-history" onclick="historyManager.clearAll()">
            <i class="fa-solid fa-trash"></i> Limpar Tudo
          </button>
        </div>
        <div class="history-list" id="historyList">
          <!-- Histórico será carregado aqui -->
        </div>
      </div>
    `;
    
    panel.style.cssText = `
      position: fixed;
      top: 0;
      right: -400px;
      width: 400px;
      height: 100vh;
      background: white;
      box-shadow: -3px 0 15px rgba(0,0,0,0.2);
      z-index: 9999;
      transition: right 0.3s ease;
      display: flex;
      flex-direction: column;
    `;
    
    document.body.appendChild(panel);
    this.panel = panel;
    this.addStyles();
  }
  
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .history-header {
        padding: 20px;
        border-bottom: 1px solid #e5e7eb;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #f9fafb;
      }
      
      .history-header h3 {
        margin: 0;
        color: #374151;
        font-size: 16px;
      }
      
      .close-history {
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        color: #6b7280;
      }
      
      .history-content {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
      }
      
      .history-actions {
        margin-bottom: 20px;
      }
      
      .clear-history {
        background: #ef4444;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        transition: background 0.2s;
      }
      
      .clear-history:hover {
        background: #dc2626;
      }
      
      .history-item {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 12px;
        cursor: pointer;
        transition: all 0.2s;
      }
      
      .history-item:hover {
        background: #e2e8f0;
        transform: translateY(-1px);
      }
      
      .history-text {
        font-size: 14px;
        color: #374151;
        margin-bottom: 8px;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      
      .history-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 12px;
        color: #6b7280;
      }
      
      .history-actions-item {
        display: flex;
        gap: 8px;
      }
      
      .use-text, .delete-item {
        background: none;
        border: none;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        transition: background 0.2s;
      }
      
      .use-text {
        color: #3b82f6;
        background: #dbeafe;
      }
      
      .use-text:hover {
        background: #bfdbfe;
      }
      
      .delete-item {
        color: #ef4444;
        background: #fee2e2;
      }
      
      .delete-item:hover {
        background: #fecaca;
      }
      
      .empty-history {
        text-align: center;
        color: #6b7280;
        font-style: italic;
        margin-top: 40px;
      }
    `;
    document.head.appendChild(style);
  }
  
  toggle() {
    this.isVisible = !this.isVisible;
    this.panel.style.right = this.isVisible ? '0' : '-400px';
    
    if (this.isVisible) {
      this.loadHistory();
    }
  }
  
  loadHistory() {
    const historyList = document.getElementById('historyList');
    const history = window.storageManager ? window.storageManager.getTextHistory() : [];
    
    if (history.length === 0) {
      historyList.innerHTML = '<div class="empty-history">Nenhum texto no histórico</div>';
      return;
    }
    
    historyList.innerHTML = history.map(item => `
      <div class="history-item" data-id="${item.id}">
        <div class="history-text">${item.text}</div>
        <div class="history-meta">
          <span>${this.formatDate(item.timestamp)}</span>
          <div class="history-actions-item">
            <button class="use-text" onclick="historyManager.useText('${item.id}')">
              <i class="fa-solid fa-play"></i> Usar
            </button>
            <button class="delete-item" onclick="historyManager.deleteItem('${item.id}')">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
  
  useText(id) {
    const history = window.storageManager ? window.storageManager.getTextHistory() : [];
    const item = history.find(h => h.id === id);
    
    if (item) {
      const textInput = document.getElementById('speaker1Text');
      if (textInput) {
        textInput.value = item.text;
      }
      
      this.toggle(); // Fechar painel
      
      // Notificar usuário
      if (window.apiConnector) {
        window.apiConnector.showNotification('✅ Texto carregado do histórico', 'success');
      }
    }
  }
  
  deleteItem(id) {
    if (confirm('Deseja remover este item do histórico?')) {
      let history = window.storageManager ? window.storageManager.getTextHistory() : [];
      history = history.filter(h => h.id !== id);
      
      if (window.storageManager) {
        localStorage.setItem('allinone_text_history', JSON.stringify(history));
      }
      
      this.loadHistory();
    }
  }
  
  clearAll() {
    if (confirm('Deseja limpar todo o histórico?')) {
      if (window.storageManager) {
        window.storageManager.clearHistory();
      }
      this.loadHistory();
    }
  }
  
  formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Agora';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm atrás';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h atrás';
    
    return date.toLocaleDateString('pt-BR');
  }
}

// Instância global
window.historyManager = new HistoryManager();