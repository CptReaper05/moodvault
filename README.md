# 🧠 MoodVault - Pocket Therapist

> **Your private, AI-powered mental wellness companion. All processing happens on-device—your thoughts never leave your phone.**

[![Expo](https://img.shields.io/badge/Expo-54.0-black?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react)](https://reactnative.dev)
[![License](https://img.shields.io/badge/License-Private-red)]()

## 🌟 Features

### Core Features
- **🤖 On-Device AI Analysis** - Powered by `@xenova/transformers`, all mood analysis happens locally
- **📝 Smart Journaling** - Text and voice journaling with instant emotional insights
- **💬 AI Therapist Chat** - Private, contextual conversations with an AI therapist
- **📊 Mood Trends & Analytics** - Visualize your emotional patterns over time
- **🔮 Mood Prediction** - ML-based predictions for proactive wellness
- **🚨 Crisis Detection** - Automatic detection of crisis keywords with resources
- **📋 Personalized Coping Plans** - AI-generated strategies based on your patterns
- **🧘 Breathing Exercises** - Guided breathing for stress relief
- **🙏 Gratitude Journal** - Daily prompts to build positive habits
- **🎵 Music Recommendations** - Mood-based music suggestions
- **🌤️ Weather-Mood Correlation** - Discover environmental impacts on your mood
- **🎤 Voice Diary** - Record and analyze voice entries
- **📈 Mood Streaks** - Track your consistency
- **🌍 Community Trends** - Anonymous, aggregated mood insights (opt-in)

### Privacy & Security
- **🔒 PIN Lock Protection** - Secure your journal with a PIN
- **💾 Local-First Storage** - SQLite database (native) / AsyncStorage (web)
- **🚫 Zero Cloud Processing** - All AI runs on-device
- **🔐 Encrypted Data** - Your thoughts stay private

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd pocket-therapist

# Install dependencies
npm install

# Start the development server
npm start
```

### Running on Devices

```bash
# iOS Simulator (Mac only)
npm run ios

# Android Emulator
npm run android

# Web Browser
npm run web
```

## 📱 Platform Support

- ✅ **iOS** - Full native support
- ✅ **Android** - Full native support  
- ✅ **Web** - Progressive Web App (PWA) with AsyncStorage fallback

## 🏗️ Architecture

### Tech Stack
- **Framework**: React Native with Expo Router
- **Database**: SQLite (native) / AsyncStorage (web)
- **AI/ML**: `@xenova/transformers` for on-device inference
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Hooks
- **Styling**: React Native StyleSheet + Linear Gradients

### Project Structure
```
pocket-therapist/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.jsx      # Journal/Home screen
│   │   ├── explore.jsx     # Trends/Analytics screen
│   │   └── chat.jsx        # AI Therapist chat
│   └── _layout.jsx        # Root layout
├── components/             # Reusable UI components
├── services/               # Business logic & AI services
│   ├── db.js              # Database utilities
│   ├── aiTherapist.js     # AI chat service
│   ├── runAnywhere.js     # Mood analysis
│   └── ...
├── hooks/                  # Custom React hooks
└── constants/              # Theme & configuration
```

## 🧪 Demo Mode

For hackathon presentations, you can seed demo data:

```bash
# Coming soon: npm run seed-demo
```

## 🔧 Development

### Key Scripts
```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm run lint       # Run ESLint
```

### Database
The app uses:
- **Native (iOS/Android)**: SQLite via `expo-sqlite`
- **Web**: AsyncStorage (JSON-based)

Database is automatically initialized on first launch.

## 📊 Features Breakdown

### 1. Mood Analysis
- Real-time sentiment analysis using on-device transformers
- Emotion detection (happy, sad, stressed, calm, angry, neutral)
- Intensity scoring (0-100%)
- Multi-emotion detection (emotion mix)

### 2. AI Therapist
- Context-aware conversations
- Remembers your journal history
- Provides evidence-based therapeutic responses
- Completely private (no data sent to servers)

### 3. Crisis Detection
- Keyword-based detection
- Provides crisis resources and hotlines
- Immediate alerts for concerning content

### 4. Analytics
- Daily/weekly/monthly mood trends
- Mood frequency analysis
- Stability metrics
- Weather correlation
- Personalized insights

## 🔐 Privacy

**Your data never leaves your device.** 
- All AI processing is on-device
- No cloud services required
- Optional anonymous community sharing (opt-in only)
- PIN-protected journal entries

## 🎯 Hackathon Highlights

### What Makes This Special
1. **100% On-Device AI** - No API costs, works offline
2. **Privacy-First** - Perfect for sensitive mental health data
3. **Comprehensive Features** - 20+ integrated wellness tools
4. **Production-Ready** - Real database, error handling, security
5. **Cross-Platform** - iOS, Android, Web from one codebase

### Technical Achievements
- On-device ML inference with transformers.js
- Efficient SQLite database with proper indexing
- Voice recognition and analysis
- Real-time mood prediction algorithms
- Beautiful, accessible UI with animations

## 🤝 Contributing

This is a hackathon project. For questions or improvements, please open an issue.

## 📄 License

Private - Hackathon Project

## 🙏 Acknowledgments

- Built with [Expo](https://expo.dev)
- AI powered by [Transformers.js](https://huggingface.co/docs/transformers.js)
- Icons from [Expo Vector Icons](https://icons.expo.fyi)

---

**Made with ❤️ for better mental health**
