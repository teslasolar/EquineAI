// ============================================
// EQUINE AI — Main Application Controller
// Mr. Ed 2.0 — Horse Translation System
// Entry point: ties together all modules
// ============================================

import { EquineAnalyzer } from './equine-analyzer.js';
import { Translator } from './translator.js';
import { DemoMode } from './demo-mode.js';
import { VisionPipeline } from './vision.js';

class EquineAI {
  constructor() {
    // Modules
    this.analyzer = new EquineAnalyzer();
    this.translator = new Translator();
    this.vision = new VisionPipeline();
    this.demo = null;

    // State
    this.mode = 'demo'; // 'demo', 'camera', 'upload'
    this.running = false;
    this.analysisInterval = null;
    this.lastAnalysis = null;

    // DOM elements
    this.els = {};

    // Boot
    this._init();
  }

  async _init() {
    this._cacheDOM();
    this._bindEvents();
    await this._boot();
  }

  _cacheDOM() {
    this.els = {
      loadingOverlay: document.getElementById('loading-overlay'),
      loadingBarFill: document.getElementById('loading-bar-fill'),
      loadingStatus: document.getElementById('loading-status'),
      app: document.getElementById('app'),
      videoCanvas: document.getElementById('video-canvas'),
      overlayCanvas: document.getElementById('overlay-canvas'),
      videoElement: document.getElementById('video-element'),
      fileInput: document.getElementById('file-input'),
      btnDemo: document.getElementById('btn-demo'),
      btnCamera: document.getElementById('btn-camera'),
      btnUpload: document.getElementById('btn-upload'),
      btnInfo: document.getElementById('btn-info'),
      btnCloseModal: document.getElementById('btn-close-modal'),
      infoModal: document.getElementById('info-modal'),
      hudSource: document.getElementById('hud-source'),
      hudFps: document.getElementById('hud-fps'),
      hudDetection: document.getElementById('hud-detection'),
      hudModel: document.getElementById('hud-model'),
      primaryEmotion: document.getElementById('primary-emotion'),
      emotionSubtext: document.getElementById('emotion-subtext'),
      emotionBars: document.getElementById('emotion-bars'),
      speechBubble: document.getElementById('speech-bubble'),
      horseName: document.getElementById('horse-name'),
      translationText: document.getElementById('translation-text'),
      historyLog: document.getElementById('history-log'),
      chatInput: document.getElementById('chat-input'),
      btnSend: document.getElementById('btn-send'),
      // Feature readouts
      featEarL: document.getElementById('feat-ear-l'),
      featEarR: document.getElementById('feat-ear-r'),
      featEwi: document.getElementById('feat-ewi'),
      featNfi: document.getElementById('feat-nfi'),
      featHead: document.getElementById('feat-head'),
      featTail: document.getElementById('feat-tail'),
      featBpm: document.getElementById('feat-bpm'),
      featAsym: document.getElementById('feat-asym'),
    };
  }

  _bindEvents() {
    this.els.btnDemo.addEventListener('click', () => this._switchMode('demo'));
    this.els.btnCamera.addEventListener('click', () => this._switchMode('camera'));
    this.els.btnUpload.addEventListener('click', () => {
      this.els.fileInput.click();
    });
    this.els.fileInput.addEventListener('change', (e) => this._handleFileUpload(e));
    this.els.btnInfo.addEventListener('click', () => this._toggleModal(true));
    this.els.btnCloseModal.addEventListener('click', () => this._toggleModal(false));
    this.els.infoModal.addEventListener('click', (e) => {
      if (e.target === this.els.infoModal) this._toggleModal(false);
    });
    this.els.btnSend.addEventListener('click', () => this._sendChat());
    this.els.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._sendChat();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this._toggleModal(false);
    });
  }

  async _boot() {
    const status = this.els.loadingStatus;
    const bar = this.els.loadingBarFill;

    // Phase 1: Initialize UI
    status.textContent = 'Initializing neural hay-bale processor...';
    bar.style.width = '10%';
    await this._delay(400);

    // Phase 2: Load TF.js model
    status.textContent = 'Loading computer vision model...';
    bar.style.width = '25%';

    const modelLoaded = await this.vision.loadModel((msg) => {
      status.textContent = msg;
    });

    bar.style.width = '60%';
    await this._delay(300);

    if (modelLoaded) {
      this.els.hudModel.textContent = 'COCO-SSD: READY';
    } else {
      this.els.hudModel.textContent = 'COCO-SSD: OFFLINE';
    }

    // Phase 3: Initialize translation engine
    status.textContent = 'Calibrating horse personality matrix...';
    bar.style.width = '80%';
    await this._delay(400);

    // Set horse name
    this.els.horseName.textContent = this.translator.getHorseName();

    // Phase 4: Start demo mode
    status.textContent = 'Deploying barn cam simulation...';
    bar.style.width = '95%';
    await this._delay(300);

    status.textContent = 'Ready. Horses have opinions.';
    bar.style.width = '100%';
    await this._delay(500);

    // Reveal app
    this.els.loadingOverlay.classList.add('fade-out');
    this.els.app.classList.remove('hidden');

    setTimeout(() => {
      this.els.loadingOverlay.style.display = 'none';
    }, 600);

    // Start in demo mode
    this._switchMode('demo');
  }

  async _switchMode(mode) {
    // Stop current mode
    this._stopCurrentMode();

    this.mode = mode;

    // Update button states
    this.els.btnDemo.classList.toggle('active', mode === 'demo');
    this.els.btnCamera.classList.toggle('active', mode === 'camera');
    this.els.btnUpload.classList.toggle('active', mode === 'upload');

    switch (mode) {
      case 'demo':
        this._startDemoMode();
        break;
      case 'camera':
        await this._startCameraMode();
        break;
      case 'upload':
        // Upload is triggered by file input
        this.els.fileInput.click();
        break;
    }
  }

  _stopCurrentMode() {
    this.running = false;
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
      this.analysisInterval = null;
    }
    if (this.demo) {
      this.demo.stop();
      this.demo = null;
    }
    this.vision.stop();

    // Clear both canvases to prevent stale content between modes
    const vCtx = this.els.videoCanvas.getContext('2d');
    const oCtx = this.els.overlayCanvas.getContext('2d');
    vCtx.clearRect(0, 0, this.els.videoCanvas.width, this.els.videoCanvas.height);
    oCtx.clearRect(0, 0, this.els.overlayCanvas.width, this.els.overlayCanvas.height);
  }

  _startDemoMode() {
    this.els.hudSource.textContent = 'DEMO MODE';
    this.els.hudDetection.textContent = 'SIMULATED';

    // Initialize demo
    this.demo = new DemoMode(this.els.videoCanvas);
    this.demo.start();
    this.running = true;

    // Run analysis loop at 10 Hz
    this.analysisInterval = setInterval(() => {
      if (!this.running || !this.demo) return;

      const features = this.demo.getCurrentFeatures();
      if (!features) return;

      const analysis = this.analyzer.analyze(features);
      this.lastAnalysis = analysis;
      this._updateDashboard(analysis);

      // Generate translation
      const translation = this.translator.translate(analysis);
      if (translation) {
        this._showTranslation(translation);
      }
    }, 100);

    // FPS counter for demo
    let demoFrames = 0;
    const fpsInterval = setInterval(() => {
      if (!this.running || this.mode !== 'demo') {
        clearInterval(fpsInterval);
        return;
      }
      this.els.hudFps.textContent = `${demoFrames} FPS`;
      demoFrames = 0;
    }, 1000);

    const countFrames = () => {
      if (!this.running || this.mode !== 'demo') return;
      demoFrames++;
      requestAnimationFrame(countFrames);
    };
    requestAnimationFrame(countFrames);
  }

  async _startCameraMode() {
    this.els.hudSource.textContent = 'CAMERA';
    this.els.hudDetection.textContent = 'SCANNING...';

    const success = await this.vision.startCamera(
      this.els.videoElement,
      this.els.videoCanvas,
      this.els.overlayCanvas
    );

    if (!success) {
      this.els.hudDetection.textContent = 'CAM FAILED';
      this._addHistoryEntry('System: Camera access denied. Try demo mode.', true);
      this._switchMode('demo');
      return;
    }

    this.running = true;

    // Set up detection callback
    this.vision.onDetection = (detections, w, h) => {
      if (detections.length > 0) {
        const primary = detections[0];
        this.els.hudDetection.textContent =
          `${primary.class.toUpperCase()} ${(primary.score * 100).toFixed(1)}%`;

        // Extract features from detection
        const features = this.analyzer.extractFeaturesFromDetection(primary, w, h);
        const analysis = this.analyzer.analyze(features);
        this.lastAnalysis = analysis;
        this._updateDashboard(analysis);

        const translation = this.translator.translate(analysis);
        if (translation) {
          this._showTranslation(translation);
        }
      } else {
        this.els.hudDetection.textContent = 'NO SUBJECT';
      }
    };

    this.vision.onFpsUpdate = (fps) => {
      this.els.hudFps.textContent = `${fps} FPS`;
    };
  }

  async _handleFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) {
      if (this.mode === 'upload') this._switchMode('demo');
      return;
    }

    this._stopCurrentMode();
    this.mode = 'upload';
    this.els.btnDemo.classList.remove('active');
    this.els.btnCamera.classList.remove('active');
    this.els.btnUpload.classList.add('active');

    this.els.hudSource.textContent = 'UPLOAD';
    this.els.hudDetection.textContent = 'ANALYZING...';

    if (file.type.startsWith('image/')) {
      try {
        await this.vision.loadImage(file, this.els.videoCanvas, this.els.overlayCanvas);

        this.vision.onDetection = (detections, w, h) => {
          if (detections.length > 0) {
            const primary = detections[0];
            this.els.hudDetection.textContent =
              `${primary.class.toUpperCase()} ${(primary.score * 100).toFixed(1)}%`;

            const features = this.analyzer.extractFeaturesFromDetection(primary, w, h);
            const analysis = this.analyzer.analyze(features);
            this.lastAnalysis = analysis;
            this._updateDashboard(analysis);

            const translation = this.translator.translate(analysis);
            if (translation) {
              this._showTranslation(translation);
            }
          } else {
            this.els.hudDetection.textContent = 'NO ANIMAL FOUND';
            this._addHistoryEntry('System: No animal detected in image. Try a photo with a horse!', true);
          }
        };
      } catch (err) {
        console.error('Failed to load image:', err);
        this._addHistoryEntry('System: Failed to load image.', true);
        this._switchMode('demo');
      }
    } else {
      this._addHistoryEntry('System: Video upload coming soon. Try an image!', true);
      this._switchMode('demo');
    }

    // Reset file input so same file can be re-selected
    event.target.value = '';
  }

  _updateDashboard(analysis) {
    // Primary emotion
    const emotionLabel = this.els.primaryEmotion.querySelector('.emotion-label');
    emotionLabel.textContent = analysis.primary.name.toUpperCase();
    emotionLabel.style.color = analysis.color;
    this.els.emotionSubtext.textContent =
      `${analysis.descriptor} | V:${analysis.valence.toFixed(2)} A:${analysis.arousal.toFixed(2)}`;

    // Emotion bars
    const rows = this.els.emotionBars.querySelectorAll('.emotion-row');
    for (const row of rows) {
      const emotion = row.dataset.emotion;
      const value = analysis.emotions[emotion] || 0;
      const pct = (value * 100).toFixed(0);
      const fill = row.querySelector('.bar-fill');
      const label = row.querySelector('.bar-value');
      fill.style.width = `${pct}%`;
      label.textContent = `${pct}%`;
    }

    // Feature readouts
    const f = analysis.features;
    this.els.featEarL.textContent = `${f.earL.toFixed(0)}°`;
    this.els.featEarR.textContent = `${f.earR.toFixed(0)}°`;
    this.els.featEwi.textContent = f.ewi.toFixed(3);
    this.els.featNfi.textContent = f.nfi.toFixed(2);
    this.els.featHead.textContent = f.headHeight.toFixed(2);
    this.els.featTail.textContent = `${f.tailAngle?.toFixed(0) || '--'}°`;
    this.els.featBpm.textContent = `${f.breathRate?.toFixed(0) || '--'}`;
    this.els.featAsym.textContent = f.earAsymmetry?.toFixed(2) || '--';
  }

  _showTranslation(translation) {
    // Update speech bubble
    this.els.horseName.textContent = translation.horseName;
    this.els.translationText.textContent = `"${translation.text}"`;

    // Animate the bubble
    this.els.speechBubble.style.animation = 'none';
    // Force reflow
    void this.els.speechBubble.offsetHeight;
    this.els.speechBubble.style.animation = 'bubble-in 0.3s ease';

    // Set bubble border color to match emotion
    const color = EquineAnalyzer.EMOTION_COLORS[translation.emotion] || '#22c55e';
    this.els.speechBubble.style.borderColor = color;

    // Add to history
    const timeStr = new Date(translation.timestamp).toLocaleTimeString('en-US', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    let historyText = '';
    if (translation.chatPrompt) {
      historyText += `<span class="h-time">${timeStr}</span>`;
      historyText += `<span class="h-text">You: "${translation.chatPrompt}"</span>`;
      this._addHistoryHTML(historyText, true);
    }

    historyText = `<span class="h-time">${timeStr}</span>`;
    historyText += `<span class="h-text">${translation.text}</span>`;
    this._addHistoryHTML(historyText, false);
  }

  _addHistoryHTML(html, isChat) {
    const entry = document.createElement('div');
    entry.className = `history-entry${isChat ? ' h-chat' : ''}`;
    entry.innerHTML = html;
    this.els.historyLog.appendChild(entry);

    // Keep history manageable
    while (this.els.historyLog.children.length > 50) {
      this.els.historyLog.removeChild(this.els.historyLog.firstChild);
    }

    // Scroll to bottom
    this.els.historyLog.scrollTop = this.els.historyLog.scrollHeight;
  }

  _addHistoryEntry(text, isSystem) {
    const timeStr = new Date().toLocaleTimeString('en-US', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const html = `<span class="h-time">${timeStr}</span><span class="h-text">${text}</span>`;
    this._addHistoryHTML(html, isSystem);
  }

  _sendChat() {
    const message = this.els.chatInput.value.trim();
    if (!message) return;

    this.els.chatInput.value = '';

    // Use last analysis or create a default one
    let analysis = this.lastAnalysis;
    if (!analysis) {
      // Generate a default analysis for chat when no detection is running
      const defaultFeatures = {
        earL: 30, earR: 35, earAsymmetry: 0.05, earMovement: 0.1,
        ewi: 0.05, nfi: 1.1, headHeight: 0.0, headMovement: 0.1,
        tailAngle: 30, tailMovement: 0.15, tailClamped: 0,
        restingLeg: false, bodySpeed: 0, weightShift: 0.1,
        weightForward: 0, humanProximity: 0.5, pawing: 0, breathRate: 14
      };
      analysis = this.analyzer.analyze(defaultFeatures);
    }

    // Force a translation response to the chat
    const translation = this.translator.translate(analysis, message);
    if (translation) {
      this._showTranslation(translation);
    }
  }

  _toggleModal(show) {
    this.els.infoModal.classList.toggle('hidden', !show);
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Boot the application
document.addEventListener('DOMContentLoaded', () => {
  window.equineAI = new EquineAI();
});
