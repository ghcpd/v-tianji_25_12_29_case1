# Design Discussion Platform

## Project Structure

```
├── src/
│   ├── components/          # React components with various design patterns
│   │   ├── Dashboard.tsx
│   │   ├── DataFetchingExample.tsx
│   │   ├── FormHandlingExample.tsx
│   │   └── NotificationSystem.tsx
│   ├── store/              # Multiple state management implementations
│   │   ├── zustandStore.ts
│   │   ├── jotaiStore.ts
│   │   └── recoilStore.ts
│   ├── hooks/               # Custom React hooks
│   │   └── useDataFetching.ts
│   ├── utils/               # Utility functions
│   │   └── performanceOptimizations.ts
│   ├── App.tsx
│   └── main.tsx
├── docs/                    # Documentation and decision records
│   ├── ARCHITECTURE_DECISIONS.md
│   ├── DESIGN_DEBATES.md
│   └── BRAINSTORMING_SESSIONS.md
└── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Build

```bash
npm run build
```

## Technology Stack

- React 18
- TypeScript
- Vite
- Zustand
- Jotai
- Recoil

