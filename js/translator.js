// ============================================
// EQUINE AI — Translation Engine
// Template-based NLG with context awareness
// "Horses are blunt. Horses say what they mean."
// ============================================

const HORSE_NAMES = [
  'BUTTERSCOTCH', 'MIDNIGHT', 'THUNDER', 'BISCUIT', 'DUCHESS',
  'SHADOW', 'MAPLE', 'CAPTAIN', 'CLOVER', 'STORM'
];

// Massive template bank organized by primary emotion
const TEMPLATES = {
  content: {
    ambient: [
      "This is fine. Everything is fine. The hay is adequate.",
      "Just standing here. Judging. As one does.",
      "I could stand here all day. And I will.",
      "Life is hay. Hay is life. I have achieved enlightenment.",
      "The sun is warm. The ground is stable. I require nothing else.",
      "I have found the optimal standing spot. Do not ask me to move.",
      "Zen is a horse standing in a field with no flies.",
      "Current mood: a gentle breeze and zero responsibilities.",
      "I am at peace. Touch my hay and that changes.",
      "They call this a good life. They are correct.",
      "Somewhere, a horse is running. I choose to not be that horse.",
      "My tail is swishing at a leisurely 3 RPM. All is well.",
      "The grass here is acceptable. I'll stay.",
      "Existing. Just existing. It's underrated.",
      "Some call it lazy. I call it energy conservation."
    ],
    humanApproach: [
      "Oh, you again. I suppose you're tolerable.",
      "The treat-bringer approaches. Act casual.",
      "Don't touch the mane. We've been over this.",
      "You may scratch behind my ears. Permission granted.",
      "I acknowledge your presence. That's the most you'll get.",
      "If you have carrots, you may stay. If not, I'm busy.",
      "Ah, my favorite biped. After the one who brings grain.",
      "I'll allow the petting. Don't make it weird."
    ],
    chatResponse: [
      "I heard you. I'm choosing not to care right now.",
      "Mm. That's nice. Do you have treats though?",
      "Words words words. Do any of them mean 'apple'?",
      "I'm relaxed. Don't ruin it with conversation.",
      "Say that again but with a carrot in your hand."
    ]
  },
  curious: {
    ambient: [
      "What was THAT. I need to investigate immediately.",
      "Something moved over there. I have deployed both ears.",
      "New smell detected. Engaging nostril protocol.",
      "My ears are radar dishes and I've picked up a signal.",
      "Is that... is that a plastic bag? In THIS economy?",
      "I don't know what that is but I need to put my nose on it.",
      "Alert level: ears forward, eyes wide, brain engaged.",
      "Ooh. Ooh ooh ooh. What is happening over THERE.",
      "I have detected something interesting. Stand by for sniff.",
      "Object of interest identified. Approaching with caution and maximum nosiness.",
      "My left ear says one thing, my right ear says another. Both say 'investigate.'",
      "Something is different. I can't tell what. But something.",
      "A new thing has entered my awareness. I must know everything about it.",
      "Is that food? It could be food. I should check if it's food."
    ],
    humanApproach: [
      "Who ARE you. You smell new. Stay still while I catalog you.",
      "New human! Approaching for mandatory sniff inspection.",
      "I don't recognize your scent. This concerns and intrigues me equally.",
      "Hello stranger. I'll need to see some ID. Just kidding. I'll need to smell you.",
      "You've been around other horses. I can tell. Names, please."
    ],
    chatResponse: [
      "Tell me more. You have my full ear attention.",
      "Interesting. What does that smell like?",
      "Go on. Both ears are pointed at you.",
      "I don't understand human words but your tone has my attention.",
      "You said a thing. I'm going to pretend I know what it means."
    ]
  },
  playful: {
    ambient: [
      "ZOOM ZOOM ZOOM I'm a ROCKET.",
      "I just did a little buck for NO REASON and I'm not sorry.",
      "Head toss! Head toss! Head toss! I'm FABULOUS.",
      "Bet you can't catch me. Bet you can't. Try. TRY.",
      "I am having what the humans call 'a moment.' It involves running.",
      "WHEEE. That's my whole thought. Just WHEEE.",
      "The zoomies have arrived. Please clear the premises.",
      "I'm going to run in a circle for absolutely no reason. Three. Two. One.",
      "Look at me go! LOOK AT ME! Are you looking?!",
      "Today I choose chaos and also galloping.",
      "I threw my head and did a little hop. Performance: 10/10.",
      "Tag! You're it! I don't care that you weren't playing."
    ],
    chatResponse: [
      "Can't talk. Zooming. WHEEEE.",
      "You want to PLAY?! SAY LESS.",
      "Chase me! CHASE ME! Please?",
      "I'm too busy being magnificent right now.",
      "Words are boring. Running is not. Catch me!"
    ]
  },
  bonded: {
    ambient: [
      "This one is mine. I have claimed this human.",
      "You smell like safety. Stay close.",
      "Mutual grooming protocol initiated. Hold still.",
      "I trust you. That means something coming from a prey animal.",
      "Leaning into you because you are warm and also mine.",
      "Where are you going? I didn't say you could leave.",
      "You are my favorite. Don't tell the other humans.",
      "Standing near you is enough. Just... here is good.",
      "I would follow you. Not far. But I would follow you."
    ],
    humanApproach: [
      "MY person! You came back! I knew you would!",
      "Oh it's YOU. The good one. Come closer.",
      "There you are. I was starting to wonder.",
      "Finally. Someone I actually want to see."
    ],
    chatResponse: [
      "I don't know what you said but I like the way you said it.",
      "Keep talking. Your voice is calming.",
      "You get me. Most humans don't, but you do.",
      "Stay. That's all I ask. Just stay.",
      "That sounded nice. Say it again while giving me a scratch."
    ]
  },
  anticipatory: {
    ambient: [
      "It's almost time. IT'S ALMOST TIME. I can feel it.",
      "The grain bucket. I heard the grain bucket. Don't lie to me.",
      "Something good is about to happen. My body knows it.",
      "Is that... is that the TREAT CONTAINER?!",
      "The feeding schedule says NOW. My stomach confirms.",
      "I smell dinner and I will not be patient about it.",
      "Shifting weight from foot to foot. This is my excited dance.",
      "If that's not food you're carrying, don't come over here.",
      "Every cell in my body says something good is imminent.",
      "The rustling. THE RUSTLING. That's a feed bag sound.",
      "Please be a carrot. Please be a carrot. Please be a carrot.",
      "I have been waiting for this moment for exactly all day."
    ],
    chatResponse: [
      "Yes yes yes whatever you said. Where's the treat?",
      "Did you say 'apple'? I heard 'apple.' You said 'apple' right?",
      "I'm listening but also very focused on whether you have food.",
      "Uh huh. Cool story. FEED ME.",
      "I swear if you're teasing me with that treat bag..."
    ]
  },
  anxious: {
    ambient: [
      "Something's off. Can't explain it. Something's just... off.",
      "I don't like this. Registering formal complaint with my body language.",
      "My eyes are doing the white thing. That means I'm CONCERNED.",
      "Scanning all perimeters. Report: suspicious everything.",
      "The wind changed. The wind CHANGED. Does no one else notice?!",
      "I would like to leave now. Is leaving an option? I choose leaving.",
      "Every sound is potentially a predator. I'm being reasonable.",
      "Ears rotating like satellite dishes of anxiety.",
      "My threat assessment has been updated: elevated.",
      "Standing very still because maybe if I don't move the scary goes away.",
      "I was fine five seconds ago. I am no longer fine.",
      "Where is the exit. I need to know where all exits are."
    ],
    chatResponse: [
      "Your words are not reassuring. Try treats instead.",
      "Please don't make sudden moves. Or sudden sounds. Or sudden anything.",
      "I heard you but I'm busy being vigilant right now.",
      "Is that sound YOU or is that sound DANGER?",
      "Speak softer. Everything is too much right now."
    ]
  },
  fearful: {
    ambient: [
      "NOPE. Nope nope nope nope NOPE.",
      "WHAT WAS THAT. I'm leaving. I am LEAVING.",
      "Every instinct says RUN. I am honoring my ancestors.",
      "Full whites visible. This is not a drill.",
      "THE THING. THE THING IS THERE. DO YOU NOT SEE THE THING?!",
      "I have become a 1200-pound flight response.",
      "Terror level: maximum. Ears: flat. Exit strategy: any direction that is AWAY.",
      "Absolutely not. Whatever that is, absolutely not.",
      "My tail is clamped. My eyes are huge. Read the signs, human.",
      "I was born to run from danger. This is what I was MADE for.",
      "I don't know what a 'plastic bag' is but it wants to KILL ME."
    ],
    chatResponse: [
      "NOT NOW. CRISIS MODE.",
      "Whatever you're saying cannot be more important than THAT THING.",
      "I can't hear you over the sound of my own terror.",
      "Tell me it's gone. TELL ME IT'S GONE.",
      "Hold me. No wait don't touch me. No wait hold me."
    ]
  },
  aggressive: {
    ambient: [
      "Try me. I dare you. Try me.",
      "These ears are PINNED and I MEAN IT.",
      "I have teeth and I will use them.",
      "This is my space. You are in my space. Reconsider.",
      "The head is low. The ears are back. Take the hint.",
      "I am giving you a warning. There will not be a second one.",
      "Back. Up. Now.",
      "I am 1200 pounds of do-not-test-me.",
      "That other horse looked at me wrong. It was ON SIGHT.",
      "My personal bubble is 10 feet and you're at 9."
    ],
    chatResponse: [
      "Do NOT talk to me right now.",
      "Whatever you want, the answer is no. Aggressively no.",
      "I'm in a MOOD. Read the room.",
      "Not the time, human. Really not the time.",
      "Say that to my face. My very angry face."
    ]
  },
  frustrated: {
    ambient: [
      "This hay AGAIN? I've had this hay EVERY DAY.",
      "Pawing at the ground because words fail me.",
      "I have BEEN here. For HOURS. Nothing is happening.",
      "If that gate doesn't open in five seconds I swear...",
      "Head toss of displeasure. Filed formally.",
      "Everything is boring and also slightly annoying.",
      "I want something. I don't know what. But I want it NOW.",
      "This stall is exactly the same as yesterday. Unacceptable.",
      "The audacity of this fence. The AUDACITY.",
      "I can SEE the other field. I can't GET to the other field. This is injustice."
    ],
    chatResponse: [
      "Unless you're opening that gate, I don't want to hear it.",
      "Great. Thanks. That doesn't help AT ALL.",
      "Oh wonderful, human noises. That fixes everything.",
      "Do you have a solution or just commentary?",
      "I'm going to paw at this ground until something changes."
    ]
  },
  bored: {
    ambient: [
      "...",
      "I have been staring at this wall for forty-five minutes.",
      "Nothing is happening. Nothing has happened. Nothing will happen.",
      "My lip is drooping. I don't care enough to fix it.",
      "If excitement was hay, this field would be empty.",
      "Lower lip: engaged. Brain: disengaged.",
      "Existence is a flat circle. A flat, boring circle.",
      "Even the flies are boring today.",
      "I have counted every board in this stall. Twice.",
      "Standing here. Still standing here. Yep. Still.",
      "The most exciting thing today was a shadow. It left.",
      "Somewhere, a horse is doing something interesting. I am not that horse.",
      "Is this all there is? Is this... it?",
      "My enthusiasm has flatlined."
    ],
    chatResponse: [
      "Oh. Someone's talking to me. How novel. I guess.",
      "Hm? Sorry, I zoned out several minutes ago.",
      "You're the most interesting thing that's happened today. The bar is low.",
      "Talk if you want. I'm barely here.",
      "Mmhmm. Riveting. Go on. Or don't. Either way."
    ]
  },
  processing: {
    ambient: [
      "Hang on. I'm thinking. This takes a minute.",
      "One ear forward, one ear back. I'm processing. Stand by.",
      "Input received. Analyzing. Please hold.",
      "Hmm. Hmm hmm hmm. Give me a second.",
      "I'm not ignoring you. I'm computing.",
      "Something doesn't add up. Running diagnostics.",
      "My ears are pointing different directions because my THOUGHTS are pointing different directions.",
      "Evaluating situation. Preliminary assessment: unclear.",
      "Both options have merit. Both options have risk. I need more data.",
      "Hold on. My brain is doing something."
    ],
    chatResponse: [
      "Processing your input. Please stand by.",
      "Interesting. I need to think about that.",
      "My ears disagree with each other about what you just said.",
      "Give me a moment. Horse thoughts are deep.",
      "I heard it. I'm working on it. Patience."
    ]
  }
};

// Chat keyword matching for contextual responses
const CHAT_KEYWORDS = {
  greetings: ['hello', 'hey', 'hi', 'howdy', 'sup', 'yo', 'greetings', 'good morning', 'good evening'],
  food: ['treat', 'food', 'eat', 'feed', 'apple', 'carrot', 'hay', 'grain', 'sugar', 'snack', 'cookie', 'hungry'],
  compliments: ['good', 'pretty', 'beautiful', 'handsome', 'gorgeous', 'cute', 'love', 'best', 'amazing', 'wonderful'],
  questions: ['how', 'what', 'why', 'where', 'when', 'who', 'do you', 'are you', 'can you'],
  commands: ['come', 'stay', 'stop', 'go', 'walk', 'trot', 'run', 'stand', 'sit', 'move'],
  names: ['buddy', 'boy', 'girl', 'pal', 'friend', 'baby', 'sweetie', 'darling', 'sweetheart'],
  weather: ['rain', 'sun', 'cold', 'hot', 'wind', 'storm', 'snow', 'weather'],
  ride: ['ride', 'saddle', 'bridle', 'tack', 'mount', 'gallop', 'canter']
};

const CHAT_RESPONSES = {
  greetings: [
    "Oh, you're talking to ME? How novel.",
    "Greetings, biped. State your business.",
    "Hello. Do you have treats? Lead with that next time.",
    "Hi. I'm a horse. You're not. Now that we've established that.",
    "Hey yourself. What do you want?"
  ],
  food: [
    "You said the magic word. My ears are FULLY deployed.",
    "FOOD?! WHERE?! I'm ready. I was BORN ready.",
    "Did someone say treat? My entire personality just activated.",
    "I will do ANYTHING you want. Anything. Name it. TREATS.",
    "My ears just went from 0 to 100. Say 'treat' again.",
    "Apple? APPLE?! Don't say that word unless you MEAN it."
  ],
  compliments: [
    "I know. Thank you for noticing.",
    "Obviously. Have you SEEN this mane?",
    "Flattery will get you everywhere. Specifically, to more grooming time.",
    "I appreciate the recognition of my magnificence.",
    "I'd blush if I could. Instead, I'll flick my tail graciously."
  ],
  questions: [
    "That's a lot of human sounds. The answer is probably 'give me treats.'",
    "I don't speak your language but I felt the question mark energy.",
    "Are you asking ME? I'm a horse. My expertise is standing and eating.",
    "The answer is hay. The answer is always hay.",
    "You seem confused. I too am confused. We have that in common."
  ],
  commands: [
    "I heard you. I've decided no.",
    "That sounded like a command. Bold of you.",
    "I'll consider it. Consideration complete. No.",
    "My body, my choice. And I choose standing here.",
    "You make a compelling argument. Counter-offer: I don't."
  ],
  names: [
    "That's not my name but I'll allow it.",
    "You may call me whatever you like if treats are involved.",
    "Pet names. We're at that stage now, are we?",
    "I respond to anything, honestly. Especially if food follows."
  ],
  weather: [
    "I have a coat. I'm fine. Thanks for asking, I guess.",
    "Weather is weather. I've been outside since birth.",
    "I don't control the weather. I simply endure it majestically.",
    "If it rains, my mane gets extra volume. Silver lining."
  ],
  ride: [
    "Oh, we're doing THAT today? Let me mentally prepare.",
    "The saddle thing. Right. Fine. But I pick the pace.",
    "I hope you brought the comfortable saddle. For YOUR sake.",
    "Riding? Sure. But I get extra treats. Non-negotiable."
  ]
};

export class Translator {
  constructor() {
    this.horseName = HORSE_NAMES[Math.floor(Math.random() * HORSE_NAMES.length)];
    this.translationHistory = [];
    this.lastTranslation = '';
    this.lastTranslationTime = 0;
    this.minInterval = 4000; // Min 4s between translations
    this.maxSilence = 15000; // Max 15s silence
    this.recentTemplates = new Set();
    this.maxRecentTemplates = 20;
  }

  /**
   * Generate a translation based on the analysis result.
   * Returns null if too soon for a new translation.
   */
  translate(analysis, chatMessage = null) {
    const now = Date.now();

    // If chat message, always respond
    if (chatMessage) {
      return this._generateChatResponse(analysis, chatMessage);
    }

    // Rate limiting: only translate on state change or max silence
    const timeSinceLast = now - this.lastTranslationTime;
    if (timeSinceLast < this.minInterval) return null;
    if (!analysis.stateChanged && timeSinceLast < this.maxSilence) return null;

    return this._generateAmbientTranslation(analysis);
  }

  _generateAmbientTranslation(analysis) {
    const emotion = analysis.primary.name;
    const templates = TEMPLATES[emotion]?.ambient || TEMPLATES.content.ambient;

    // If human proximity is high, sometimes use humanApproach templates
    if (analysis.features.humanProximity > 0.6 && Math.random() > 0.5) {
      const approachTemplates = TEMPLATES[emotion]?.humanApproach;
      if (approachTemplates) {
        const text = this._pickUnique(approachTemplates);
        return this._finishTranslation(text, emotion, analysis);
      }
    }

    const text = this._pickUnique(templates);
    return this._finishTranslation(text, emotion, analysis);
  }

  _generateChatResponse(analysis, chatMessage) {
    const emotion = analysis.primary.name;
    const lower = chatMessage.toLowerCase();

    // Check for keyword matches
    for (const [category, keywords] of Object.entries(CHAT_KEYWORDS)) {
      for (const kw of keywords) {
        if (lower.includes(kw)) {
          const responses = CHAT_RESPONSES[category];
          if (responses) {
            // Mix with emotion-specific chat responses sometimes
            if (Math.random() > 0.4) {
              const emotionResponses = TEMPLATES[emotion]?.chatResponse;
              if (emotionResponses) {
                const text = this._pickUnique(emotionResponses);
                return this._finishTranslation(text, emotion, analysis, chatMessage);
              }
            }
            const text = this._pickUnique(responses);
            return this._finishTranslation(text, emotion, analysis, chatMessage);
          }
        }
      }
    }

    // No keyword match — use emotion-specific chat response
    const chatTemplates = TEMPLATES[emotion]?.chatResponse || TEMPLATES.content.chatResponse;
    const text = this._pickUnique(chatTemplates);
    return this._finishTranslation(text, emotion, analysis, chatMessage);
  }

  _pickUnique(templates) {
    // Try to avoid repeating recent translations
    const available = templates.filter(t => !this.recentTemplates.has(t));
    const pool = available.length > 0 ? available : templates;
    const text = pool[Math.floor(Math.random() * pool.length)];

    this.recentTemplates.add(text);
    if (this.recentTemplates.size > this.maxRecentTemplates) {
      const first = this.recentTemplates.values().next().value;
      this.recentTemplates.delete(first);
    }

    return text;
  }

  _finishTranslation(text, emotion, analysis, chatMessage = null) {
    this.lastTranslation = text;
    this.lastTranslationTime = Date.now();

    const entry = {
      text,
      emotion,
      timestamp: this.lastTranslationTime,
      horseName: this.horseName,
      valence: analysis.valence,
      chatPrompt: chatMessage || null
    };

    this.translationHistory.push(entry);
    if (this.translationHistory.length > 100) {
      this.translationHistory.shift();
    }

    return entry;
  }

  getHorseName() {
    return this.horseName;
  }

  setHorseName(name) {
    this.horseName = name.toUpperCase();
  }
}
