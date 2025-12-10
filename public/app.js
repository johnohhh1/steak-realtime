// STEAK Assistant - Main Application Logic
class STEAKAssistant {
    constructor() {
        this.ws = null;
        this.audioContext = null;
        this.mediaStream = null;
        this.currentStage = 0;
        this.responses = {
            sales: '',
            team: '',
            execution: '',
            actions: '',
            events: ''
        };

        this.questions = [
            {
                key: 'sales',
                text: "Let's start with Sales and Stats. Tell me about today's sales performance, labor percentages, and any key metrics.",
                label: 'Sales & Stats'
            },
            {
                key: 'team',
                text: "Now for Team and Talent. Tell me about staffing, any callouts, new hires, or team performance notes.",
                label: 'Team & Talent'
            },
            {
                key: 'execution',
                text: "Moving to Execution. How did we do on food quality, service times, cleanliness, and operational standards?",
                label: 'Execution'
            },
            {
                key: 'actions',
                text: "Next, Actions Taken. What corrections, coaching, or interventions happened during your shift?",
                label: 'Actions Taken'
            },
            {
                key: 'events',
                text: "Finally, Key Events. Tell me about any incidents, equipment issues, customer situations, or notable happenings.",
                label: 'Key Events'
            }
        ];

        this.initializeUI();
    }

    initializeUI() {
        this.elements = {
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            statusText: document.getElementById('statusText'),
            statusIndicator: document.querySelector('.status-dot'),
            currentQuestion: document.getElementById('currentQuestion'),
            progressFill: document.getElementById('progressFill'),
            transcriptSection: document.getElementById('transcriptSection'),
            transcriptBox: document.getElementById('transcriptBox'),
            notesSection: document.getElementById('notesSection'),
            notesOutput: document.getElementById('notesOutput'),
            noteDate: document.getElementById('noteDate'),
            copyBtn: document.getElementById('copyBtn'),
            newSessionBtn: document.getElementById('newSessionBtn')
        };

        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.stopBtn.addEventListener('click', () => this.stop());
        this.elements.copyBtn.addEventListener('click', () => this.copyNotes());
        this.elements.newSessionBtn.addEventListener('click', () => this.reset());
    }

    updateStatus(status, dotClass = '') {
        this.elements.statusText.textContent = status;
        this.elements.statusIndicator.className = 'status-dot ' + dotClass;
    }

    updateProgress() {
        const progress = (this.currentStage / this.questions.length) * 100;
        this.elements.progressFill.style.width = progress + '%';

        // Update step indicators
        this.questions.forEach((q, index) => {
            const stepElement = document.getElementById(`step${index + 1}`);
            if (index < this.currentStage) {
                stepElement.className = 'progress-step completed';
            } else if (index === this.currentStage) {
                stepElement.className = 'progress-step active';
            } else {
                stepElement.className = 'progress-step';
            }
        });
    }

    async start() {
        try {
            this.updateStatus('Initializing...', 'processing');

            // Initialize audio
            await this.initializeAudio();

            // Connect to our WebSocket proxy (ws:// for http, wss:// for https)
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${window.location.host}/realtime`;

            this.ws = new WebSocket(wsUrl);

            this.setupWebSocket();

            this.elements.startBtn.style.display = 'none';
            this.elements.stopBtn.style.display = 'flex';
            this.elements.transcriptSection.style.display = 'block';

        } catch (error) {
            console.error('Failed to start:', error);
            this.updateStatus('Error: ' + error.message, 'processing');
            alert('Failed to start assistant: ' + error.message);
        }
    }

    async initializeAudio() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
            sampleRate: 24000
        });

        // Resume audio context (required by browsers)
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }

        this.mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
                channelCount: 1,
                sampleRate: 24000,
                echoCancellation: true,
                noiseSuppression: true,
            }
        });

        const source = this.audioContext.createMediaStreamSource(this.mediaStream);
        const processor = this.audioContext.createScriptProcessor(4096, 1, 1);

        processor.onaudioprocess = (e) => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcm16 = this.convertFloat32ToPCM16(inputData);
                const base64Audio = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));

                this.ws.send(JSON.stringify({
                    type: 'input_audio_buffer.append',
                    audio: base64Audio
                }));
            }
        };

        source.connect(processor);
        processor.connect(this.audioContext.destination);
    }

    convertFloat32ToPCM16(float32Array) {
        const pcm16 = new Int16Array(float32Array.length);
        for (let i = 0; i < float32Array.length; i++) {
            const s = Math.max(-1, Math.min(1, float32Array[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return pcm16;
    }

    setupWebSocket() {
        this.ws.onopen = () => {
            console.log('WebSocket connected to proxy');

            // Initialize session through proxy
            this.ws.send(JSON.stringify({
                type: 'session.init'
            }));
        };

        this.ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            this.handleRealtimeMessage(message);
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            this.updateStatus('Connection error', 'processing');
        };

        this.ws.onclose = () => {
            console.log('WebSocket closed');
            this.updateStatus('Disconnected', 'processing');
        };
    }

    handleRealtimeMessage(message) {
        console.log('Received:', message.type);

        switch (message.type) {
            case 'session.created':
                console.log('Session created - configuring...');
                // Configure session settings
                this.ws.send(JSON.stringify({
                    type: 'session.update',
                    session: {
                        modalities: ['text', 'audio'],
                        instructions: 'You are a helpful assistant guiding a restaurant manager through shift notes. Keep responses brief and conversational.',
                        voice: 'alloy',
                        input_audio_format: 'pcm16',
                        output_audio_format: 'pcm16',
                        input_audio_transcription: {
                            model: 'whisper-1'
                        },
                        turn_detection: {
                            type: 'server_vad',
                            threshold: 0.5,
                            prefix_padding_ms: 300,
                            silence_duration_ms: 500
                        }
                    }
                }));

                // Ask first question
                this.askCurrentQuestion();
                break;

            case 'response.audio.delta':
                if (message.delta) {
                    this.playAudioChunk(message.delta);
                }
                break;

            case 'response.audio.done':
                console.log('Audio playback complete');
                break;

            case 'response.audio_transcript.done':
                console.log('Assistant said:', message.transcript);
                break;

            case 'conversation.item.input_audio_transcription.completed':
                const transcript = message.transcript;
                console.log('User said:', transcript);
                this.handleUserResponse(transcript);
                break;

            case 'input_audio_buffer.speech_started':
                this.updateStatus('Listening...', 'listening');
                break;

            case 'input_audio_buffer.speech_stopped':
                this.updateStatus('Processing...', 'processing');
                break;

            case 'response.done':
                if (this.currentStage < this.questions.length) {
                    this.updateStatus('Waiting for your response...', 'listening');
                }
                break;

            case 'error':
                console.error('Realtime API error:', message.error);
                this.updateStatus('Error: ' + message.error.message, 'processing');
                break;
        }
    }

    playAudioChunk(base64Audio) {
        try {
            // Decode and play audio response from assistant
            const audioData = atob(base64Audio);
            const audioArray = new Uint8Array(audioData.length);
            for (let i = 0; i < audioData.length; i++) {
                audioArray[i] = audioData.charCodeAt(i);
            }

            const int16Array = new Int16Array(audioArray.buffer);
            const float32Array = new Float32Array(int16Array.length);
            for (let i = 0; i < int16Array.length; i++) {
                float32Array[i] = int16Array[i] / (int16Array[i] < 0 ? 0x8000 : 0x7FFF);
            }

            const audioBuffer = this.audioContext.createBuffer(1, float32Array.length, 24000);
            audioBuffer.getChannelData(0).set(float32Array);

            const source = this.audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.audioContext.destination);
            source.start();
        } catch (error) {
            console.error('Error playing audio chunk:', error);
        }
    }

    askCurrentQuestion() {
        if (this.currentStage >= this.questions.length) {
            this.generateFinalNotes();
            return;
        }

        const question = this.questions[this.currentStage];
        this.elements.currentQuestion.textContent = question.text;
        this.updateProgress();

        // Make the assistant speak the question
        this.ws.send(JSON.stringify({
            type: 'response.create',
            response: {
                modalities: ['text', 'audio'],
                instructions: `Say this question out loud, then wait for the user to respond: "${question.text}"`
            }
        }));
    }

    handleUserResponse(transcript) {
        const question = this.questions[this.currentStage];
        this.responses[question.key] = transcript;

        // Update transcript display
        this.elements.transcriptBox.innerHTML += `<div><strong>${question.label}:</strong> ${transcript}</div>`;
        this.elements.transcriptBox.scrollTop = this.elements.transcriptBox.scrollHeight;

        // Move to next question
        this.currentStage++;

        if (this.currentStage < this.questions.length) {
            setTimeout(() => this.askCurrentQuestion(), 1000);
        } else {
            this.generateFinalNotes();
        }
    }

    generateFinalNotes() {
        const today = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        this.elements.noteDate.textContent = today;

        const notes = `Shift Notes – ${today}

Sales & Stats:
${this.responses.sales}

Team & Talent:
${this.responses.team}

Execution:
${this.responses.execution}

Actions Taken:
${this.responses.actions}

Key Events:
${this.responses.events}`;

        this.elements.notesOutput.textContent = notes;
        this.elements.notesSection.style.display = 'block';

        this.updateStatus('Session complete!', '');
        this.elements.currentQuestion.textContent = 'Your shift notes are ready!';
        this.updateProgress();

        // Stop recording
        this.stop();
    }

    copyNotes() {
        const notes = this.elements.notesOutput.textContent;
        navigator.clipboard.writeText(notes).then(() => {
            const originalText = this.elements.copyBtn.innerHTML;
            this.elements.copyBtn.innerHTML = '<span class="btn-icon">✓</span> Copied!';
            setTimeout(() => {
                this.elements.copyBtn.innerHTML = originalText;
            }, 2000);
        });
    }

    stop() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }

        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }

        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }

        this.elements.stopBtn.style.display = 'none';

        if (this.currentStage < this.questions.length) {
            this.elements.startBtn.style.display = 'flex';
            this.updateStatus('Stopped', '');
        }
    }

    reset() {
        this.currentStage = 0;
        this.responses = {
            sales: '',
            team: '',
            execution: '',
            actions: '',
            events: ''
        };

        this.elements.transcriptBox.innerHTML = '';
        this.elements.notesSection.style.display = 'none';
        this.elements.transcriptSection.style.display = 'none';
        this.elements.startBtn.style.display = 'flex';
        this.elements.currentQuestion.textContent = 'Press "Start Assistant" to begin';
        this.updateStatus('Ready to start', '');
        this.elements.progressFill.style.width = '0%';

        this.questions.forEach((_, index) => {
            const stepElement = document.getElementById(`step${index + 1}`);
            stepElement.className = 'progress-step';
        });
    }
}

// Initialize the assistant when page loads
document.addEventListener('DOMContentLoaded', () => {
    const assistant = new STEAKAssistant();
});
