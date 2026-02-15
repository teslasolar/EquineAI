// ============================================
// EQUINE AI — Equine Feature Analyzer
// Extracts features and classifies emotions
// Based on EquiFACS (Wathan et al., 2015)
// ============================================

const EMOTIONS = [
  'content', 'curious', 'playful', 'bonded', 'anticipatory',
  'anxious', 'fearful', 'aggressive', 'frustrated', 'bored', 'processing'
];

const EMOTION_COLORS = {
  content: '#22c55e',
  curious: '#3b82f6',
  playful: '#a855f7',
  bonded: '#ec4899',
  anticipatory: '#f59e0b',
  anxious: '#f97316',
  fearful: '#ef4444',
  aggressive: '#dc2626',
  frustrated: '#f97316',
  bored: '#64748b',
  processing: '#06b6d4'
};

const EMOTION_DESCRIPTORS = {
  content: ['Calm', 'Relaxed', 'At ease', 'Peaceful'],
  curious: ['Alert', 'Interested', 'Investigating', 'Attentive'],
  playful: ['Energetic', 'Frisky', 'Mischievous', 'Animated'],
  bonded: ['Affectionate', 'Social', 'Connected', 'Trusting'],
  anticipatory: ['Expecting', 'Eager', 'Hopeful', 'Waiting'],
  anxious: ['Uneasy', 'Worried', 'On edge', 'Wary'],
  fearful: ['Alarmed', 'Spooked', 'Startled', 'Frightened'],
  aggressive: ['Threatening', 'Dominant', 'Warning', 'Hostile'],
  frustrated: ['Annoyed', 'Impatient', 'Irritated', 'Fed up'],
  bored: ['Uninterested', 'Idle', 'Understimulated', 'Zoned out'],
  processing: ['Thinking', 'Evaluating', 'Considering', 'Assessing']
};

export class EquineAnalyzer {
  constructor() {
    this.history = [];
    this.maxHistory = 50; // 5 seconds at 10Hz
    this.prevEmotions = null;
    this.stateChangeThreshold = 0.15;
    this.lastStateChange = Date.now();
  }

  /**
   * Analyze features and produce emotion classification.
   * In demo/simulation mode, features come from DemoMode.
   * In camera mode, features are extracted from detection results.
   */
  analyze(features) {
    // Store in history for temporal analysis
    this.history.push({ ...features, timestamp: Date.now() });
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    // Classify emotions from features
    const emotions = this.classifyEmotions(features);

    // Detect state change
    const stateChanged = this.detectStateChange(emotions);

    // Find primary emotion
    const sorted = Object.entries(emotions)
      .sort((a, b) => b[1] - a[1]);
    const primary = sorted[0];
    const secondary = sorted[1];

    // Generate descriptor
    const descriptors = EMOTION_DESCRIPTORS[primary[0]] || ['Unknown'];
    const descriptor = descriptors[Math.floor(Math.random() * descriptors.length)];

    // Compute valence and arousal
    const valence = this.computeValence(emotions);
    const arousal = this.computeArousal(features);

    this.prevEmotions = { ...emotions };

    return {
      emotions,
      primary: { name: primary[0], value: primary[1] },
      secondary: { name: secondary[0], value: secondary[1] },
      descriptor,
      valence,
      arousal,
      stateChanged,
      features,
      color: EMOTION_COLORS[primary[0]] || '#22c55e'
    };
  }

  classifyEmotions(f) {
    // Multi-label classification based on feature vector
    // Each emotion gets a probability based on weighted feature contributions
    const e = {};

    // Content: relaxed ears, low head, resting leg, low EWI
    e.content = this.sigmoid(
      -2.0
      + 1.5 * this.earRelaxScore(f.earL, f.earR)
      + 1.0 * (f.headHeight < 0 ? 1 : 0)
      + 0.8 * (f.restingLeg ? 1 : 0)
      - 2.0 * f.ewi
      - 1.0 * f.nfi
      + 0.5 * (1 - f.tailMovement)
    );

    // Curious: forward ears, head up, approaching
    e.curious = this.sigmoid(
      -2.0
      + 2.0 * this.earForwardScore(f.earL, f.earR)
      + 1.0 * Math.max(0, f.headHeight)
      - 1.5 * f.earAsymmetry
      + 0.5 * f.nfi
    );

    // Playful: head toss (high variance), ear cycling, movement
    e.playful = this.sigmoid(
      -3.0
      + 1.5 * f.headMovement
      + 1.5 * f.earMovement
      + 1.0 * f.bodySpeed
      - 1.0 * f.ewi
    );

    // Bonded: proximity seeking, relaxed, oriented toward human
    e.bonded = this.sigmoid(
      -2.5
      + 1.5 * f.humanProximity
      + 1.0 * this.earForwardScore(f.earL, f.earR)
      + 0.8 * (1 - f.ewi)
      - 1.0 * f.tailMovement
    );

    // Anticipatory: weight shifting, ear scanning, oriented toward stimulus
    e.anticipatory = this.sigmoid(
      -2.0
      + 1.5 * f.weightShift
      + 1.0 * f.earMovement
      + 1.0 * Math.max(0, f.headHeight)
      + 0.5 * f.nfi
    );

    // Anxious: high EWI, ear scanning, weight back
    e.anxious = this.sigmoid(
      -2.0
      + 2.5 * f.ewi
      + 1.0 * f.earMovement
      + 0.5 * f.nfi
      - 1.0 * this.earForwardScore(f.earL, f.earR)
    );

    // Fearful: max EWI, ears back/flat, flight posture
    e.fearful = this.sigmoid(
      -3.5
      + 3.0 * f.ewi
      + 2.0 * this.earPinnedScore(f.earL, f.earR)
      + 1.0 * f.tailClamped
      + 1.0 * f.bodySpeed
    );

    // Aggressive: ears pinned, head low, weight forward
    e.aggressive = this.sigmoid(
      -3.5
      + 2.5 * this.earPinnedScore(f.earL, f.earR)
      + 1.0 * Math.max(0, -f.headHeight)
      + 1.0 * f.weightForward
      + 0.5 * f.nfi
      - 1.0 * f.ewi
    );

    // Frustrated: pawing, head toss, moderate arousal
    e.frustrated = this.sigmoid(
      -3.0
      + 1.5 * f.headMovement
      + 1.0 * f.pawing
      + 0.8 * f.nfi
      - 0.5 * this.earRelaxScore(f.earL, f.earR)
    );

    // Bored: low variance everything
    const variance = this.computeVariance();
    e.bored = this.sigmoid(
      -1.5
      - 3.0 * variance
      - 1.0 * f.earMovement
      - 1.0 * f.headMovement
      - 1.0 * f.bodySpeed
      + 1.0 * (f.headHeight < -0.2 ? 1 : 0)
    );

    // Processing: asymmetric ears, still body, eye focus
    e.processing = this.sigmoid(
      -2.0
      + 3.0 * f.earAsymmetry
      - 1.0 * f.bodySpeed
      + 0.5 * (1 - f.ewi)
    );

    return e;
  }

  sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
  }

  earForwardScore(l, r) {
    // Ears at 0-15 degrees = forward
    const lScore = Math.max(0, 1 - Math.abs(l) / 15);
    const rScore = Math.max(0, 1 - Math.abs(r) / 15);
    return (lScore + rScore) / 2;
  }

  earRelaxScore(l, r) {
    // Ears at 30-60 degrees = relaxed
    const lScore = Math.max(0, 1 - Math.abs(l - 45) / 30);
    const rScore = Math.max(0, 1 - Math.abs(r - 45) / 30);
    return (lScore + rScore) / 2;
  }

  earPinnedScore(l, r) {
    // Ears > 120 degrees = pinned
    const lScore = Math.max(0, (l - 90) / 60);
    const rScore = Math.max(0, (r - 90) / 60);
    return Math.min(1, (lScore + rScore) / 2);
  }

  computeVariance() {
    if (this.history.length < 10) return 0.5;
    const recent = this.history.slice(-10);
    const fields = ['earL', 'earR', 'ewi', 'nfi', 'headHeight'];
    let totalVar = 0;
    for (const field of fields) {
      const vals = recent.map(h => h[field] || 0);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
      totalVar += variance;
    }
    return Math.min(1, totalVar / fields.length);
  }

  computeValence(emotions) {
    const positive = (emotions.content + emotions.curious + emotions.playful +
                      emotions.bonded + emotions.anticipatory) / 5;
    const negative = (emotions.anxious + emotions.fearful + emotions.aggressive +
                      emotions.frustrated) / 4;
    return positive - negative; // -1 to 1
  }

  computeArousal(features) {
    return Math.min(1, (
      features.ewi * 0.3 +
      features.nfi * 0.2 +
      features.earMovement * 0.2 +
      features.bodySpeed * 0.15 +
      features.headMovement * 0.15
    ));
  }

  detectStateChange(emotions) {
    if (!this.prevEmotions) return true;

    let magnitude = 0;
    for (const key of EMOTIONS) {
      magnitude += (emotions[key] - (this.prevEmotions[key] || 0)) ** 2;
    }
    magnitude = Math.sqrt(magnitude);

    if (magnitude > this.stateChangeThreshold) {
      this.lastStateChange = Date.now();
      return true;
    }
    return false;
  }

  /**
   * Extract features from a COCO-SSD detection bounding box.
   * Since we don't have equine-specific keypoints in the browser,
   * we estimate features from bounding box geometry and image analysis.
   */
  extractFeaturesFromDetection(detection, canvasWidth, canvasHeight) {
    const [x, y, w, h] = detection.bbox;

    // Estimate head height from bbox position (higher bbox = head up)
    const relY = y / canvasHeight;
    const headHeight = 0.5 - relY; // positive = head high

    // Estimate size/proximity from bbox area
    const relArea = (w * h) / (canvasWidth * canvasHeight);
    const proximity = Math.min(1, relArea * 5);

    // Estimate aspect ratio (taller = standing alert, wider = relaxed/grazing)
    const aspect = h / w;

    // Generate plausible features based on what we can infer
    return {
      earL: aspect > 1.3 ? 10 + Math.random() * 20 : 35 + Math.random() * 30,
      earR: aspect > 1.3 ? 10 + Math.random() * 20 : 35 + Math.random() * 30,
      earAsymmetry: Math.random() * 0.2,
      earMovement: Math.random() * 0.3,
      ewi: relY < 0.3 ? 0.1 + Math.random() * 0.1 : 0.03 + Math.random() * 0.05,
      nfi: 1.0 + Math.random() * 0.3,
      headHeight,
      headMovement: Math.random() * 0.2,
      tailAngle: 30 + Math.random() * 20,
      tailMovement: Math.random() * 0.3,
      tailClamped: 0,
      restingLeg: aspect < 1.2,
      bodySpeed: 0,
      weightShift: Math.random() * 0.2,
      weightForward: 0,
      humanProximity: 0.3,
      pawing: 0,
      breathRate: 12 + Math.random() * 4,
      confidence: detection.score
    };
  }

  static get EMOTIONS() { return EMOTIONS; }
  static get EMOTION_COLORS() { return EMOTION_COLORS; }
}
