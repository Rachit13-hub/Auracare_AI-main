# AuraCare AI — Skincare Analysis Platform

> "The smartest mirror you've ever owned."

Full-stack AI-powered skincare analysis platform. Upload a selfie → get a skin report, personalized routine, product recommendations, and progress tracking — all in under 10 seconds.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcrypt |
| Image Upload | Cloudinary (optional) |
| AI Chat | OpenAI GPT-4o-mini (optional, falls back to simulation) |
| Analysis Engine | Rule-based ML simulation (drop-in for real TF models) |

## Features

- **AI Skin Analysis** — Classifies skin type (5 types), detects 8+ concerns with severity + heatmap overlay
- **Routine Generator** — Rule-based AM/PM routine engine with ingredient conflict detection
- **Product Engine** — Match-scored product recommendations from 35+ product database
- **Progress Tracking** — Skin score timeline + calendar streak tracker with check-ins
- **Aura AI Chat** — Context-aware skincare assistant (OpenAI streaming or simulated)
- **Auth** — JWT + refresh tokens, Google OAuth ready
- **Dashboard** — Full progress overview with charts

## Project Structure

```
AuraCare_Ai/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/        # Nav, Decorations, SkinReportCard, etc.
│   │   ├── pages/             # Home, Auth, Analyze, Results, Routine, Products, Dashboard, Chat, Profile
│   │   ├── services/          # API service layer (axios)
│   │   ├── context/           # AuthContext
│   │   └── styles/            # globals.css
│   └── package.json
│
├── server/                    # Node.js + Express backend
│   ├── models/                # User, Analysis, Routine, Product, TrackingEntry, ChatMessage
│   ├── controllers/           # auth, analysis, routine, product, tracking, chat
│   ├── routes/                # RESTful API routes
│   ├── middleware/            # auth (JWT), upload (Cloudinary/multer)
│   ├── utils/                 # analysisEngine, routineEngine, productEngine, seedData
│   └── server.js
│
├── .env.example               # Environment variable template
└── package.json               # Root scripts
```

## Quick Setup

### 1. Clone & Install

```bash
# Install all dependencies
npm run install:all
# or manually:
cd server && npm install --legacy-peer-deps
cd ../client && npm install
```

### 2. Configure Environment

```bash
cp .env.example server/.env
# Edit server/.env with your values
```

**Required:**
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Random 64+ char string
- `JWT_REFRESH_SECRET` — Another random 64+ char string

**Optional (features degrade gracefully without these):**
- `CLOUDINARY_*` — Image upload CDN (without it, images aren't persisted)
- `OPENAI_API_KEY` — AI chat (without it, uses simulated responses)

### 3. Seed Product Database

```bash
cd server && npm run seed
# Inserts 35+ products into MongoDB
```

### 4. Run Development

```bash
# From project root — runs both frontend and backend
npm run dev

# Or separately:
npm run dev:server   # Backend on :5000
npm run dev:client   # Frontend on :5173
```

Open http://localhost:5173

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → JWT |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| POST | `/api/auth/logout` | Logout |

### Analysis
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analysis/upload` | Upload image → run analysis |
| GET | `/api/analysis/history` | Get past analyses |
| GET | `/api/analysis/progress` | Skin score timeline |
| GET | `/api/analysis/:id` | Get single analysis |
| DELETE | `/api/analysis/:id` | Delete analysis |

### Routines
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/routines/latest` | Get active routine |
| POST | `/api/routines/generate` | Generate from analysis |
| PUT | `/api/routines/:id` | Edit routine |
| GET | `/api/routines/history` | Past routines |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List (filters: category, priceRange, vegan, etc.) |
| GET | `/api/products/recommendations/:analysisId` | Personalized picks |
| GET | `/api/products/:id` | Product details |

### Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tracking/calendar?month=YYYY-MM` | Monthly calendar |
| POST | `/api/tracking/checkin` | Log AM/PM completion |
| GET | `/api/tracking/stats` | Streak, adherence % |
| GET | `/api/tracking/today` | Today's entry |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/message` | Send message (streaming SSE or JSON) |
| GET | `/api/chat/history` | Conversation history |
| DELETE | `/api/chat/history` | Clear history |

---

## Design System

Faithful implementation of the Auracare design from Claude Design:

| Token | Value |
|-------|-------|
| Background | `#F6F3EE` (warm cream) |
| Ink | `#1A1A1A` |
| Lavender | `#8B7CFF` (primary accent) |
| Peach | `#FFB5A7` |
| Butter | `#FFD670` |
| Fonts | Manrope (sans) + Fraunces (italic serif) |
| Radius | 28px (cards) |
| Style | Soft UI Evolution — organic blobs, floating animations, cutout images |

## Future Improvements

- [ ] Real ML models (EfficientNet-B0 via Python sidecar or HuggingFace Spaces)
- [ ] Google OAuth integration
- [ ] PDF progress report export
- [ ] Ingredient scanner (OCR)
- [ ] Climate-aware routine adjustment (weather API)
- [ ] Push notifications for routine reminders
- [ ] Community before/after sharing
- [ ] Dermatologist referral network
- [ ] Multi-language support (Hindi, Tamil, Telugu)

---

## Disclaimer

AuraCare is an AI tool for informational purposes only. It is not a medical device and does not provide medical diagnoses. Always consult a licensed dermatologist for serious skin conditions.
