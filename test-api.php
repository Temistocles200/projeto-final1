<?php
// Teste da API Gemini
require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

// Teste básico
echo "=== TESTE DA API GEMINI ===\n";

// 1. Verificar se a chave existe
$apiKey = getenv('GEMINI_API_KEY');
echo "1. Chave API: " . ($apiKey ? "✅ Configurada" : "❌ Não encontrada") . "\n";

if (!$apiKey) {
    echo "ERRO: Configure a chave no arquivo .env\n";
    exit;
}

// 2. Teste de conectividade
echo "2. Testando conectividade...\n";

$testData = [
    'contents' => [
        [
            'parts' => [
                ['text' => 'Diga apenas "olá"']
            ]
        ]
    ],
    'generationConfig' => [
        'temperature' => 0.1,
        'maxOutputTokens' => 10
    ]
];

$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' . urlencode($apiKey);

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($testData),
    CURLOPT_TIMEOUT => 30,
    CURLOPT_SSL_VERIFYPEER => true
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

echo "3. Código HTTP: " . $httpCode . "\n";
echo "4. Erro cURL: " . ($curlError ?: "Nenhum") . "\n";

if ($response) {
    $result = json_decode($response, true);
    echo "5. Resposta JSON: " . (json_last_error() === JSON_ERROR_NONE ? "✅ Válida" : "❌ Inválida") . "\n";
    
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        echo "6. Texto retornado: ✅ " . $result['candidates'][0]['content']['parts'][0]['text'] . "\n";
        echo "\n=== API FUNCIONANDO CORRETAMENTE ===\n";
    } else {
        echo "6. Erro da API: " . ($result['error']['message'] ?? 'Desconhecido') . "\n";
        echo "\nResposta completa:\n";
        print_r($result);
    }
} else {
    echo "5. Sem resposta da API\n";
}
?>