// Menu lateral toggle
document.getElementById('open_btn').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open-sidebar');
});

const searchInput = document.getElementById('searchInput');
const originalPlaceholder = searchInput.placeholder;
const searchContainer = document.querySelector('.search');
const main = document.querySelector('main');

searchInput.addEventListener('focus', function () {
    this.style.transition = 'transform 0.3s ease';
    this.style.transform = 'translateY(-20px)';
});

searchInput.addEventListener('blur', function () {
    this.style.transform = 'translateY(0)';
});

// Função para sanitizar entrada do usuário
function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input.trim().replace(/[<>"'&]/g, function(match) {
        const map = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '&': '&amp;'
        };
        return map[match];
    });
}

// Função para validar entrada
function validateInput(input) {
    if (!input || typeof input !== 'string') return false;
    const trimmed = input.trim();
    return trimmed.length > 0 && trimmed.length <= 1000;
}

searchInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter' && validateInput(this.value)) {
        const sanitizedValue = sanitizeInput(this.value);
        
        let chatContainer = document.getElementById('chatContainer');
        if (!chatContainer) {
            chatContainer = document.createElement('div');
            chatContainer.id = 'chatContainer';
            chatContainer.style.cssText = 'max-width: 800px; margin: 0 auto 20px auto; padding: 20px;';
            main.insertBefore(chatContainer, searchContainer);
        }

        const userMessage = document.createElement('div');
        userMessage.style.cssText = 'display: flex; justify-content: flex-end; margin: 10px 0;';
        
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = 'background: #4f46e5; color: white; padding: 12px 16px; border-radius: 18px 18px 4px 18px; max-width: 30%; word-wrap: break-word;';
        messageDiv.textContent = sanitizedValue;
        userMessage.appendChild(messageDiv);
        chatContainer.appendChild(userMessage);
        
        // Enviar para API
        sendToAPI(sanitizedValue, chatContainer);

        const aiImage = document.getElementById('aiImage');
        if (aiImage) {
            aiImage.style.display = 'none';
        }

        userMessage.scrollIntoView({ behavior: 'smooth', block: 'end' });

        searchContainer.style.transition = 'margin-top 0.5s ease';
        searchContainer.style.marginTop = '565px';

        setTimeout(() => {
            searchContainer.style.position = 'fixed';
            searchContainer.style.bottom = '20px';
            searchContainer.style.left = '55%';
            searchContainer.style.transform = 'translateX(-50%)';
            searchContainer.style.margin = '0';
            searchContainer.style.zIndex = '1000';
            main.style.paddingBottom = '200px';
        }, 500);

        this.value = '';
        this.placeholder = originalPlaceholder;
    }
});

// Função para enviar dados para a API de forma segura
async function sendToAPI(prompt, chatContainer) {
    try {
        // Mostrar indicador de carregamento
        const loadingDiv = document.createElement('div');
        loadingDiv.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0;';
        loadingDiv.innerHTML = '<div style="background: #f0f0f0; color: #666; padding: 12px 16px; border-radius: 18px 4px 18px 18px; max-width: 70%;">Pensando...</div>';
        chatContainer.appendChild(loadingDiv);
        
        const response = await fetch('cod.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt: prompt })
        });
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Remover indicador de carregamento
        if (loadingDiv && loadingDiv.parentNode) {
            chatContainer.removeChild(loadingDiv);
        }
        
        // Mostrar resposta
        const aiMessage = document.createElement('div');
        aiMessage.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0;';
        
        const responseDiv = document.createElement('div');
        responseDiv.style.cssText = 'background: #f0f0f0; color: #333; padding: 12px 16px; border-radius: 18px 4px 18px 18px; max-width: 70%; word-wrap: break-word;';
        
        if (data.error) {
            responseDiv.textContent = 'Erro: ' + data.error;
            responseDiv.style.background = '#fee';
            responseDiv.style.color = '#c33';
            console.error('Erro da API:', data.error);
        } else {
            responseDiv.textContent = data.text || 'Resposta vazia';
        }
        
        aiMessage.appendChild(responseDiv);
        chatContainer.appendChild(aiMessage);
        
        // Scroll para a resposta
        aiMessage.scrollIntoView({ behavior: 'smooth', block: 'end' });
        
    } catch (error) {
        console.error('Erro na API:', error);
        
        // Remover indicador de carregamento se existir
        const loadingDiv = chatContainer.querySelector('div:last-child');
        if (loadingDiv && loadingDiv.textContent.includes('Pensando')) {
            chatContainer.removeChild(loadingDiv);
        }
        
        // Mostrar erro
        const errorMessage = document.createElement('div');
        errorMessage.style.cssText = 'display: flex; justify-content: flex-start; margin: 10px 0;';
        errorMessage.innerHTML = '<div style="background: #fee; color: #c33; padding: 12px 16px; border-radius: 18px 4px 18px 18px; max-width: 70%;">Erro de conexão. Verifique sua internet e tente novamente.</div>';
        chatContainer.appendChild(errorMessage);
    }
}

searchInput.addEventListener('input', function () {
    this.placeholder = this.value.length > 0 ? '' : originalPlaceholder;
});

// Reconhecimento de voz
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
        const currentText = searchInput.value;
        searchInput.value = currentText ? currentText + ' ' + texto : texto;
        iniciarBusca(searchInput.value);
    });

    recognition.addEventListener("error", (event) => {
        console.log("Erro no reconhecimento: ", event.error);
    });
} else {
    alert("Seu navegador não suporta reconhecimento de voz.");
}

function iniciarBusca(query) {
    console.log("Buscando por:", query);
}

//
// ✅ FUNCIONALIDADE PARA CARREGAR arquivos.html
//
document.getElementById('loadArquivos')?.addEventListener('click', function (e) {
    e.preventDefault();

    fetch('voz-neural.html')
        .then(response => {
            if (!response.ok) throw new Error('Erro ao carregar voz-neural.html');
            return response.text();
        })
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const newContent = doc.querySelector('.settings-container');

            const container = document.getElementById('dynamicContent');
            if (container) {
                container.innerHTML = '';
                container.appendChild(newContent);
            }

            attachScripts();
        })
        .catch(err => console.error('Erro ao carregar conteúdo:', err));
});

function attachScripts() {
    const slider = document.getElementById('temperatureSlider');
    const tempValue = document.getElementById('temperatureValue');
    if (slider && tempValue) {
        slider.addEventListener('input', () => {
            tempValue.textContent = parseFloat(slider.value).toFixed(2);
        });
    }

    const singleBtn = document.getElementById('singleSpeakerBtn');
    const multiBtn = document.getElementById('multiSpeakerBtn');

    if (singleBtn && multiBtn) {
        singleBtn.addEventListener('click', () => {
            singleBtn.classList.add('active');
            multiBtn.classList.remove('active');
        });

        multiBtn.addEventListener('click', () => {
            multiBtn.classList.add('active');
            singleBtn.classList.remove('active');
        });
    }
}


const singleBtn = document.getElementById('singleSpeakerBtn');
    const multiBtn = document.getElementById('multiSpeakerBtn');

    singleBtn.addEventListener('click', () => {
      singleBtn.classList.add('active');
      multiBtn.classList.remove('active');
    });

    multiBtn.addEventListener('click', () => {
      multiBtn.classList.add('active');
      singleBtn.classList.remove('active');
    });

    // Atualizar valor da temperatura
    const slider = document.getElementById('temperatureSlider');
    const tempValue = document.getElementById('temperatureValue');

    slider.addEventListener('input', () => {
      tempValue.textContent = parseFloat(slider.value).toFixed(2);
    });
