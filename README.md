# Brand Guider

Brand Guider is a mobile app that helps students and young professionals build their personal brand. You set up a brand profile, plan your posts, track how they do, and get growth tips. Reminders on your phone help you keep a steady posting habit.

It is built with **Expo / React Native**, uses **Firebase** for accounts and data, and can use **Google Gemini** for AI tips.

## Features

- **Sign up and log in** with email and password (Firebase Authentication), plus password reset
- **Onboarding** that walks new users through setting up their brand
- **Brand profile**: your niche, audience, voice and platforms
- **Content planner**: schedule posts on a calendar
- **Stats**: enter your numbers by hand and watch your growth and brand score
- **Goals**: set a target and track your progress toward it
- **Tips**: AI suggestions from Gemini, or built-in tips if there is no API key
- **Reminders**: local notifications on your phone, even when the app is closed
- **Admin panel**: view and manage user accounts (admin role only)
- **Cloud sync**: data is saved in Firestore, and security rules limit each user to their own data

## Tech stack

| Area | Tools |
|------|-------|
| App | Expo SDK 57, React Native 0.86, React 19, TypeScript |
| Navigation | React Navigation (bottom tabs + native stack) |
| Backend | Firebase Authentication, Cloud Firestore |
| AI | Google Gemini API (optional) |
| Device | expo-notifications, expo-device, expo-crypto, AsyncStorage |
| Tests | Node test runner via `tsx` |

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) (LTS)
- The **Expo Go** app on your phone (Android or iOS), or a web browser

### Install and run

```bash
git clone https://github.com/HashirDS/BrandGuider.git
cd BrandGuider
npm install
npx expo start
```

- **On a computer:** press `w`, or open http://localhost:8081
- **On a phone:** open Expo Go and scan the QR code shown in the terminal

### Gemini AI tips (optional)

Copy `.env.example` to `.env` and add your key:

```
EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
```

Without a key, the app still works and shows its built-in tips. Never commit your `.env` file.

### Demo account

```
Email:    zarish@brandguider.app
Password: User1234
```

## Scripts

| Command | What it does |
|---------|--------------|
| `npm start` | Start the Expo dev server |
| `npm run web` | Run the app in the browser |
| `npm run android` | Build and run a native Android build |
| `npm test` | Run the unit and integration tests |

## Project structure

```
├── App.tsx                 # Navigation: auth, user tabs, admin stack
├── index.ts                # Entry point
├── src/
│   ├── domain/             # Types and business rules (score, brand gate, tips)
│   ├── screens/            # Dashboard, Brand, Plan, Stats, Goals, Tips, Reminders, Admin, Auth...
│   ├── services/           # Firebase, Firestore sync, Gemini, notifications, storage
│   ├── store/AppStore.tsx  # App-wide state
│   ├── theme.ts, ui.tsx    # Colours and shared UI components
│   └── motion.tsx          # Animations
├── tests/                  # rules.test.ts (unit), flow.test.ts (integration)
├── assets/                 # Icons and images
├── firestore.rules         # Firestore security rules
└── app.json                # Expo configuration
```

## Firebase

The Firebase project settings are in `src/services/firebase.ts`. To deploy the Firestore security rules:

```bash
npx firebase-tools deploy --only firestore:rules
```

## Roadmap

- Google Sign-In
- Pull stats automatically from Instagram and LinkedIn (entered by hand for now)

## Author

**Asher Mehfooz** ([@HashirDS](https://github.com/HashirDS)). Final Year Project.
