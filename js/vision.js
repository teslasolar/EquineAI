// ============================================
// EQUINE AI — Computer Vision Pipeline
// TensorFlow.js COCO-SSD for horse detection
// ============================================

export class VisionPipeline {
  constructor() {
    this.model = null;
    this.isLoading = false;
    this.isReady = false;
    this.stream = null;
    this.videoElement = null;
    this.canvas = null;
    this.overlayCanvas = null;
    this.ctx = null;
    this.overlayCtx = null;
    this.running = false;
    this.fps = 0;
    this.frameCount = 0;
    this.lastFpsTime = Date.now();
    this.onDetection = null;
    this.onFpsUpdate = null;
    this.detectInterval = 200; // Run detection every 200ms (5 Hz)
    this.lastDetectTime = 0;
    this.lastDetections = [];
    this.uploadedImage = null;
  }

  async loadModel(onProgress) {
    if (this.isLoading || this.isReady) return;
    this.isLoading = true;

    try {
      if (onProgress) onProgress('Loading TensorFlow.js backend...');
      await tf.ready();

      if (onProgress) onProgress('Loading COCO-SSD detection model...');
      this.model = await cocoSsd.load({
        base: 'lite_mobilenet_v2'
      });

      this.isReady = true;
      this.isLoading = false;
      if (onProgress) onProgress('Model loaded successfully');
      return true;
    } catch (err) {
      console.error('Failed to load COCO-SSD:', err);
      this.isLoading = false;
      if (onProgress) onProgress('Model load failed — demo mode available');
      return false;
    }
  }

  async startCamera(videoElement, canvas, overlayCanvas) {
    this.videoElement = videoElement;
    this.canvas = canvas;
    this.overlayCanvas = overlayCanvas;
    this.ctx = canvas.getContext('2d');
    this.overlayCtx = overlayCanvas.getContext('2d');

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      this.videoElement.srcObject = this.stream;
      await this.videoElement.play();

      // Adjust canvas size to match video
      this.canvas.width = this.videoElement.videoWidth || 640;
      this.canvas.height = this.videoElement.videoHeight || 480;
      this.overlayCanvas.width = this.canvas.width;
      this.overlayCanvas.height = this.canvas.height;

      this.running = true;
      this._processFrame();
      return true;
    } catch (err) {
      console.error('Camera access failed:', err);
      return false;
    }
  }

  loadImage(file, canvas, overlayCanvas) {
    return new Promise((resolve, reject) => {
      this.canvas = canvas;
      this.overlayCanvas = overlayCanvas;
      this.ctx = canvas.getContext('2d');
      this.overlayCtx = overlayCanvas.getContext('2d');

      const img = new Image();
      img.onload = () => {
        // Scale image to fit canvas while maintaining aspect ratio
        const scale = Math.min(640 / img.width, 480 / img.height);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);

        this.canvas.width = w;
        this.canvas.height = h;
        this.overlayCanvas.width = w;
        this.overlayCanvas.height = h;

        this.ctx.drawImage(img, 0, 0, w, h);
        this.uploadedImage = img;
        this._detectOnCanvas();
        resolve(true);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  stop() {
    this.running = false;
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
    this.uploadedImage = null;
  }

  _processFrame() {
    if (!this.running) return;

    // Draw video frame to canvas
    if (this.videoElement && this.ctx) {
      this.ctx.drawImage(this.videoElement, 0, 0, this.canvas.width, this.canvas.height);
    }

    // Run detection at reduced rate
    const now = Date.now();
    if (now - this.lastDetectTime > this.detectInterval) {
      this.lastDetectTime = now;
      this._detectOnCanvas();
    } else {
      // Still draw existing overlay
      this._drawOverlay();
    }

    // FPS counter
    this.frameCount++;
    if (now - this.lastFpsTime > 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsTime = now;
      if (this.onFpsUpdate) this.onFpsUpdate(this.fps);
    }

    requestAnimationFrame(() => this._processFrame());
  }

  async _detectOnCanvas() {
    if (!this.model || !this.canvas) return;

    try {
      const predictions = await this.model.detect(this.canvas);

      // Filter for animals (horse, cow, dog, cat, bird, sheep)
      const animalClasses = ['horse', 'cow', 'dog', 'cat', 'bird', 'sheep', 'bear', 'elephant', 'zebra', 'giraffe'];
      const animals = predictions.filter(p => animalClasses.includes(p.class));

      // Also include 'horse' specifically
      const horses = predictions.filter(p => p.class === 'horse');

      // Use horse detections first, then any animals
      this.lastDetections = horses.length > 0 ? horses : animals;

      this._drawOverlay();

      if (this.onDetection) {
        this.onDetection(this.lastDetections, this.canvas.width, this.canvas.height);
      }
    } catch (err) {
      console.error('Detection error:', err);
    }
  }

  _drawOverlay() {
    if (!this.overlayCtx) return;
    const ctx = this.overlayCtx;
    const w = this.overlayCanvas.width;
    const h = this.overlayCanvas.height;

    ctx.clearRect(0, 0, w, h);

    for (const det of this.lastDetections) {
      const [x, y, bw, bh] = det.bbox;
      const isHorse = det.class === 'horse';
      const color = isHorse ? 'rgba(34, 197, 94, 0.8)' : 'rgba(59, 130, 246, 0.7)';

      // Bounding box
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      ctx.strokeRect(x, y, bw, bh);
      ctx.setLineDash([]);

      // Corner brackets
      const bl = 15;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + bl); ctx.lineTo(x, y); ctx.lineTo(x + bl, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + bw - bl, y); ctx.lineTo(x + bw, y); ctx.lineTo(x + bw, y + bl);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y + bh - bl); ctx.lineTo(x, y + bh); ctx.lineTo(x + bl, y + bh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + bw - bl, y + bh); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x + bw, y + bh - bl);
      ctx.stroke();

      // Label
      const label = `${det.class.toUpperCase()} ${(det.score * 100).toFixed(1)}%`;
      ctx.font = 'bold 11px monospace';
      const metrics = ctx.measureText(label);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x, y - 18, metrics.width + 8, 18);
      ctx.fillStyle = color;
      ctx.fillText(label, x + 4, y - 5);
    }

    // If no detections, show message
    if (this.lastDetections.length === 0 && this.isReady) {
      ctx.fillStyle = 'rgba(100, 116, 139, 0.6)';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('No animals detected — point camera at a horse', w / 2, h / 2);
      ctx.textAlign = 'left';
    }
  }
}
