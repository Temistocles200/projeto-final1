document.getElementById('open_btn').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open-sidebar');
});

// Funcionalidade do menu móvel
document.getElementById('mobile-menu-btn').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open-sidebar');
});

// Funcionalidade do menu clip
const clipBtn = document.getElementById('clipBtn');
const clipMenu = document.getElementById('clipMenu');

clipBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    clipMenu.style.display = clipMenu.style.display === 'block' ? 'none' : 'block';
});

// Fechar menu clip ao clicar nas opções
document.querySelectorAll('.clip-option').forEach(option => {
    option.addEventListener('click', function() {
        const optionType = this.dataset.option;
        console.log('Opção selecionada:', optionType);
        clipMenu.style.display = 'none';
        
        // Adicionar indicador visual na barra de pesquisa
        const searchInput = document.getElementById('searchInput');
        switch(optionType) {
            case 'think':
                searchInput.placeholder = '🧠 Pensando mais tempo... O que você quer saber?';
                break;
            case 'investigate':
                searchInput.placeholder = '🔍 Investigando a fundo... O que você quer saber?';
                break;
            case 'web':
                searchInput.placeholder = '🌐 Procurando na web... O que você quer saber?';
                break;
            case 'canvas':
                searchInput.placeholder = '🎨 Modo Canvas ativo... O que você quer criar?';
                break;
            case 'onedrive':
                searchInput.placeholder = '📁 OneDrive conectado... O que você quer saber?';
                break;
            case 'sharepoint':
                searchInput.placeholder = '🔗 SharePoint conectado... O que você quer saber?';
                break;
        }
    });
});

// Fechar menus ao clicar fora
document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('sidebar');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const openBtn = document.getElementById('open_btn');
    
    // Fechar menu clip se clicar fora
    if (!clipBtn.contains(event.target) && !clipMenu.contains(event.target)) {
        clipMenu.style.display = 'none';
    }
    
    if (window.innerWidth <= 768 && 
        !sidebar.contains(event.target) && 
        !mobileBtn.contains(event.target) && 
        !openBtn.contains(event.target)) {
        sidebar.classList.remove('open-sidebar');
    }
});

const searchInput = document.getElementById('searchInput');
const originalPlaceholder = searchInput.placeholder;
const searchContainer = document.querySelector('.search');
const main = document.querySelector('main');

searchInput.addEventListener('focus', function() {
    this.style.transition = 'transform 0.3s ease';
    this.style.transform = 'translateY(-20px)';
});

searchInput.addEventListener('blur', function() {
    this.style.transform = 'translateY(0)';
});

searchInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && this.value.trim() !== '') {
        const texto = this.value.trim();
        
        // Validação básica de entrada
        if (texto.length > 1000) {
            alert('Texto muito longo. Máximo 1000 caracteres.');
            return;
        }
        
        // Criar container de mensagens se não existir
        let chatContainer = document.getElementById('chatContainer');
        if (!chatContainer) {
            chatContainer = document.createElement('div');
            chatContainer.id = 'chatContainer';
            chatContainer.style.cssText = 'max-width: 800px; margin: 0 auto 20px auto; padding: 20px;';
            main.insertBefore(chatContainer, searchContainer);
        }
        
        // Criar mensagem do usuário
        const userMessage = document.createElement('div');
        userMessage.style.cssText = 'display: flex; justify-content: flex-end; margin: 10px 0;';
        userMessage.innerHTML = `<div style="background: #4f46e5; color: white; padding: 12px 16px; border-radius: 18px 18px 4px 18px; max-width: 70%; word-wrap: break-word;">${texto}</div>`;
        chatContainer.appendChild(userMessage);
        
        // Esconder a imagem AI
        const aiImage = document.getElementById('aiImage');
        if (aiImage) {
            aiImage.style.display = 'none';
        }
        
        // Scroll automático para a nova mensagem
        userMessage.scrollIntoView({ behavior: 'smooth', block: 'end' });
        
        // Animar barra para baixo
        searchContainer.style.transition = 'margin-top 0.5s ease';
        searchContainer.style.marginTop = '565px';
        
        // Após a animação, tornar a barra fixa
        setTimeout(() => {
            searchContainer.style.position = 'fixed';
            searchContainer.style.bottom = '20px';
            searchContainer.style.left = '50%';
            searchContainer.style.transform = 'translateX(-50%)';
            searchContainer.style.margin = '0';
            searchContainer.style.zIndex = '1000';
            main.style.paddingBottom = '200px';
        }, 500);
        
        // Mensagem "pensando..."
        const thinking = document.createElement('div');
        thinking.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
        thinking.innerHTML = `
            <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
            <div style="background: #f3f4f6; color: #374151; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%;">Pensando...</div>
        `;
        chatContainer.appendChild(thinking);
        thinking.scrollIntoView({ behavior: 'smooth', block: 'end' });
        
        // Chamada à API com tratamento de erro melhorado
        fetch('gemini.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: texto })
        })
        .then(res => {
            if (!res.ok) {
                throw new Error(`Erro HTTP: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            chatContainer.removeChild(thinking);
            
            if (!data.success) {
                throw new Error(data.error || 'Erro desconhecido da API');
            }
            
            // Criar resposta da AI
            const aiResponse = document.createElement('div');
            aiResponse.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
            aiResponse.innerHTML = `
                <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
                <div style="background: #f3f4f6; color: #374151; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%; word-wrap: break-word;">${data.text || 'Resposta vazia'}</div>
            `;
            chatContainer.appendChild(aiResponse);
            aiResponse.scrollIntoView({ behavior: 'smooth', block: 'end' });
        })
        .catch(error => {
            chatContainer.removeChild(thinking);
            
            console.error('Erro na API:', error);
            
            const errorResponse = document.createElement('div');
            errorResponse.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0; align-items: flex-start;';
            errorResponse.innerHTML = `
                <img src="AI.jpg" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover;" alt="AI">
                <div style="background: #fee2e2; color: #dc2626; padding: 12px 16px; border-radius: 18px 18px 18px 4px; max-width: 70%;">❌ ${error.message}</div>
            `;
            chatContainer.appendChild(errorResponse);
            errorResponse.scrollIntoView({ behavior: 'smooth', block: 'end' });
        });
        
        // Limpar input
        this.value = '';
        this.placeholder = originalPlaceholder;
    }
});

searchInput.addEventListener('input', function() {
    if (this.value.length > 0) {
        this.placeholder = '';
    } else {
        this.placeholder = originalPlaceholder;
    }
});

// Funcionalidade do microfone
const voiceBtn = document.getElementById("voiceBtn");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.continuous = false;

    function showMicPermissionModal() {
        const modal = document.createElement('div');
        modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 9999;';
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = 'background: white; padding: 30px; border-radius: 10px; text-align: center; max-width: 400px;';
        
        modalContent.innerHTML = `
            <h3>Permitir acesso ao microfone?</h3>
            <p>Este site gostaria de usar seu microfone</p>
            <div style="margin-top: 20px;">
                <button class="allowAlways" style="background: #4f46e5; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Permitir ao acessar o site</button><br>
                <button class="allowOnce" style="background: #6b7280; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Permitir apenas desta vez</button><br>
                <button class="neverAllow" style="background: #ef4444; color: white; border: none; padding: 10px 20px; margin: 5px; border-radius: 5px; cursor: pointer;">Nunca permitir</button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        modalContent.querySelector('.allowAlways').onclick = () => {
            localStorage.setItem('micPermission', 'always');
            document.body.removeChild(modal);
            startRecognition();
        };
        
        modalContent.querySelector('.allowOnce').onclick = () => {
            document.body.removeChild(modal);
            startRecognition();
        };
        
        modalContent.querySelector('.neverAllow').onclick = () => {
            localStorage.setItem('micPermission', 'never');
            document.body.removeChild(modal);
        };
    }

    function startRecognition() {
        voiceBtn.style.color = '#ef4444';
        recognition.start();
    }

    voiceBtn.addEventListener("click", () => {
        const permission = localStorage.getItem('micPermission');
        if (permission === 'never') {
            alert('Acesso ao microfone foi negado.');
        } else if (permission === 'always') {
            startRecognition();
        } else {
            showMicPermissionModal();
        }
    });

    recognition.addEventListener("start", () => {
        voiceBtn.style.color = '#ef4444';
    });

    recognition.addEventListener("end", () => {
        voiceBtn.style.color = '#4b4b4b';
    });

    recognition.addEventListener("result", (event) => {
        const texto = event.results[0][0].transcript;
        searchInput.value = texto;
        
        // Simular Enter para enviar a mensagem
        const enterEvent = new KeyboardEvent('keypress', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
        });
        searchInput.dispatchEvent(enterEvent);
    });

    recognition.addEventListener("error", (event) => {
        console.log("Erro no reconhecimento: ", event.error);
        voiceBtn.style.color = '#4b4b4b';
        
        if (event.error === 'not-allowed') {
            alert('Permissão de microfone negada. Verifique as configurações do navegador.');
        }
    });
} else {
    alert("Seu navegador não suporta reconhecimento de voz.");
}