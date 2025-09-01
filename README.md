# Allinone - Assistente IA

Sistema de chat com IA integrado usando Gemini API com recursos de síntese de voz.

## 🔧 Configuração

### 1. Variáveis de Ambiente
```bash
# Copie o arquivo de exemplo
copy .env.example .env

# Edite o .env e configure sua chave
GEMINI_API_KEY=sua_chave_real_aqui
```

### 2. Estrutura do Projeto
```
projeto final/
├── index.html          # Página principal
├── arquivos.html       # Gerenciador de arquivos/voz
├── cod.php            # API principal (melhorada)
├── gemini.php         # API alternativa
├── script.js          # JavaScript principal
├── style.css          # Estilos
├── config.php         # Configurações
├── .env.example       # Template de configuração
├── .gitignore         # Arquivos ignorados
└── README.md          # Este arquivo
```

## 🛡️ Melhorias de Segurança Implementadas

### ✅ **Correções Críticas**
- **Removidas chaves API hardcoded** - Agora usa variáveis de ambiente
- **Validação rigorosa de entrada** - Sanitização contra XSS
- **Headers de segurança** - Proteção contra ataques comuns
- **Tratamento de erros robusto** - Sem exposição de dados sensíveis

### ✅ **Validações Implementadas**
- Tamanho máximo de prompt (1000 caracteres)
- Sanitização de HTML/JavaScript
- Validação de JSON
- Timeouts de conexão
- Verificação SSL

### ✅ **Boas Práticas**
- Separação de configurações
- Logs de erro seguros
- Respostas JSON padronizadas
- Código modular e reutilizável

## 🚀 Como Usar

1. **Configure o ambiente:**
   - Instale XAMPP
   - Coloque os arquivos em `htdocs/projeto final/`
   - Configure o arquivo `.env`

2. **Acesse o sistema:**
   - Abra `http://localhost/projeto final/`
   - Digite suas perguntas no chat
   - Use o reconhecimento de voz (botão do microfone)

3. **Recursos disponíveis:**
   - Chat com IA (Gemini)
   - Síntese de voz neural
   - Interface responsiva
   - Múltiplas vozes e emoções

## ⚠️ Importante

- **NUNCA** commite o arquivo `.env`
- Use HTTPS em produção
- Configure rate limiting
- Monitore uso da API
- Mantenha as dependências atualizadas

## 🔒 Segurança

Este projeto implementa as melhores práticas de segurança:
- Proteção contra XSS
- Validação de entrada
- Headers de segurança
- Configuração segura de APIs
- Tratamento seguro de erros