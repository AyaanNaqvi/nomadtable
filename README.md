# NomadTable

A social app for solo travelers. Open it in a new city and see a map of the events happening around you: pub crawls, brunches, kayaking trips, jazz nights. Tap a pin to read the invite, register, and you are dropped straight into the event's group chat. You can also host your own events and see who joined.

> **Status:** working prototype. The app runs entirely on built-in mock data. The Express API exists but is **not connected to the app yet**, and there is **no database**.

## Features

**Explore (map)**
- Stylized map with one pin per event, colored by category (nightlife, food & drinks, outdoors, culture)
- Category filter chips with live counts, and a Map / List toggle
- Tap a pin for the full invite: host, description, schedule, price, who is going, and a "Sponsored by" footer on sponsored events
- **Get Tickets** registers you and opens the event's group chat immediately
- **Not interested anymore** hides an event from the map and the counts
- **+ button** opens a *Create an event* sheet (title, category, details, when, price). The new pin appears on the map with a gold ring, placed in the emptiest spot so it never hides under another pin

**My events** (Profile → My events)
- **Upcoming** and **Past** tabs
- Expand an event to see **who joined**, or "No one has joined yet"
- **End event** moves an upcoming event to Past and removes its pin from the map

**Chat**
- Registering for an event (or hosting one) adds a group chat for it automatically
- Event chats open with a welcome message from the host, followed by messages from other attendees
- Chat list with unread badges, plus a message thread you can type into

**Also included**
- **Saved**: events you are going to or have bookmarked
- **Notifications**: a feed that clears the unread dot when opened
- **Profile**: completion ring, stats and a settings menu

## Tech stack

| Layer | What's used |
|---|---|
| Frontend | React Native with Expo (SDK 57), JavaScript |
| Navigation | React Navigation (bottom tabs plus a native stack) |
| Graphics | `react-native-svg` for the map background and progress rings, `@expo/vector-icons` for icons |
| State | One React Context provider (`AppContext`), in memory |
| Backend | Node.js with Express 4 and CORS |
| Database | None yet; the API keeps data in memory and resets on restart |

The map is a hand-drawn SVG rather than a real map provider, so it needs no API keys and renders identically on iOS, Android and web. Pins are positioned by percentage.

## Project structure

```
nomadtable/
├── app/                      React Native (Expo) frontend
│   ├── App.js                Navigation: tabs (Saved, Explore, Chat, Profile) + stack screens
│   └── src/
│       ├── screens/          Explore, Saved, Chat, ChatThread, Profile, Notifications, MyEvents
│       ├── components/       EventSheet, CreateEventSheet, MapBackground, MapPins,
│       │                     TopBar, CategoryChips, Avatar
│       ├── context/          AppContext: joined/saved events, created events, chats, notifications
│       ├── data/             mockData.js: all sample events, chats and notifications
│       └── theme/            colors.js: the coral/pink palette
└── server/                   Express API
    ├── server.js             Routes
    └── data.js               In-memory seed data
```

## Getting started

You need **Node.js 20 or newer** and **Git**.

### Run the app

```bash
git clone https://github.com/AyaanNaqvi/nomadtable.git
cd nomadtable/app
npm install
npm run web
```

Open http://localhost:8081. The first start takes about a minute while Metro bundles the app.

To run it on a phone, install **Expo Go**, run `npx expo start` in `app/`, and scan the QR code. The phone and computer must be on the same Wi-Fi network. If the QR code won't connect, use `npx expo start --tunnel`.

### Run the API (optional)

```bash
cd nomadtable/server
npm install
npm start
```

The API runs at http://localhost:3001. Try http://localhost:3001/api/events. Use `npm run dev` to restart automatically on file changes.

## API reference

| Area | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Map data | `GET /api/categories`, `/api/travelers`, `/api/hostels` |
| Events | `GET /api/events?category=nightlife`, `GET /api/events/:id`, `POST /api/events/:id/join`, `POST /api/events/:id/save` (toggles), `POST /api/events/:id/not-interested` |
| Saved | `GET /api/me/saved` (returns `going` and `saved`) |
| Profile | `GET /api/me` |
| Chat | `GET /api/conversations`, `GET` and `POST /api/conversations/:id/messages` |
| Notifications | `GET /api/notifications`, `POST /api/notifications/read-all` |

There is no authentication. Everything belongs to a single demo user, and all data resets when the server restarts.

## Known limitations

- **State resets on reload.** Joined events, created events and chats live in memory in the app. Messages you type in a thread are also lost when you leave it.
- **Chat and join data is sample content.** Messages from other attendees, and the lists of who joined past events, are placeholder mock data. Real joins from other people need the backend.
- **The API is behind the app.** It has the original five events and no endpoint to create events. It has no event-chat, "my events" or past-events support, and it still serves traveler and hostel data the app no longer shows.
- No authentication, no real-time updates, no push notifications.

## Roadmap

1. Bring the API in line with the app (create events, event chats, my events, who joined) and connect the app to it
2. Add a database (PostgreSQL with PostGIS for location queries is a natural fit) and replace the in-memory data
3. Authentication and real user accounts
4. Real-time chat and push notifications
5. A real map provider with live location
6. Closed beta in a single city, then multi-city launch with sponsored placements and ticketing
