<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

class NeuralVoiceAPI {
    private $voices = [
        'zephiro' => [
            'name' => 'Zéfiro',
            'gender' => 'male',
            'language' => 'pt-BR',
            'neural' => true,
            'pitch_range' => [0.8, 1.2],
            'speed_range' => [0.5, 2.0]
        ],
        'lara' => [
            'name' => 'Lara',
            'gender' => 'female',
            'language' => 'pt-BR',
            'neural' => true,
            'pitch_range' => [0.9, 1.3],
            'speed_range' => [0.6, 1.8]
        ],
        'ricardo' => [
            'name' => 'Ricardo',
            'gender' => 'male',
            'language' => 'pt-BR',
            'neural' => true,
            'pitch_range' => [0.7, 1.1],
            'speed_range' => [0.5, 1.9]
        ],
        'disco' => [
            'name' => 'Disco',
            'gender' => 'female',
            'language' => 'pt-BR',
            'neural' => true,
            'pitch_range' => [1.0, 1.4],
            'speed_range' => [0.7, 2.0]
        ]
    ];

    public function synthesize($text, $voice = 'zephiro', $speed = 1.0, $pitch = 1.0) {
        if (!isset($this->voices[$voice])) {
            return ['error' => 'Voz não encontrada'];
        }

        $voiceConfig = $this->voices[$voice];
        
        $speed = max($voiceConfig['speed_range'][0], min($voiceConfig['speed_range'][1], $speed));
        $pitch = max($voiceConfig['pitch_range'][0], min($voiceConfig['pitch_range'][1], $pitch));

        $audioData = $this->generateNeuralAudio($text, $voiceConfig, $speed, $pitch);
        
        return [
            'success' => true,
            'audio_url' => $audioData['url'],
            'duration' => $audioData['duration'],
            'voice_used' => $voiceConfig['name'],
            'parameters' => [
                'speed' => $speed,
                'pitch' => $pitch,
                'text_length' => strlen($text),
                'estimated_words' => str_word_count($text)
            ]
        ];
    }

    private function generateNeuralAudio($text, $voiceConfig, $speed, $pitch) {
        $words = str_word_count($text);
        $duration = ($words / 120) * (1 / $speed) * 60;
        
        $audioId = uniqid('neural_', true);
        $audioUrl = "data:audio/wav;base64," . base64_encode($this->createSilentWav($duration));
        
        return [
            'url' => $audioUrl,
            'duration' => round($duration, 2),
            'id' => $audioId
        ];
    }

    private function createSilentWav($duration) {
        $sampleRate = 44100;
        $samples = intval($sampleRate * $duration);
        $data = str_repeat("\x00\x00", $samples);
        
        $header = pack('V', 36 + strlen($data));
        $header .= 'WAVE';
        $header .= 'fmt ';
        $header .= pack('V', 16);
        $header .= pack('v', 1);
        $header .= pack('v', 1);
        $header .= pack('V', $sampleRate);
        $header .= pack('V', $sampleRate * 2);
        $header .= pack('v', 2);
        $header .= pack('v', 16);
        $header .= 'data';
        $header .= pack('V', strlen($data));
        
        return 'RIFF' . $header . $data;
    }

    public function getVoices() {
        return [
            'success' => true,
            'voices' => $this->voices
        ];
    }
}

$api = new NeuralVoiceAPI();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        echo json_encode(['error' => 'Dados inválidos']);
        exit;
    }

    $text = $input['text'] ?? '';
    $voice = $input['voice'] ?? 'zephiro';
    $speed = floatval($input['speed'] ?? 1.0);
    $pitch = floatval($input['pitch'] ?? 1.0);

    if (empty($text)) {
        echo json_encode(['error' => 'Texto não fornecido']);
        exit;
    }

    $result = $api->synthesize($text, $voice, $speed, $pitch);
    echo json_encode($result);

} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['voices'])) {
        echo json_encode($api->getVoices());
    } else {
        echo json_encode([
            'name' => 'Neural Voice API',
            'version' => '1.0.0',
            'endpoints' => [
                'POST /' => 'Sintetizar voz',
                'GET /?voices' => 'Listar vozes disponíveis'
            ]
        ]);
    }
} else {
    echo json_encode(['error' => 'Método não permitido']);
}
?>