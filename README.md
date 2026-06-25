# task-management

A task management app built with React Native and Expo — add, complete, search, and filter tasks, with everything persisted locally.

## What was implemented

The app is built around a single `useTasks` hook that owns all task state, persists it to `AsyncStorage` on every change, and seeds five sample tasks from a public API the first time the app runs (with a try/catch fallback to an empty list if the device is offline). Three screens — list, add, and detail — share that state through a small React Context wrapper and are wired together with React Navigation's native-stack navigator.

**Core features**
- Add a task (title required, optional description), with inline validation and a shake animation on error
- View task list with a checkbox to toggle completion and a button to delete (with a confirm dialog)
- Tap a task to open a detail screen showing the full description, status, and formatted creation date — same toggle/delete actions available there
- Tasks persist across app restarts via AsyncStorage
- Loading state on first launch, and distinct empty-state messaging depending on context (no tasks at all, nothing in the current filter, no search matches)

**Bonus features**
- Search — case-insensitive filtering by title
- Filter tabs — All / Active / Completed, swipeable left/right or tappable, with an animated sliding indicator
- Local storage — AsyncStorage persistence so data survives a restart
- Navigation — React Navigation stack across list, add, and detail screens

On top of the assignment requirements, the UI also has a small set of native-feeling touches: animated task add/remove transitions, a sequenced checkbox-fill animation before a completed task leaves its tab, light haptic feedback on toggle/delete/add, and a toast confirmation when a task is created.

## Tech stack

- [Expo](https://expo.dev) SDK 54 + React Native 0.81
- TypeScript (strict mode)
- React Navigation (`@react-navigation/native` + native-stack)
- `@react-native-async-storage/async-storage` for local persistence
- `react-native-reanimated` + `react-native-gesture-handler` for animations
- `react-native-pager-view` for the swipeable filter tabs
- `expo-haptics` for tactile feedback
- Functional components and hooks only — no class components

## Setup

```bash
git clone https://github.com/ArtSurdulli/task-management.git
cd task-management
npm install
npx expo start
```

Scan the QR code with the **Expo Go** app (iOS/Android) to run it on a device, or press `i` / `a` in the terminal to launch an iOS/Android simulator. The app targets Expo Go for SDK 54.

## Troubleshooting

**"Project is incompatible with this version of Expo Go"** — the app targets SDK 54. Update Expo Go on your device to a version that supports SDK 54.

**"Could not connect to the server" / app won't load after scanning** — the phone and computer must be on the same Wi-Fi. Networks that block device-to-device traffic (office, university, public hotspots) will cause this. Switch to tunnel mode:
```bash
npx expo start --tunnel
```
The first run may prompt to install `@expo/ngrok` — accept it.

**QR code points to `localhost` or `127.0.0.1`** — force LAN mode:
```bash
npx expo start --lan
```

**Stale cache / unexpected bundling errors after install** — clear the Metro cache:
```bash
npx expo start -c
```

**Port 8081 already in use** — start on a different port:
```bash
npx expo start --port 8082
```

## Public API

On first launch (when there's no data in storage yet), the app fetches 5 sample todos from [JSONPlaceholder](https://jsonplaceholder.typicode.com/todos?_limit=5) and seeds the task list with them. This only happens once — after that, everything comes from AsyncStorage. If the request fails (e.g. no network), the app just starts with an empty list instead of crashing.

## Screenshots

| | | |
|:---:|:---:|:---:|
| <img src="assets/screenshots/IMG_1.jpg" width="220"> | <img src="assets/screenshots/IMG_2.jpg" width="220"> | <img src="assets/screenshots/IMG_3.jpg" width="220"> |
| Task list with all tasks | Active filter showing incomplete tasks | Completed filter showing finished tasks |
| <img src="assets/screenshots/IMG_4.jpg" width="220"> | <img src="assets/screenshots/IMG_5.jpg" width="220"> | <img src="assets/screenshots/IMG_6.jpg" width="220"> |
| Delete confirmation dialog | Empty state when nothing is completed | Searching for a task by title |
| <img src="assets/screenshots/IMG_7.jpg" width="220"> | <img src="assets/screenshots/IMG_8.jpg" width="220"> | <img src="assets/screenshots/IMG_9.jpg" width="220"> |
| No results when the search has no match | Creating a new task | Form validation when the title is empty |
