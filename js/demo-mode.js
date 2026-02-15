// ============================================
// EQUINE AI — Demo Mode Simulator
// Generates realistic equine feature data
// for demonstration without a real horse
// ============================================

// Pre-defined scenarios that play out over time
const SCENARIOS = [
  {
    name: 'calm_morning',
    duration: 20000,
    description: 'Peaceful morning in the stall',
    baseFeatures: {
      earL: 42, earR: 38, earAsymmetry: 0.05, earMovement: 0.08,
      ewi: 0.03, nfi: 1.0, headHeight: -0.1, headMovement: 0.05,
      tailAngle: 25, tailMovement: 0.1, tailClamped: 0,
      restingLeg: true, bodySpeed: 0, weightShift: 0.05,
      weightForward: 0, humanProximity: 0.1, pawing: 0, breathRate: 12
    }
  },
  {
    name: 'curious_investigation',
    duration: 12000,
    description: 'Something caught attention',
    baseFeatures: {
      earL: 5, earR: 8, earAsymmetry: 0.03, earMovement: 0.15,
      ewi: 0.08, nfi: 1.2, headHeight: 0.3, headMovement: 0.15,
      tailAngle: 35, tailMovement: 0.2, tailClamped: 0,
      restingLeg: false, bodySpeed: 0.1, weightShift: 0.15,
      weightForward: 0.3, humanProximity: 0.2, pawing: 0, breathRate: 16
    }
  },
  {
    name: 'human_greeting',
    duration: 15000,
    description: 'Favorite human approaches',
    baseFeatures: {
      earL: 8, earR: 10, earAsymmetry: 0.02, earMovement: 0.12,
      ewi: 0.04, nfi: 1.15, headHeight: 0.15, headMovement: 0.1,
      tailAngle: 30, tailMovement: 0.15, tailClamped: 0,
      restingLeg: false, bodySpeed: 0.05, weightShift: 0.1,
      weightForward: 0.2, humanProximity: 0.8, pawing: 0, breathRate: 14
    }
  },
  {
    name: 'feeding_time',
    duration: 12000,
    description: 'Grain bucket detected',
    baseFeatures: {
      earL: 3, earR: 5, earAsymmetry: 0.02, earMovement: 0.2,
      ewi: 0.06, nfi: 1.4, headHeight: 0.25, headMovement: 0.25,
      tailAngle: 40, tailMovement: 0.25, tailClamped: 0,
      restingLeg: false, bodySpeed: 0.15, weightShift: 0.35,
      weightForward: 0.4, humanProximity: 0.5, pawing: 0.2, breathRate: 18
    }
  },
  {
    name: 'spooky_noise',
    duration: 10000,
    description: 'Startled by a noise',
    baseFeatures: {
      earL: 15, earR: 140, earAsymmetry: 0.7, earMovement: 0.4,
      ewi: 0.25, nfi: 1.6, headHeight: 0.4, headMovement: 0.35,
      tailAngle: 10, tailMovement: 0.5, tailClamped: 0.3,
      restingLeg: false, bodySpeed: 0.3, weightShift: 0.3,
      weightForward: 0, humanProximity: 0.15, pawing: 0, breathRate: 24
    }
  },
  {
    name: 'bored_afternoon',
    duration: 18000,
    description: 'Nothing happening. Nothing at all.',
    baseFeatures: {
      earL: 50, earR: 48, earAsymmetry: 0.02, earMovement: 0.02,
      ewi: 0.02, nfi: 1.0, headHeight: -0.3, headMovement: 0.02,
      tailAngle: 20, tailMovement: 0.05, tailClamped: 0,
      restingLeg: true, bodySpeed: 0, weightShift: 0.02,
      weightForward: 0, humanProximity: 0, pawing: 0, breathRate: 10
    }
  },
  {
    name: 'playful_burst',
    duration: 8000,
    description: 'Sudden case of the zoomies',
    baseFeatures: {
      earL: 10, earR: 12, earAsymmetry: 0.08, earMovement: 0.5,
      ewi: 0.05, nfi: 1.5, headHeight: 0.2, headMovement: 0.6,
      tailAngle: 60, tailMovement: 0.7, tailClamped: 0,
      restingLeg: false, bodySpeed: 0.7, weightShift: 0.4,
      weightForward: 0.3, humanProximity: 0.2, pawing: 0, breathRate: 22
    }
  },
  {
    name: 'processing_new',
    duration: 10000,
    description: 'Evaluating something novel',
    baseFeatures: {
      earL: 10, earR: 80, earAsymmetry: 0.55, earMovement: 0.1,
      ewi: 0.1, nfi: 1.2, headHeight: 0.1, headMovement: 0.08,
      tailAngle: 30, tailMovement: 0.12, tailClamped: 0,
      restingLeg: false, bodySpeed: 0, weightShift: 0.08,
      weightForward: 0.1, humanProximity: 0.3, pawing: 0, breathRate: 15
    }
  },
  {
    name: 'frustrated_gate',
    duration: 12000,
    description: 'The gate is closed. Again.',
    baseFeatures: {
      earL: 70, earR: 65, earAsymmetry: 0.05, earMovement: 0.2,
      ewi: 0.08, nfi: 1.3, headHeight: 0.05, headMovement: 0.35,
      tailAngle: 45, tailMovement: 0.4, tailClamped: 0,
      restingLeg: false, bodySpeed: 0.05, weightShift: 0.2,
      weightForward: 0.2, humanProximity: 0.1, pawing: 0.6, breathRate: 17
    }
  }
];

export class DemoMode {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.currentScenario = 0;
    this.scenarioStartTime = 0;
    this.currentFeatures = null;
    this.targetFeatures = null;
    this.lerpSpeed = 0.03;
    this.frameCount = 0;
    this.scanY = 0;

    // Simulated keypoints for drawing
    this.keypoints = this._initKeypoints();
  }

  start() {
    this.running = true;
    this.scenarioStartTime = Date.now();
    this.currentScenario = 0;
    this.targetFeatures = { ...SCENARIOS[0].baseFeatures };
    this.currentFeatures = { ...SCENARIOS[0].baseFeatures };
    this._loop();
  }

  stop() {
    this.running = false;
  }

  getCurrentFeatures() {
    return this.currentFeatures ? { ...this.currentFeatures } : null;
  }

  getCurrentScenarioName() {
    return SCENARIOS[this.currentScenario]?.description || 'Unknown';
  }

  _loop() {
    if (!this.running) return;
    this._update();
    this._draw();
    this.frameCount++;
    requestAnimationFrame(() => this._loop());
  }

  _update() {
    const now = Date.now();
    const elapsed = now - this.scenarioStartTime;
    const scenario = SCENARIOS[this.currentScenario];

    // Check if scenario has expired
    if (elapsed > scenario.duration) {
      this.currentScenario = (this.currentScenario + 1) % SCENARIOS.length;
      this.scenarioStartTime = now;
      this.targetFeatures = { ...SCENARIOS[this.currentScenario].baseFeatures };
    }

    // Lerp current features toward target
    if (this.currentFeatures && this.targetFeatures) {
      for (const key of Object.keys(this.targetFeatures)) {
        if (typeof this.targetFeatures[key] === 'number') {
          // Add some noise for realism
          const noise = (Math.random() - 0.5) * 0.02;
          const target = this.targetFeatures[key] + noise * Math.abs(this.targetFeatures[key] || 1);
          this.currentFeatures[key] += (target - this.currentFeatures[key]) * this.lerpSpeed;
        } else {
          this.currentFeatures[key] = this.targetFeatures[key];
        }
      }
    }

    // Update keypoints based on current features
    this._updateKeypoints();
  }

  _initKeypoints() {
    // Simplified horse keypoints (relative positions 0-1)
    return {
      nose: { x: 0.5, y: 0.55 },
      poll: { x: 0.5, y: 0.2 },
      earL: { x: 0.42, y: 0.12 },
      earR: { x: 0.58, y: 0.12 },
      eyeL: { x: 0.42, y: 0.32 },
      eyeR: { x: 0.58, y: 0.32 },
      nostrilL: { x: 0.46, y: 0.58 },
      nostrilR: { x: 0.54, y: 0.58 },
      withers: { x: 0.32, y: 0.35 },
      croup: { x: 0.18, y: 0.4 },
      tailBase: { x: 0.12, y: 0.42 },
      chin: { x: 0.5, y: 0.62 },
      chest: { x: 0.5, y: 0.7 }
    };
  }

  _updateKeypoints() {
    if (!this.currentFeatures) return;
    const f = this.currentFeatures;
    const t = Date.now() / 1000;

    // Ear positions based on ear angles
    const earLAngle = (f.earL / 180) * Math.PI;
    const earRAngle = (f.earR / 180) * Math.PI;
    this.keypoints.earL.x = 0.42 - Math.sin(earLAngle) * 0.06;
    this.keypoints.earL.y = 0.12 - Math.cos(earLAngle) * 0.06 + Math.sin(t * 2) * f.earMovement * 0.01;
    this.keypoints.earR.x = 0.58 + Math.sin(earRAngle) * 0.06;
    this.keypoints.earR.y = 0.12 - Math.cos(earRAngle) * 0.06 + Math.sin(t * 2.3) * f.earMovement * 0.01;

    // Head bob
    const headBob = Math.sin(t * 1.5) * f.headMovement * 0.02;
    this.keypoints.nose.y = 0.55 - f.headHeight * 0.1 + headBob;
    this.keypoints.poll.y = 0.2 - f.headHeight * 0.05 + headBob * 0.5;
    this.keypoints.chin.y = 0.62 - f.headHeight * 0.1 + headBob;

    // Nostril flare
    const flare = (f.nfi - 1) * 0.02;
    this.keypoints.nostrilL.x = 0.46 - flare;
    this.keypoints.nostrilR.x = 0.54 + flare;

    // Breathing animation
    const breath = Math.sin(t * f.breathRate / 60 * Math.PI * 2) * 0.005;
    this.keypoints.chest.y = 0.7 + breath;
  }

  _draw() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    // Clear
    ctx.fillStyle = '#0d1117';
    ctx.fillRect(0, 0, w, h);

    // Draw barn background
    this._drawBarnBackground(w, h);

    // Draw horse silhouette
    this._drawHorseSilhouette(w, h);

    // Draw detection overlay
    this._drawDetectionOverlay(w, h);

    // Draw keypoints
    this._drawKeypoints(w, h);

    // Draw scan line
    this._drawScanLine(w, h);

    // Draw scenario label
    this._drawScenarioLabel(w, h);
  }

  _drawBarnBackground(w, h) {
    const ctx = this.ctx;

    // Barn wall (wood planks)
    ctx.fillStyle = '#1a1208';
    ctx.fillRect(0, 0, w, h);

    // Horizontal planks
    ctx.strokeStyle = '#2a1f10';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Vertical post
    ctx.fillStyle = '#1f1508';
    ctx.fillRect(w * 0.05, 0, 8, h);
    ctx.fillRect(w * 0.95, 0, 8, h);

    // Stall name plate
    ctx.fillStyle = '#2a1f10';
    ctx.fillRect(w * 0.35, 8, w * 0.3, 24);
    ctx.strokeStyle = '#3a2f18';
    ctx.strokeRect(w * 0.35, 8, w * 0.3, 24);
    ctx.fillStyle = '#8b7355';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('STALL CAM 01', w * 0.5, 24);

    // Ground/bedding
    const gradient = ctx.createLinearGradient(0, h * 0.75, 0, h);
    gradient.addColorStop(0, 'rgba(30, 25, 15, 0)');
    gradient.addColorStop(1, 'rgba(40, 35, 20, 0.6)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, h * 0.75, w, h * 0.25);
  }

  _drawHorseSilhouette(w, h) {
    const ctx = this.ctx;
    const kp = this.keypoints;

    // Simple horse head profile using keypoints
    ctx.save();

    // Horse head shape
    ctx.beginPath();
    ctx.fillStyle = 'rgba(90, 65, 35, 0.7)';
    ctx.strokeStyle = 'rgba(120, 90, 50, 0.5)';
    ctx.lineWidth = 2;

    // Draw simplified head shape
    const cx = w * 0.5;
    const cy = h * 0.4;
    const headW = w * 0.25;
    const headH = h * 0.45;

    // Head outline (elongated oval)
    ctx.beginPath();
    ctx.ellipse(cx, cy, headW * 0.35, headH * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Muzzle (wider bottom)
    ctx.beginPath();
    ctx.ellipse(cx, cy + headH * 0.35, headW * 0.28, headH * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    const earLen = 0.08 * h;
    ctx.lineWidth = 3;

    // Left ear
    ctx.beginPath();
    ctx.moveTo(kp.earL.x * w, (kp.earL.y + 0.06) * h);
    ctx.lineTo(kp.earL.x * w - 3, kp.earL.y * h);
    ctx.lineTo(kp.earL.x * w + 5, (kp.earL.y + 0.03) * h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right ear
    ctx.beginPath();
    ctx.moveTo(kp.earR.x * w, (kp.earR.y + 0.06) * h);
    ctx.lineTo(kp.earR.x * w + 3, kp.earR.y * h);
    ctx.lineTo(kp.earR.x * w - 5, (kp.earR.y + 0.03) * h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = 'rgba(20, 15, 10, 0.9)';
    ctx.beginPath();
    ctx.ellipse(kp.eyeL.x * w, kp.eyeL.y * h, 8, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(kp.eyeR.x * w, kp.eyeR.y * h, 8, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Eye whites (EWI visualization)
    if (this.currentFeatures) {
      const ewi = this.currentFeatures.ewi;
      if (ewi > 0.05) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.8, ewi * 3)})`;
        ctx.beginPath();
        ctx.ellipse(kp.eyeL.x * w - 6, kp.eyeL.y * h, ewi * 30, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(kp.eyeR.x * w + 6, kp.eyeR.y * h, ewi * 30, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Nostrils
    ctx.fillStyle = 'rgba(30, 20, 10, 0.9)';
    ctx.beginPath();
    ctx.ellipse(kp.nostrilL.x * w, kp.nostrilL.y * h, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(kp.nostrilR.x * w, kp.nostrilR.y * h, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawDetectionOverlay(w, h) {
    const ctx = this.ctx;

    // Bounding box
    const boxX = w * 0.2;
    const boxY = h * 0.05;
    const boxW = w * 0.6;
    const boxH = h * 0.85;

    ctx.strokeStyle = 'rgba(34, 197, 94, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.setLineDash([]);

    // Corner brackets
    const bracketLen = 20;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.9)';
    ctx.lineWidth = 3;

    // Top-left
    ctx.beginPath();
    ctx.moveTo(boxX, boxY + bracketLen);
    ctx.lineTo(boxX, boxY);
    ctx.lineTo(boxX + bracketLen, boxY);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(boxX + boxW - bracketLen, boxY);
    ctx.lineTo(boxX + boxW, boxY);
    ctx.lineTo(boxX + boxW, boxY + bracketLen);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(boxX, boxY + boxH - bracketLen);
    ctx.lineTo(boxX, boxY + boxH);
    ctx.lineTo(boxX + bracketLen, boxY + boxH);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(boxX + boxW - bracketLen, boxY + boxH);
    ctx.lineTo(boxX + boxW, boxY + boxH);
    ctx.lineTo(boxX + boxW, boxY + boxH - bracketLen);
    ctx.stroke();

    // Detection label
    ctx.fillStyle = 'rgba(34, 197, 94, 0.8)';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('EQUINE DETECTED  97.3%', boxX + 4, boxY - 6);
  }

  _drawKeypoints(w, h) {
    const ctx = this.ctx;
    const kp = this.keypoints;

    ctx.fillStyle = 'rgba(59, 130, 246, 0.8)';
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.4)';
    ctx.lineWidth = 1;

    // Draw keypoint dots
    for (const [name, pt] of Object.entries(kp)) {
      const px = pt.x * w;
      const py = pt.y * h;

      // Dot
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing ring
      const pulse = 1 + Math.sin(Date.now() / 500 + px) * 0.3;
      ctx.beginPath();
      ctx.arc(px, py, 8 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw connections
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
    ctx.lineWidth = 1;
    const connections = [
      ['poll', 'earL'], ['poll', 'earR'],
      ['poll', 'eyeL'], ['poll', 'eyeR'],
      ['eyeL', 'nose'], ['eyeR', 'nose'],
      ['nose', 'nostrilL'], ['nose', 'nostrilR'],
      ['nose', 'chin'],
      ['poll', 'withers'], ['withers', 'croup'],
      ['croup', 'tailBase']
    ];

    for (const [a, b] of connections) {
      if (kp[a] && kp[b]) {
        ctx.beginPath();
        ctx.moveTo(kp[a].x * w, kp[a].y * h);
        ctx.lineTo(kp[b].x * w, kp[b].y * h);
        ctx.stroke();
      }
    }

    // Ear angle indicators
    if (this.currentFeatures) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 1;
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(245, 158, 11, 0.8)';
      ctx.textAlign = 'center';

      const earLDeg = Math.round(this.currentFeatures.earL);
      const earRDeg = Math.round(this.currentFeatures.earR);
      ctx.fillText(`${earLDeg}°`, kp.earL.x * w - 15, kp.earL.y * h - 10);
      ctx.fillText(`${earRDeg}°`, kp.earR.x * w + 15, kp.earR.y * h - 10);
    }
  }

  _drawScanLine(w, h) {
    const ctx = this.ctx;
    this.scanY = (this.scanY + 1.5) % h;

    const gradient = ctx.createLinearGradient(0, this.scanY - 20, 0, this.scanY + 20);
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0)');
    gradient.addColorStop(0.5, 'rgba(34, 197, 94, 0.1)');
    gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, this.scanY - 20, w, 40);
  }

  _drawScenarioLabel(w, h) {
    const ctx = this.ctx;
    const scenario = SCENARIOS[this.currentScenario];

    // Bottom-right scenario info
    ctx.fillStyle = 'rgba(100, 116, 139, 0.6)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`SIM: ${scenario.description}`, w - 12, h - 12);

    // Timestamp
    const now = new Date();
    const ts = now.toLocaleTimeString('en-US', { hour12: false });
    ctx.fillText(ts, w - 12, h - 26);

    // REC indicator
    const blink = Math.floor(Date.now() / 1000) % 2;
    if (blink) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.beginPath();
      ctx.arc(w - 12, 44, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.textAlign = 'right';
      ctx.fillText('REC', w - 20, 48);
    }
  }
}
