# EQUINE AI — Horse Translation System

**Mr. Ed 2.0** — Real-time equine emotion detection and translation running entirely in your browser.

## What Is This?

A static web app that uses open-source ML models (loaded client-side in a browser sandbox) to detect horses, analyze their body language using the Equine Facial Action Coding System (EquiFACS), classify emotional states, and generate first-person "translations" of what the horse is thinking.

Everything runs locally in your browser. No server, no API keys, no data leaves your device.

## Try It

Visit the GitHub Pages deployment or open `index.html` locally.

### Modes

- **Demo Mode** — Simulated barn cam with animated horse detection, cycling through scenarios (calm morning, curious investigation, feeding time, spooky noise, etc.)
- **Camera Mode** — Uses your webcam with TensorFlow.js COCO-SSD to detect real horses (or other animals) and generate translations
- **Upload Mode** — Upload a photo of a horse for analysis
- **Chat** — Type messages to the horse and get personality-driven responses

## How It Works

### Computer Vision
- **TensorFlow.js** + **COCO-SSD** (lite_mobilenet_v2) loaded from CDN
- Detects horses and other animals in real-time from webcam or uploaded images
- Runs at ~5 Hz detection rate in the browser

### Feature Analysis (EquiFACS-based)
Based on the Equine Facial Action Coding System (Wathan et al., 2015, University of Sussex):

| Feature | What It Measures |
|---------|-----------------|
| Ear Position (L/R) | Alert, relaxed, pinned, asymmetric |
| Eye White Index (EWI) | Stress/arousal via visible sclera |
| Nostril Flare Index (NFI) | Breathing rate, flehmen detection |
| Head Height | Alertness vs. relaxation |
| Tail State | Emotional arousal |
| Weight Distribution | Resting leg = relaxation |

41-dimensional feature vector assembled per frame, fed through a temporal emotion classifier.

### Emotion Classification
Multi-label sigmoid classification across 11 states:

| Positive | Negative | Neutral |
|----------|----------|---------|
| Content | Anxious | Bored |
| Curious | Fearful | Processing |
| Playful | Aggressive | |
| Bonded | Frustrated | |
| Anticipatory | | |

States can co-occur: Curious + Anxious = "interested but nervous."

### Translation Engine
Context-aware template bank with 150+ first-person horse translations. Horses are blunt. They don't perform. They say what they mean.

## Tech Stack

- **TensorFlow.js** — ML inference in the browser
- **COCO-SSD** — Object detection model
- **Canvas API** — Real-time rendering and overlays
- **ES Modules** — Clean module architecture
- **Zero dependencies** — No build step, no npm, no bundler

## Local Development

Just serve the files with any static server:

```bash
# Python
python3 -m http.server 8000

# Node
npx serve .

# Or just open index.html (some features need HTTPS/localhost)
```

## Architecture

```
index.html              — Main page
css/style.css           — Dark theme, responsive layout
js/app.js               — Application controller
js/vision.js            — TensorFlow.js COCO-SSD pipeline
js/equine-analyzer.js   — EquiFACS feature analysis & emotion classification
js/translator.js        — NLG template bank & chat responses
js/demo-mode.js         — Simulated barn cam with scenario engine
```

## References

- Wathan, J., et al. (2015). EquiFACS: The Equine Facial Action Coding System. *PLOS ONE*.
- Dalla Costa, E., et al. (2014). Development of the Horse Grimace Scale (HGS).
- Hintze, S., et al. (2016). Are eyes a mirror of the soul? Eye wrinkle expression in horses.

## License

MIT

---

*Built with questionable judgment and genuine affection for horses.*
**#Talk2UrHorse**
