<?php
// Debug simples da API
require_once __DIR__ . '/config.php';

echo "<h2>🔍 Debug da API Gemini</h2>";

// Verificar chave
$apiKey = getenv('GEMINI_API_KEY');
echo "<p><strong>1. Chave API:</strong> " . ($apiKey ? "✅ Configurada (" . substr($apiKey, 0, 10) . "...)" : "❌ Não encontrada") . "</p>";

if (!$apiKey) {
    echo "<p style='color: red;'><strong>ERRO:</strong> Configure o arquivo .env com sua chave da API</p>";
    echo "<p>1. Copie .env.example para .env<br>";
    echo "2. Obtenha sua chave em: <a href='https://makersuite.google.com/app/apikey' target='_blank'>Google AI Studio</a><br>";
    echo "3. Cole a chave no arquivo .env</p>";
    exit;
}

// Teste simples
echo "<p><strong>2. Testando API...</strong></p>";

$data = [
    'contents' => [['parts' => [['text' => 'Diga apenas: Funcionando']]]],
    'generationConfig' => ['maxOutputTokens' => 10]
];

$ch = curl_init('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' . $apiKey);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($data),
    CURLOPT_TIMEOUT => 10
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "<p><strong>3. Código HTTP:</strong> " . $httpCode . "</p>";

if ($response) {
    $result = json_decode($response, true);
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        echo "<p style='color: green;'><strong>✅ SUCESSO:</strong> " . $result['candidates'][0]['content']['parts'][0]['text'] . "</p>";
        echo "<p><strong>A API está funcionando!</strong> Você pode usar o chat normalmente.</p>";
    } else {
        echo "<p style='color: red;'><strong>❌ ERRO:</strong> " . ($result['error']['message'] ?? 'Resposta inválida') . "</p>";
        echo "<pre>" . htmlspecialchars(json_encode($result, JSON_PRETTY_PRINT)) . "</pre>";
    }
} else {
    echo "<p style='color: red;'><strong>❌ ERRO:</strong> Sem resposta da API</p>";
}
?>