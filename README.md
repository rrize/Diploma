# CodeLens — AI-Powered Code Analyzer

Web application for automated source code analysis using Claude AI.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS, Monaco Editor |
| Backend | Express.js, TypeScript |
| Database | Firebase Firestore |
| Auth | Firebase Authentication |
| AI | Google Gemini (gemini-1.5-flash) |

## Project Structure

```
Diploma/
├── frontend/          # Next.js application
│   └── src/
│       ├── app/       # Pages (App Router)
│       ├── components/
│       ├── hooks/
│       ├── lib/       # Firebase client, API calls
│       └── types/
└── backend/           # Express.js API
    └── src/
        ├── config/    # Firebase Admin init
        ├── middleware/ # JWT auth
        ├── routes/    # /api/analysis, /api/health
        ├── services/  # Claude API, Firestore
        └── types/
```

## Setup

### 1. Firebase

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password sign-in
3. Enable **Firestore Database** → Start in production mode
4. Add Firestore index: Collection `analyses`, field `userId` (ASC) + `createdAt` (DESC)
5. Generate a **Service Account** key (Project Settings → Service Accounts)

### 2. Gemini API (free)

Get a key at [aistudio.google.com](https://aistudio.google.com) → **Get API key** — no credit card required.

### 3. Environment Variables

**backend/.env** (copy from `.env.example`):
```
PORT=5000
GEMINI_API_KEY=AIza...
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FRONTEND_URL=http://localhost:3000
```

**frontend/.env.local** (copy from `.env.example`):
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 4. Install & Run

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Run both (in separate terminals)
cd backend && npm run dev
cd frontend && npm run dev
```

Frontend: http://localhost:3000  
Backend: http://localhost:5000

## Analysis Pipeline

```
User input (code + language)
        │
        ▼
  Input validation (Zod)
        │
        ▼
  Firebase Auth check
        │
        ▼
  Prompt construction
        │
        ▼
  Claude API call (claude-haiku-4-5)
        │
        ▼
  JSON response parsing
        │
        ▼
  Firestore persistence
        │
        ▼
  Structured report to client
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/analysis | Create analysis |
| GET | /api/analysis | List user's analyses |
| GET | /api/analysis/:id | Get single analysis |
| DELETE | /api/analysis/:id | Delete analysis |

All `/api/analysis` routes require `Authorization: Bearer <firebase-id-token>`.
