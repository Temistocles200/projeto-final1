<?php
// Carrega configurações
require_once __DIR__ . '/config.php';

// Configurações de segurança
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Função para resposta JSON padronizada
function sendJsonResponse($data, $httpCode = 200) {
    http_response_code($httpCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    return;
}

// Função para validar entrada
function validateInput($input) {
    if (!is_array($input)) {
        return false;
    }
    
    if (!isset($input['prompt']) || !is_string($input['prompt'])) {
        return false;
    }
    
    $prompt = trim($input['prompt']);
    if (empty($prompt) || strlen($prompt) > 1000) {
        return false;
    }
    
    return $prompt;
}

try {
    // Recebe e valida os dados
    $rawInput = file_get_contents('php://input');
    if ($rawInput === false) {
        throw new Exception('Erro ao ler dados de entrada');
    }
    
    $input = json_decode($rawInput, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('JSON inválido: ' . json_last_error_msg());
    }
    
    $prompt = validateInput($input);
    if ($prompt === false) {
        sendJsonResponse(['error' => 'Prompt inválido ou muito longo (máx. 1000 caracteres)'], 400);
        return;
    }
    
    // Carrega a chave da API de variável de ambiente
    $apiKey = getenv('GEMINI_API_KEY');
    if (!$apiKey) {
        throw new Exception('Chave da API não configurada');
    }

    // Sanitiza o prompt
    $sanitizedPrompt = htmlspecialchars($prompt, ENT_QUOTES, 'UTF-8');
    
    $data = [
        'contents' => [
            [
                'parts' => [
                    ['text' => 'Responda sempre em português brasileiro: ' . $sanitizedPrompt]
                ]
            ]
        ],
        'generationConfig' => [
            'temperature' => 0.7,
            'maxOutputTokens' => 300,
            'topP' => 0.8,
            'topK' => 40
        ],
        'systemInstruction' => [
            'parts' => [
                ['text' => 'Você é um assistente que sempre responde em português brasileiro de forma clara e útil.']
            ]
        ],
        'safetySettings' => [
            [
                'category' => 'HARM_CATEGORY_HARASSMENT',
                'threshold' => 'BLOCK_MEDIUM_AND_ABOVE'
            ],
            [
                'category' => 'HARM_CATEGORY_HATE_SPEECH',
                'threshold' => 'BLOCK_MEDIUM_AND_ABOVE'
            ]
        ]
    ];

    $url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' . urlencode($apiKey);
    
    $ch = curl_init($url);
    if ($ch === false) {
        throw new Exception('Erro ao inicializar cURL');
    }
    
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($data),
        CURLOPT_TIMEOUT => 30,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_MAXREDIRS => 0
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);
    
    if ($response === false || !empty($curlError)) {
        throw new Exception('Erro de conexão: ' . $curlError);
    }
    
    if ($httpCode !== 200) {
        throw new Exception('Erro HTTP: ' . $httpCode);
    }
    
    $result = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Resposta JSON inválida da API');
    }
    
    // Processa a resposta da API
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $text = trim($result['candidates'][0]['content']['parts'][0]['text']);
        // Remove possíveis caracteres perigosos
        $text = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
        sendJsonResponse(['text' => $text]);
    } else {
        $errorMsg = isset($result['error']['message']) 
            ? htmlspecialchars($result['error']['message'], ENT_QUOTES, 'UTF-8')
            : 'Resposta inesperada da API';
        sendJsonResponse(['error' => 'Erro da API: ' . $errorMsg], 500);
    }
    
} catch (Exception $e) {
    error_log('Erro na API Gemini: ' . $e->getMessage());
    sendJsonResponse(['error' => 'Erro interno do servidor'], 500);
}
?>