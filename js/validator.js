// Validador de entrada
class InputValidator {
  static validateText(text, maxLength = 1000) {
    if (!text || typeof text !== 'string') {
      return { valid: false, error: 'Texto inválido' };
    }
    
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return { valid: false, error: 'Texto não pode estar vazio' };
    }
    
    if (trimmed.length > maxLength) {
      return { valid: false, error: `Texto muito longo (máx. ${maxLength} caracteres)` };
    }
    
    return { valid: true, text: trimmed };
  }
  
  static sanitizeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
  
  static showError(message, element) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = 'color: #e74c3c; font-size: 12px; margin-top: 5px;';
    
    // Remove erro anterior
    const existingError = element.parentNode.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
    
    element.parentNode.appendChild(errorDiv);
    
    // Remove após 3 segundos
    setTimeout(() => errorDiv.remove(), 3000);
  }
  
  static clearErrors(container) {
    container.querySelectorAll('.error-message').forEach(el => el.remove());
  }
}