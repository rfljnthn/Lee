const speechLogic = {
    recognition: null,
    isListening: false,
    onResultCallback: null,

    init: function() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Tu navegador no soporta reconocimiento de voz. Usa Chrome en Android.");
            return;
        }
        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'es-ES';
        this.recognition.continuous = true;
        this.recognition.interimResults = true;

        this.recognition.onresult = (event) => {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            if (this.onResultCallback) this.onResultCallback(transcript.trim().toLowerCase());
        };

        this.recognition.onerror = (event) => console.error("Error de voz:", event.error);
        this.recognition.onend = () => { if(this.isListening) this.recognition.start(); };
    },

    start: function(callback) {
        this.onResultCallback = callback;
        this.isListening = true;
        try { this.recognition.start(); } catch(e){}
    },

    stop: function() {
        this.isListening = false;
        this.onResultCallback = null;
        if(this.recognition) this.recognition.stop();
    },

    toggleListening: function() {
        const btn = document.getElementById('btn-mic');
        if (this.isListening) {
            this.stop();
            btn.innerText = "🎤 Empezar a leer";
        } else {
            this.start(appLogic.handleSpeechResult);
            btn.innerText = "🛑 Detener lectura";
        }
    },
    
    // Función de síntesis de voz (El ángel)
    speak: function(text) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-ES';
        utterance.rate = 0.8; // Más lento para niños
        window.speechSynthesis.speak(utterance);
    }
};

speechLogic.init();