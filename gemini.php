<?php
// Carrega configurações
require_once __DIR__ . '/config.php';

// Headers de segurança
header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método não permitido');
    }

    $rawInput = file_get_contents('php://input');
    if ($rawInput === false) {
        throw new Exception('Erro ao ler dados');
    }

    $input = json_decode($rawInput, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('JSON inválido');
    }

    if (!isset($input['prompt']) || empty(trim($input['prompt']))) {
        throw new Exception('Prompt inválido');
    }

    $prompt = trim($input['prompt']);
    if (strlen($prompt) > 1000) {
        throw new Exception('Prompt muito longo');
    }

    $apiKey = getenv('GEMINI_API_KEY');
    if (!$apiKey) {
        throw new Exception('Chave da API não configurada');
    }

    $data = [
        'contents' => [
            [
                'parts' => [
                    ['text' => 'Responda sempre em português brasileiro: ' . $prompt]
                ]
            ]
        ],
        'generationConfig' => [
            'temperature' => 0.7,
            'maxOutputTokens' => 300
        ],
        'systemInstruction' => [
            'parts' => [
                ['text' => 'Você é um assistente que sempre responde em português brasileiro de forma clara e útil.']
            ]
        ]
    ];

    $ch = curl_init('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' . $apiKey);
    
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
        CURLOPT_SSL_VERIFYPEER => true
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    
    curl_close($ch);

    if ($response === false) {
        throw new Exception('Erro cURL: ' . $curlError);
    }

    if ($httpCode !== 200) {
        throw new Exception('Erro HTTP: ' . $httpCode);
    }

    $result = json_decode($response, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Resposta JSON inválida');
    }

    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $text = trim($result['candidates'][0]['content']['parts'][0]['text']);
        echo json_encode(['success' => true, 'text' => $text]);
    } else {
        $errorMsg = isset($result['error']['message']) ? $result['error']['message'] : 'Erro desconhecido';
        throw new Exception('Erro da API: ' . $errorMsg);
    }

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>