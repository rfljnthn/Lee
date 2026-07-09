const appLogic = {
    currentUser: null,
    currentStory: ["Dios", "creó", "el", "cielo", "y", "la", "tierra"], // Historia de ejemplo
    
    showScreen: function(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
        speechLogic.stop();
    },

    // Perfiles
    renderProfiles: function() {
        const list = document.getElementById('profile-list');
        list.innerHTML = '';
        StorageHelper.getProfiles().forEach(p => {
            const btn = document.createElement('button');
            btn.innerText = p.name;
            btn.onclick = () => appLogic.selectProfile(p);
            list.appendChild(btn);
        });
    },

    createProfile: function() {
        const name = document.getElementById('new-profile-name').value;
        if (name) {
            StorageHelper.addProfile(name);
            this.renderProfiles();
            document.getElementById('new-profile-name').value = '';
        }
    },

    selectProfile: function(profile) {
        this.currentUser = profile;
        document.getElementById('welcome-message').innerText = `¡Hola, ${profile.name}!`;
        this.updateStatsUI();
        this.showScreen('screen-home');
        this.renderStories();
    },

    updateStatsUI: function() {
        document.getElementById('star-count').innerText = this.currentUser.stars;
        const rewardsList = document.getElementById('rewards-list');
        rewardsList.innerHTML = '';
        this.currentUser.rewards.forEach(r => {
            const li = document.createElement('li');
            li.innerText = r;
            rewardsList.appendChild(li);
        });
    },

    // Lectura
    renderStories: function() {
        const list = document.getElementById('story-list');
        list.innerHTML = '<button onclick="appLogic.openStory()">1. La Creación</button>';
    },

    openStory: function() {
        this.showScreen('screen-reading');
        document.getElementById('story-title').innerText = "La Creación";
        const content = document.getElementById('story-content');
        content.innerHTML = '';
        
        this.currentStory.forEach((word, index) => {
            const span = document.createElement('span');
            span.innerText = word + " ";
            span.className = 'word';
            span.id = 'word-' + index;
            span.onclick = () => speechLogic.speak(word); // Ayuda al tocar
            content.appendChild(span);
        });
    },

    playAngelAudio: function() {
        speechLogic.speak(this.currentStory.join(" "));
    },

    handleSpeechResult: function(transcript) {
        document.getElementById('speech-feedback').innerText = "Escuchando: " + transcript;
        
        // Lógica de coincidencia simple
        const wordsSpoken = transcript.split(" ");
        appLogic.currentStory.forEach((word, index) => {
            const cleanWord = word.toLowerCase().replace(/[.,]/g, '');
            if (wordsSpoken.includes(cleanWord)) {
                document.getElementById('word-' + index).classList.add('correct');
            }
        });
    },

    finishReading: function() {
        this.currentUser.stars += 10;
        // Dar recompensa aleatoria
        const randomReward = BiblicalRewards[Math.floor(Math.random() * BiblicalRewards.length)];
        if (!this.currentUser.rewards.includes(randomReward)) {
            this.currentUser.rewards.push(randomReward);
            speechLogic.speak(randomReward);
            alert("¡Nueva enseñanza ganada!\n" + randomReward);
        }
        StorageHelper.updateProfile(this.currentUser);
        this.updateStatsUI();
        this.showScreen('screen-home');
    },

    // Minijuego "¡Listo!"
    gameTarget: "",
    gameInterval: null,

    startGame: function() {
        this.showScreen('screen-game');
        this.nextGameWord();
        speechLogic.start((transcript) => {
            if (transcript.includes('listo')) appLogic.checkGameWin();
        });
    },

    nextGameWord: function() {
        this.gameTarget = "dios"; // Palabra objetivo basada en la lectura
        document.getElementById('target-word').innerText = this.gameTarget;
        
        const distractors = ["cielo", "tierra", "creó", "dios", "luz", "agua"];
        let count = 0;
        
        this.gameInterval = setInterval(() => {
            const display = document.getElementById('game-word-display');
            const randomWord = distractors[Math.floor(Math.random() * distractors.length)];
            display.innerText = randomWord;
            display.onclick = () => { if(randomWord === this.gameTarget) appLogic.checkGameWin(); };
            
            count++;
            if(count > 12) {
                clearInterval(this.gameInterval);
                document.getElementById('game-feedback').innerText = "Fin del juego. ¡Intenta de nuevo!";
                setTimeout(() => this.showScreen('screen-home'), 2000);
            }
        }, 2000); // Cambia de palabra cada 2 segundos
    },

    checkGameWin: function() {
        const currentDisplayed = document.getElementById('game-word-display').innerText.toLowerCase();
        if (currentDisplayed === this.gameTarget) {
            clearInterval(this.gameInterval);
            document.getElementById('game-feedback').innerText = "¡Excelente! Encontraste la palabra.";
            speechLogic.speak("¡Excelente!");
            this.currentUser.stars += 5;
            StorageHelper.updateProfile(this.currentUser);
            setTimeout(() => this.showScreen('screen-home'), 2000);
        }
    }
};

// Iniciar app
appLogic.renderProfiles();