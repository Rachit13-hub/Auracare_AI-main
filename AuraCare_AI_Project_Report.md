# AuraCare AI — Comprehensive Project Report

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Features & Modules](#4-features--modules)
   - 4.1 [Home / Landing Page](#41-home--landing-page)
   - 4.2 [Authentication System](#42-authentication-system)
   - 4.3 [Skin Analysis (Analyze Page)](#43-skin-analysis-analyze-page)
   - 4.4 [Results & Skin Report](#44-results--skin-report)
   - 4.5 [Personalized Routine Generator](#45-personalized-routine-generator)
   - 4.6 [Product Recommendation Engine](#46-product-recommendation-engine)
   - 4.7 [Dashboard & Progress Tracking](#47-dashboard--progress-tracking)
   - 4.8 [AI Chat Assistant — Aura](#48-ai-chat-assistant--aura)
   - 4.9 [User Profile & Preferences](#49-user-profile--preferences)
5. [ML Pipeline — Deep Dive](#5-ml-pipeline--deep-dive)
   - 5.1 [System Overview](#51-system-overview)
   - 5.2 [Image Preprocessing Pipeline](#52-image-preprocessing-pipeline)
   - 5.3 [Model 1 — Skin Type Classifier](#53-model-1--skin-type-classifier)
   - 5.4 [Model 2 — Concern Detection (v2)](#54-model-2--concern-detection-v2)
   - 5.5 [Fitzpatrick Scale Estimation](#55-fitzpatrick-scale-estimation)
   - 5.6 [Health Score Computation](#56-health-score-computation)
   - 5.7 [Fallback Rule-Based Engine](#57-fallback-rule-based-engine)
6. [Backend API Architecture](#6-backend-api-architecture)
7. [Database Schema](#7-database-schema)
8. [Frontend Design System](#8-frontend-design-system)
9. [Security & Privacy](#9-security--privacy)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Key Algorithms & Logic](#11-key-algorithms--logic)
12. [Product Catalog](#12-product-catalog)
13. [Limitations & Disclaimers](#13-limitations--disclaimers)
14. [Summary Table of Features](#14-summary-table-of-features)

---

## 1. Project Overview

**AuraCare AI** is a full-stack, AI-powered skincare analysis and recommendation platform. It enables users to upload a facial selfie and receive within seconds:

- A clinically-framed skin type classification (oily, dry, combination, normal, or sensitive)
- Detection of up to 5 active skin concerns with severity percentages and facial region heatmaps
- A skin health score (0–100)
- A personalized AM and PM skincare routine with step-by-step ingredient science
- AI-matched product recommendations from a curated database of 35+ real products
- A conversational AI skincare assistant ("Aura") powered by LLaMA 3.3 70B via Groq
- A progress tracking dashboard with calendar, streaks, and skin score charts

The platform is built with a **privacy-first** approach — uploaded images are processed in memory, never stored permanently unless the user explicitly provides consent via cloud upload, and all data is tied to authenticated accounts.

**Target Audience:** General consumers seeking science-backed skincare guidance without dermatologist appointments. Particularly suited for users in South Asia (Indian brand integration, INR pricing).

**Status:** v1.0 — Functional full-stack product with real ML inference pipeline.

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                          │
│          React 18 + Vite + Tailwind CSS + React Router           │
│  Pages: Home, Auth, Analyze, Results, Routine, Products,         │
│         Dashboard, Chat, Profile                                  │
└───────────────────────────┬─────────────────────────────────────┘
                            │ REST API (Axios, JSON)
                            │ Server-Sent Events (Chat streaming)
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER (Node.js)                       │
│             Express.js · Port 5000                                │
│  Routes: /api/auth, /api/analysis, /api/routines,                │
│          /api/products, /api/tracking, /api/chat                  │
│  Auth: JWT (access token) + Refresh Token + Google OAuth 2.0     │
│  Storage: Cloudinary (images) · MongoDB (data)                    │
│  Security: Helmet, CORS, Rate Limiting (express-rate-limit)       │
└──────────┬────────────────────────────────┬────────────────────┘
           │                                │
           ▼                                ▼
┌──────────────────────┐    ┌────────────────────────────────────┐
│   MongoDB (Atlas)     │    │   Python FastAPI ML Service        │
│  Collections:         │    │   Port 8000                        │
│  - users              │    │   POST /analyze                     │
│  - analyses           │    │   GET  /health                      │
│  - routines           │    │                                    │
│  - products           │    │   Models loaded at startup:        │
│  - trackingentries    │    │   - skin_type_model.h5  (EfficientNetB0)│
│  - chatmessages       │    │   - concern_model_v2.keras          │
│  - chatsessions       │    │     (EfficientNetV2B0)             │
└──────────────────────┘    └──────────────┬─────────────────────┘
                                            │
                            ┌───────────────┘
                            ▼
                  ┌──────────────────────┐
                  │  External LLM APIs    │
                  │  - Groq (LLaMA 3.3)  │
                  │  - OpenAI (fallback) │
                  │  - Simulated (demo)  │
                  └──────────────────────┘
```

**Data Flow for a Skin Analysis:**
1. User uploads image → `POST /api/analysis/upload` (multipart/form-data)
2. Node.js receives image via Multer → Cloudinary (optional) → Buffer sent to ML service
3. Python FastAPI receives base64 image → runs preprocessing pipeline
4. Model 1 (EfficientNetB0) classifies skin type → 3-class softmax → mapped to 5 types
5. Model 2 (EfficientNetV2B0) detects concerns → 5-label sigmoid → threshold filtering
6. Fitzpatrick scale estimated from brightness heuristic
7. Health score computed from base + concern severity penalty
8. Result JSON returned to Node.js → saved to MongoDB → routine auto-generated → returned to client
9. Client renders Results page with heatmap, concern bars, routine preview

---

## 3. Technology Stack

### Frontend
| Component | Technology |
|-----------|-----------|
| Framework | React 18.3.1 |
| Build Tool | Vite |
| Routing | React Router DOM 7.4 |
| Styling | Tailwind CSS + custom CSS variables |
| State Management | React Context (AuthContext) + Zustand 5.0 |
| Charts | Recharts 2.15 |
| HTTP Client | Axios 1.8 |
| Icons | Lucide React 0.477 |
| Fonts | Manrope (sans-serif) + Fraunces (italic serif accents) |

### Backend
| Component | Technology |
|-----------|-----------|
| Runtime | Node.js |
| Framework | Express.js 4.21 |
| Database | MongoDB + Mongoose 8.10 |
| Authentication | JWT (jsonwebtoken 9.0) + bcryptjs |
| OAuth | Passport.js + passport-google-oauth20 |
| File Upload | Multer 1.4 + multer-storage-cloudinary |
| Cloud Storage | Cloudinary |
| Security | Helmet 8.0 + CORS + express-rate-limit |
| Logging | Morgan |
| AI (Chat) | Groq SDK (LLaMA 3.3 70B) + OpenAI SDK (fallback) |
| Validation | express-validator |

### ML Service
| Component | Technology |
|-----------|-----------|
| Framework | FastAPI (Python) |
| Deep Learning | TensorFlow / Keras |
| Image Processing | OpenCV (cv2) |
| Model Format | .h5 (Skin Type) + .keras (Concern Detection v2) |
| Preprocessing | NumPy, base64 |
| Face Detection | OpenCV Haar Cascade |
| API Protocol | REST JSON + CORS |

---

## 4. Features & Modules

### 4.1 Home / Landing Page

The landing page (`/`) serves as the marketing and discovery surface. It is fully responsive and designed for both logged-in and guest users.

**Sections:**
- **Hero Section:** Large headline with animated floating elements, a demo skin analysis card showing "Combination skin · 91% confidence · 4 concerns detected · Score 74/100", and CTAs to "Analyze my skin" and "Sign up free". Social proof strip: No app download · No subscription · GDPR-compliant · Works on any device.
- **Marquee Strip:** Horizontally scrolling ticker listing all platform features: Skin Analysis, AI Routine Generator, Product Picks, Progress Tracking, Aura Chat, Fitzpatrick Support, SPF Reminders, Ingredient Science.
- **How It Works (3 steps):** (1) Take a selfie → (2) AI analyzes your skin → (3) Get your report. Each step displayed as a card with an icon.
- **Concerns We Detect:** Pill-shaped tags for all 8 advertised concern categories: Acne, Hyperpigmentation, Dark Circles, Redness, Wrinkles, Enlarged Pores, Uneven Texture, Dehydration.
- **Feature Highlights:** Progress tracking preview with an SVG line chart showing a 90-day skin score improvement (+25 points), plus a dark-mode AI chat preview showing real example conversations about retinol and vitamin C.
- **Testimonials Section:** Three user reviews with name, skin type, before/after scores (e.g., 55 → 72).
- **Call-to-Action Section:** Full-width dark card with "Analyze my skin now" button.
- **Footer:** Disclaimer that results are AI-generated and not medical advice.

**Navigation behavior:**
- Unauthenticated: Shows "How it works", "Concerns", "Reviews" links + Sign in / Analyze CTA
- Authenticated: Shows Dashboard, Analyze, Routine, Products, Ask Aura links + user avatar + Sign out

---

### 4.2 Authentication System

**Page:** `/auth`

AuraCare supports two authentication methods:

**Email/Password Authentication:**
- Registration: Name (optional) + Email + Password (minimum 8 characters)
- Login: Email + Password
- Password hashed with bcryptjs (salt rounds: 12)
- JWT access token issued on login/register
- Refresh token stored in database for silent re-authentication

**Google OAuth 2.0:**
- "Continue with Google" button on auth page
- Passport.js GoogleStrategy handles OAuth flow
- Existing email accounts are linked to Google if the email matches
- User avatar and display name pulled from Google profile

**Token Management (AuthContext):**
- Access token stored in memory (not localStorage — XSS protection)
- Auto-refresh via refresh token on app load
- All API calls include Authorization: Bearer header via Axios interceptor

**Rate Limiting:**
- Auth endpoints: max 20 requests per 15-minute window (stricter than global)
- Global API: max 200 requests per 15-minute window

**User Data Stored:**
- email, name, age, gender, authProvider (email/google), googleId, avatar
- preferences: budget tier, vegan, crueltyFree, fragranceFree, sensitivities[], notifications

---

### 4.3 Skin Analysis (Analyze Page)

**Page:** `/analyze`

The analysis page walks the user through three visual states:

**State 1 — Upload Screen:**
- Instructions panel: Front-facing portrait · Even natural lighting · Bare skin
- Image upload zone: Supports JPEG, PNG, WebP up to 10MB
- Drag-and-drop support with visual feedback
- Preview with "Image ready for analysis" confirmation overlay
- "Upload photo" and "Try demo" buttons (demo mode runs analysis without a real image using the rule-based fallback engine)
- Privacy note: "Your photo is processed in-memory and discarded immediately."
- Unauthenticated users are redirected to `/auth` when they try to start analysis

**State 2 — Analyzing Screen:**
- Animated scan line moving over the user's photo
- 5-stage progress indicator with real-time labels:
  1. Detecting face landmarks…
  2. Analyzing skin texture…
  3. Classifying skin type…
  4. Mapping concern regions…
  5. Generating your routine…
- SVG animated concern dots appear progressively on the face as each stage completes
- Progress bar fills to ~90% during upload, jumps to 100% on response

**State 3 — Auto-redirect:**
- On successful analysis, navigates to `/results/:analysisId`

**File Handling:**
- FormData with `image` field sent to `POST /api/analysis/upload`
- Node.js Multer reads the buffer
- Buffer base64-encoded and forwarded to Python ML service
- Cloudinary upload (if configured) saves the image and returns a URL for the Results page

---

### 4.4 Results & Skin Report

**Page:** `/results/:id`

The results page is the central deliverable of the platform. It presents the ML output in a rich, visual interface.

**Hero Summary Card:**
- User's analyzed photo (cutout style, organic shape)
- Report date
- Headline: "You have [skin type] skin." (e.g., "You have oily skin.")
- Badges: Skin Type · Confidence % · Fitzpatrick Type I–VI · N concerns detected
- Skin Health Score gauge (SVG arc, 0–100)

**Skin Map Panel (Left column):**
- Interactive face heatmap: The user's photo with colored SVG circles overlaid on detected concern regions
- Tap/click a region to learn more about that concern
- When selected, shows a detailed description panel below the map with:
  - Concern label and color badge
  - Clinical description (e.g., "Comedones and inflammatory lesions detected across the T-zone. BHA exfoliation (salicylic acid 2%) and niacinamide 10% serum will clear this in 4–6 weeks.")

**Concerns Detected Panel (Right column):**
- Each concern shown as a bar with severity percentage, confidence, colored indicator
- Clicking a concern bar syncs the active heatmap region on the left

**Routine Preview (Right column):**
- AM/PM tab switcher
- Shows first 4 steps of the generated routine (step number, product name, key ingredients)
- "View full routine" button → `/routine`

**Actions:**
- Back button
- Re-scan button → `/analyze`
- Save report button → triggers browser print dialog (CSS print styles hide nav/UI chrome, output is a clean PDF-ready report)

**Disclaimer:**
- Yellow warning banner: "This analysis is AI-generated and for informational purposes only. It is not a medical diagnosis."

---

### 4.5 Personalized Routine Generator

**Page:** `/routine`

The routine is auto-generated by the rule-based `routineEngine.js` immediately after every skin analysis and saved to the `routines` collection.

**Generation Logic:**

The routine is structured around the user's skin type (base layer) and top 2 detected concerns (treatment layer):

**AM Routine (Morning):**
1. **Cleanser** — Skin-type specific (e.g., Salicylic acid gel for oily skin, Creamy hydrating cleanser for dry)
2. **Primary Concern Serum** — Targeted AM serum (e.g., Niacinamide 10% for acne, Vitamin C 15% for pigmentation)
3. **Secondary Concern Serum** — If a second concern is detected and different from primary
4. **Moisturizer** — Skin-type specific (e.g., Oil-free gel for oily, Rich barrier cream for dry)
5. **SPF** — Always last (e.g., Matte SPF 50 PA++++ for oily, Mineral SPF 50 for sensitive)

**PM Routine (Evening):**
1. **Cleanser (Double Cleanse)** — PM cleanser is always skin-type specific (e.g., Oil cleanser → gel for combination, Micellar water for sensitive)
2. **Toner** — Skin-type specific hydrating or balancing toner
3. **Primary Concern Treatment** — PM actives (e.g., 2% BHA leave-on for acne, Retinaldehyde 0.05% for wrinkles)
4. **Secondary Concern Treatment** — If applicable
5. **Moisturizer/Barrier Cream** — Richer PM variant

**Weekly Treatments:** One skin-type specific weekly mask or treatment (e.g., Clay mask 2x/week for oily, Overnight hydration mask for dry)

**Each step includes:**
- Product name and category
- Key ingredient list
- Instructions (application method, quantity, wait time)
- "Why this works" explanation (ingredient science rationale)
- "Don't mix with" conflict warnings (e.g., retinol + AHA on same night)
- Estimated time/duration

**Routine Display:**
- Sun (AM) / Moon (PM) tab switcher
- Accordion-style expandable steps — collapsed shows name + top 2 ingredients; expanded shows full details
- Weekly treatments section shown separately
- Disclaimer: "Introduce one new active at a time. Always patch test. Wear SPF 50 daily when using actives."
- Link to Product Picks page

**Ingredient Conflict Detection:**
- Built-in knowledge pairs: retinol + AHA, retinol + BHA, vitamin C + niacinamide (high dose), benzoyl peroxide + retinol

---

### 4.6 Product Recommendation Engine

**Page:** `/products`

**Product Database:** 35+ real, commercially available skincare products seeded into MongoDB.

**Categories covered:**
- Cleanser (5 products)
- Toner (4 products)
- Serum (8 products)
- Moisturizer (6 products)
- SPF / Sunscreen (4 products)
- Eye Cream (3 products)
- Mask (2 products)
- Exfoliant (2 products)
- Face Oil (2 products)

**Brands included:** CeraVe, La Roche-Posay, Minimalist, Neutrogena, COSRX, Paula's Choice, The Ordinary, Klairs, The Inkey List, Plum, Dot & Key, Pilgrim, Bioderma, Olay, Forest Essentials, Origins, Kama Ayurveda, The Derma Co, Re'equil

**Price range:** INR 299 (Minimalist budget) to INR 2,499 (Origins premium)

**Per-product metadata stored:**
- name, brand, category, price (INR), priceRange (budget/mid-range/premium)
- keyIngredients[], skinTypes[], targets[] (concern names)
- isVegan, isCrueltyFree, isFragranceFree, isParabenFree
- rating (e.g., 4.8/5), reviewCount, timeOfDay (am/pm/both)
- description, howToUse, imageUrl, purchaseUrl

**Match Score Algorithm (0–100):**
- Skin type match: +40 points (if skin type in product.skinTypes or 'all')
- Concern match: +18 points per matched concern (max +35)
- Vegan preference match: +5 points
- Cruelty-free preference match: +5 points
- Fragrance-free preference match: +5 points
- Rating bonus: up to +10 points based on (rating - 3) × 5

**Filtering Options:**
- Category chips: All, cleanser, toner, serum, moisturizer, spf, eye-cream, treatment, mask, exfoliant, oil
- Price range dropdown: All / budget / mid-range / premium
- Toggle filters: Vegan · Cruelty-free · Fragrance-free
- Text search: matches product name, brand, or ingredients
- Clear all filters button

**Personalized Recommendations ("My Picks"):**
- Shown when user has a completed analysis
- Products grouped by routine step category
- Each product shows match score badge
- Toggle shown/hidden via "Show my picks (N categories)" button

**Pagination:** 12 products per page with Prev/Next navigation

---

### 4.7 Dashboard & Progress Tracking

**Page:** `/dashboard`

The dashboard is the main authenticated hub, loaded with 6 parallel API calls at mount:

**Stat Strip (4 cards):**
1. **Skin Score** — Latest healthScore with delta from first scan (e.g., ↑ +25 pts)
2. **Streak** — Consecutive days with at least one check-in (🔥 fire emoji at 7+ days)
3. **Adherence** — Percentage of days with completed routines in last 30 days
4. **Total Scans** — All-time analysis count since joining

**Today's Routine Panel:**
- AM/PM tab with all routine steps listed (step number, name, key ingredients)
- "Log AM/PM routine done ✓" button — toggles check-in for today
- Button turns green with checkmark when logged
- Prevents double-logging (toggle behavior)

**Skin Health Progress Chart:**
- SVG line chart (via Recharts or custom SVG path) showing healthScore over all past analyses
- "Aura says" motivational insight card below the chart (personalized based on score delta)

**Tracking Calendar:**
- Monthly calendar view showing which days had AM/PM routine completions
- Color-coded: fully logged days vs partial vs none
- Current month by default

**Concern Progress Bars:**
- Up to 4 concerns from latest analysis
- Horizontal progress bar showing current severity %
- Goal marker at <20%

**Scan History (Before & After grid):**
- Last 4 analyses shown as photo thumbnails in a 4-column grid
- "Latest" badge on most recent scan
- Clicking any thumbnail navigates to that result
- Date and health score shown below each thumbnail

**Aura's Weekly Focus Card (dark card):**
- AI-generated personalized focus message based on skin type and score delta
- "New scan" and "Ask Aura" CTA buttons

**Check-in System (TrackingEntry model):**
- One entry per user per day
- Fields: date, amCompleted (bool), pmCompleted (bool)
- Streak calculated server-side from consecutive days with at least one completed routine

---

### 4.8 AI Chat Assistant — Aura

**Page:** `/chat`

Aura is a conversational AI skincare assistant. It is context-aware — it reads the user's latest skin analysis data and incorporates it into responses.

**Architecture:**
- Multi-session chat: each conversation is a separate `ChatSession` document
- Messages persisted in `ChatMessage` collection (last 10 messages per session used as context window)
- Server-Sent Events (SSE) for real-time streaming token output
- Session auto-titled from first user message (first 50 characters)

**LLM Integration Priority:**
1. **Groq API** (primary) — LLaMA 3.3 70B Versatile model, 400 max tokens, streaming via SSE
2. **OpenAI API** (fallback if GROQ_API_KEY missing) — GPT-4o-mini, 400 max tokens, streaming
3. **Simulated Responses** (demo mode if no API key) — Rule-based keyword matching for common questions

**System Prompt — Aura's Personality:**
> "You are Aura, a warm and knowledgeable AI skincare assistant. Think of yourself as a knowledgeable friend who happens to have a degree in dermatology — not clinical, but trustworthy. Always remind users this is not medical advice. Never recommend prescription medications. Keep responses concise (3–5 sentences) unless detail is requested."

**Analysis Context Injection:**
When the user has a skin analysis, the system prompt is augmented with:
```
User's latest skin analysis:
- Skin type: [oily/dry/combination/normal/sensitive]
- Health score: [X]/100
- Concerns: [Acne · T-zone (severity: 72%), Enlarged Pores (severity: 58%), ...]
```
This enables personalized, context-aware advice rather than generic answers.

**UI Features:**
- Left sidebar: session list with timestamps, delete button (hover-reveal), "New conversation" button
- Collapsible sidebar (toggle chevron button)
- "Context loaded" badge when analysis data is active
- Quick questions shown on empty chat: 5 pre-set questions (e.g., "Can I use retinol and vitamin C together?")
- Streaming dots animation while waiting for response
- Message timestamps
- Enter to send, Shift+Enter for new line
- Disclaimer banner: "Not medical advice. Consult a dermatologist for serious skin concerns."

---

### 4.9 User Profile & Preferences

**Page:** `/profile`

Allows users to update:
- Display name
- Age and gender
- Skincare preferences: budget tier (budget/mid-range/premium), vegan, crueltyFree, fragranceFree
- Sensitivity notes
- Notification settings

These preferences feed into the product recommendation engine's filtering and scoring.

---

## 5. ML Pipeline — Deep Dive

### 5.1 System Overview

The ML service is a **standalone Python FastAPI microservice** running on port 8000. It loads two TensorFlow/Keras models once at startup and exposes a single inference endpoint. The Node.js backend calls this service via HTTP POST; if the ML service is unreachable (ECONNREFUSED or AbortError within 15 seconds), the system gracefully falls back to a rule-based engine.

**Endpoints:**
- `GET /health` — Returns `{ status: "ok", models_loaded: true/false, version: "1.0.0" }`
- `POST /analyze` — Accepts `{ image: "<base64 string>" }`, returns full analysis JSON

**Model Files:**
```
ml/models/
├── skin_type_model.h5          (EfficientNetB0, skin type classifier)
├── concern_model_v2.keras      (EfficientNetV2B0, concern detector)
└── concern_metadata_v2.json    (thresholds, class names, image size config)
```

---

### 5.2 Image Preprocessing Pipeline

All incoming images pass through a standardized 7-step pipeline before reaching either model:

**Step 1 — Base64 Decode:**
- Accepts base64 strings with or without `data:image/...;base64,` prefix
- Strips the data URI prefix if present
- Decodes bytes → OpenCV BGR numpy array
- Raises ValueError if image is corrupted or unsupported format

**Step 2 — Face Detection & Crop (OpenCV Haar Cascade):**
- Uses `haarcascade_frontalface_default.xml` (included with OpenCV)
- Parameters: scaleFactor=1.1, minNeighbors=5, minSize=(80, 80)
- If a face is detected: crops to bounding box with 20% padding on all sides (clamped to image bounds)
- Metadata recorded: `face_detected: true`, `crop_box: {x, y, w, h, img_w, img_h}`
- If no face detected: uses full image (graceful degradation)

**Step 3 — Noise Reduction (Bilateral Filter):**
- `cv2.bilateralFilter(d=9, sigmaColor=75, sigmaSpace=75)`
- Chosen over Gaussian blur because bilateral filtering preserves skin edge detail (pore boundaries, fine lines) while smoothing noise
- Critical for accurate concern detection

**Step 4 — White Balance (Gray-World Assumption):**
- Computes mean of each RGB channel separately
- Scales each channel so its mean matches the global mean across all channels
- Corrects for warm/cool lighting conditions (incandescent vs. sunlight vs. LED)
- Improves cross-device consistency (phone cameras vary widely in white balance)

**Step 5 — Contrast Enhancement (CLAHE):**
- Converts BGR → LAB color space
- Applies Contrast Limited Adaptive Histogram Equalization (CLAHE) on the L (luminance) channel only
- clipLimit=2.0, tileGridSize=(8, 8)
- Converts back to BGR
- Enhances local contrast without over-saturating colors (critical for detecting subtle redness and pigmentation)

**Step 6 — Image Quality Assessment:**
- Lighting score: Laplacian variance on grayscale (`cv2.Laplacian(gray, cv2.CV_64F).var() / 5`, capped at 100). Higher variance = sharper = better lighting
- Image quality tier from original resolution:
  - Excellent: > 1,000,000 pixels (e.g., 1000×1000+)
  - Good: > 400,000 pixels (e.g., 640×640)
  - Fair: > 100,000 pixels (e.g., 320×320)
  - Poor: ≤ 100,000 pixels

**Step 7 — Resize & Format:**
- Resize to 300×300 (TARGET_SIZE — concern model input size) using `INTER_AREA` interpolation (best for downsampling)
- Convert BGR → RGB (TensorFlow/Keras convention)
- Cast to float32, values in [0, 255] range (each model applies its own `preprocess_input` internally)
- Add batch dimension → shape (1, 300, 300, 3)

---

### 5.3 Model 1 — Skin Type Classifier

**Architecture:** EfficientNetB0 (pre-trained on ImageNet, fine-tuned for skin type classification)

**Model file:** `skin_type_model.h5`

**Input shape:** (1, 224, 224, 3) — the preprocessed 300×300 tensor is resized to 224×224 using `cv2.resize` with INTER_AREA interpolation before passing to this model

**Output:** Raw logits (1, 3) → passed through `tf.nn.softmax` → probabilities [p_dry, p_normal, p_oily]

**Training classes (3):** dry · normal · oily (alphabetical order, per Keras convention)

**Post-processing — Mapping 3 Classes to 5 Skin Types:**

The model outputs 3 classes, but the platform exposes 5 clinically meaningful skin types. A deterministic mapping logic is applied to the softmax probabilities:

| Condition | Result | Confidence |
|-----------|--------|------------|
| p_oily > 0.28 AND p_dry > 0.28 AND max_prob < 0.60 | **combination** | min(p_oily + p_dry, 0.99) × 100 |
| max_prob < 0.45 (no confident class) | **sensitive** | (1 − max_prob) × 70 |
| p_oily is highest | **oily** | p_oily × 100 |
| p_dry is highest | **dry** | p_dry × 100 |
| p_normal is highest | **normal** | p_normal × 100 |

**Design rationale:**
- Combination skin has simultaneous oily and dry signals — detected by checking both probabilities are elevated but neither dominates
- Sensitive skin is not a directly learnable texture class; instead it is inferred from prediction uncertainty (low confidence in all three categories suggests diffuse/reactive skin)
- Confidence reported as a percentage (e.g., 78.4%)

**Base Health Scores by Skin Type:**
| Skin Type | Base Health Score |
|-----------|------------------|
| normal | 82 |
| combination | 72 |
| oily | 70 |
| dry | 68 |
| sensitive | 65 |

---

### 5.4 Model 2 — Concern Detection (v2)

**Architecture:** EfficientNetV2B0 (EfficientNetV2 variant, pre-trained on ImageNet, fine-tuned for multi-label skin concern detection)

**Model file:** `concern_model_v2.keras`

**Version:** v2 (supercedes original `concern_model.h5` which used the same EfficientNetB0 backbone but with lower input resolution)

**Input shape:** (1, 300, 300, 3)

**Preprocessing applied before inference:**
```python
concern_input = tf.keras.applications.efficientnet_v2.preprocess_input(tensor.copy())
# Scales pixel values from [0, 255] to [-1, 1] range (EfficientNetV2 convention)
```

**Output:** Raw logits (1, 5) → passed through `tf.nn.sigmoid` → 5 independent probabilities [0, 1], one per concern

**Multi-label nature:** Unlike the skin type model (single-class), concern detection is **multi-label** — a user can have acne AND pigmentation AND redness simultaneously. Each concern is independent.

**Concern Classes (5):**

| Index | Concern Name | Label | Color | Typical Regions |
|-------|-------------|-------|-------|----------------|
| 0 | acne | Acne · T-zone | #FF8E7A (coral) | Forehead, chin |
| 1 | pigmentation | Pigmentation / Dark Spots | #F5BE3A (gold) | Cheeks |
| 2 | pores | Enlarged Pores | #6B58F2 (purple) | Nose, cheeks |
| 3 | redness | Redness / Rosacea | #FF6B6B (red) | Both cheeks |
| 4 | wrinkles | Fine Lines / Wrinkles | #B8D8B0 (green) | Forehead, eye corners |

**Per-Label Thresholds (from concern_metadata_v2.json):**
| Concern | Threshold | Rationale |
|---------|-----------|-----------|
| acne | 0.70 | High threshold to reduce false positives on non-inflamed blemishes |
| pigmentation | 0.70 | High — lighting variation can create false signals |
| pores | 0.70 | High — image resolution affects detection |
| redness | 0.65 | Slightly lower — redness can be subtle but clinically significant |
| wrinkles | 0.70 | High — fine lines require high confidence to report |

**Post-processing — Concern Filtering:**
1. For each concern: if `sigmoid_prob >= threshold` → detected
2. Severity = `round(prob × 100)` (percentage)
3. Confidence = `round(min(prob × 110, 99))` (capped at 99%)
4. Sort detected concerns by severity descending
5. Cap at MAX_CONCERNS = 5
6. Guarantee at least MIN_CONCERNS = 2: if fewer than 2 are above threshold, force-add the top-probability concerns (with severity floored at 20%)

**Facial Region Heatmap Coordinates (normalized 0–100%):**
Each concern has predefined heatmap regions matching typical facial anatomy:

```
acne:         [{cx:50, cy:38, r:22}, {cx:45, cy:65, r:16}, {cx:55, cy:65, r:14}]
              (forehead + chin bilateral)
pigmentation: [{cx:62, cy:48, r:26}, {cx:38, cy:52, r:20}]
              (right cheek + left cheek)
pores:        [{cx:50, cy:50, r:18}, {cx:44, cy:42, r:12}, {cx:56, cy:42, r:12}]
              (nose center + bilateral sides)
redness:      [{cx:35, cy:55, r:24}, {cx:65, cy:55, r:24}]
              (both cheeks, large radius)
wrinkles:     [{cx:50, cy:28, r:28}, {cx:30, cy:62, r:14}, {cx:70, cy:62, r:14}]
              (forehead + eye corners bilateral)
```

**Clinical Descriptions per Concern:**
- **Acne:** "Comedones and inflammatory lesions detected across the T-zone. BHA exfoliation (salicylic acid 2%) and niacinamide 10% serum will clear this in 4–6 weeks."
- **Pigmentation:** "Melanin clustering detected, likely sun-induced or post-inflammatory. Vitamin C 15% serum + SPF 50+ daily will lighten this over 8–12 weeks."
- **Pores:** "Dilated follicular openings detected on the nose and cheek zone. Niacinamide 10% and clay mask 2×/week will minimise their appearance within 6–8 weeks."
- **Redness:** "Diffuse erythema detected on cheek areas, indicative of mild rosacea or sensitivity. Centella asiatica, azelaic acid 10%, and fragrance-free products are your allies."
- **Wrinkles:** "Fine expression lines detected around the forehead and eye corners. Retinoids + peptide serum used consistently will visibly improve these over 12 weeks."

---

### 5.5 Fitzpatrick Scale Estimation

The Fitzpatrick scale (Types I–VI) classifies human skin tone from very fair (I) to very dark (VI). AuraCare estimates this using a **luminance heuristic** rather than a dedicated model:

```python
brightness = mean(rgb_tensor) / 255.0  # Mean pixel brightness, normalized 0-1

Fitzpatrick I   → brightness > 0.78
Fitzpatrick II  → brightness > 0.65
Fitzpatrick III → brightness > 0.52
Fitzpatrick IV  → brightness > 0.40
Fitzpatrick V   → brightness > 0.28
Fitzpatrick VI  → brightness ≤ 0.28
```

The Fitzpatrick scale is displayed on the Results page as an informational badge. It is used to contextualize product and ingredient advice (e.g., darker skin types are more prone to post-inflammatory hyperpigmentation, and certain laser-grade treatments carry higher risk).

**Note:** This is a coarse estimation. It can be influenced by image lighting conditions. A dedicated skin tone classifier with a balanced dataset would be needed for clinical accuracy.

---

### 5.6 Health Score Computation

The health score (0–100) is a composite metric computed as follows:

```
Base Score = BASE_HEALTH[skin_type]
           = 82 (normal) | 72 (combination) | 70 (oily) | 68 (dry) | 65 (sensitive)

Severity Penalty = Σ (concern.severity × 0.15) for all detected concerns
Concern Bonus    = len(detected_concerns) × 2   [slight boost for having concerns identified vs. not]

Health Score = clamp(35, 95, round(Base - Severity_Penalty + Concern_Bonus))
```

**Example calculation for oily skin with acne (72%) and pores (58%):**
```
Base = 70
Severity Penalty = (72 × 0.15) + (58 × 0.15) = 10.8 + 8.7 = 19.5
Concern Bonus    = 2 × 2 = 4
Health Score     = clamp(35, 95, round(70 − 19.5 + 4)) = clamp(35, 95, 55) = 55
```

Score interpretation:
- 85–95: Excellent skin health
- 70–84: Good, minor concerns present
- 55–69: Moderate concerns, routine intervention recommended
- 40–54: Significant concerns, active treatment needed
- 35–39: Multiple severe concerns (floor value)

---

### 5.7 Fallback Rule-Based Engine

When the Python ML service is unavailable (offline, loading, timed out), `analysisEngine.js` provides a **deterministic rule-based fallback**. This ensures the platform always returns a result, even in development or when the ML service hasn't started.

**Key characteristics:**
- Seeded by a hash of the image filename + current timestamp (so repeated uploads of the same file within a session can vary slightly)
- Skin type selected by `hash % 5` (cycling through all 5 types)
- Concern detection uses skin-type-specific probability weights (e.g., oily skin: 75% chance of acne, 70% chance of enlarged pores)
- Concern regions, descriptions, and colors match the ML model output exactly (identical JSON schema)
- Processing simulated with 200–800ms delay for realistic UX
- Simulates image quality and lighting score values
- Produces identical output structure as the ML service

**Skin Type Concern Probability Weights (Fallback):**
| Skin Type | Acne | Pores | Pigmentation | Redness | Wrinkles |
|-----------|------|-------|-------------|---------|----------|
| Oily      | 75%  | 70%   | 40%         | 25%     | 15%      |
| Dry       | 15%  | 15%   | 35%         | 45%     | 65%      |
| Combination | 60% | 55%  | 50%         | 30%     | 20%      |
| Normal    | 20%  | 20%   | 35%         | 20%     | 25%      |
| Sensitive | 40%  | 20%   | 30%         | 75%     | 25%      |

---

## 6. Backend API Architecture

**Server:** Express.js on port 5000

### API Routes

#### `/api/auth`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user (email + password) |
| POST | `/login` | Login, returns access + refresh tokens |
| POST | `/refresh` | Get new access token from refresh token |
| POST | `/logout` | Invalidate refresh token |
| GET | `/google` | Redirect to Google OAuth |
| GET | `/google/callback` | OAuth callback, issues JWT, redirects to client |
| GET | `/me` | Get current user profile |
| PUT | `/profile` | Update user profile and preferences |

#### `/api/analysis`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload image → run ML → save analysis + auto-generate routine |
| GET | `/:id` | Get single analysis with populated routine |
| GET | `/history` | Paginated analysis history (default limit: 10) |
| GET | `/progress` | Returns progressPoints[] for chart rendering |
| DELETE | `/:id` | Delete an analysis |

#### `/api/routines`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/latest` | Most recent routine for authenticated user |
| GET | `/:id` | Specific routine by ID |

#### `/api/products`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List products with filters (category, priceRange, vegan, crueltyFree, fragranceFree, search) + pagination |
| GET | `/recommendations/:analysisId` | Get scored recommendations grouped by routine category |
| GET | `/:id` | Single product detail |

#### `/api/tracking`
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/checkin` | Log AM/PM routine completion for today |
| GET | `/today` | Get today's tracking entry |
| GET | `/calendar/:month` | Get all entries for a given month (YYYY-MM format) |
| GET | `/stats` | Returns streak, adherence %, total check-ins |

#### `/api/chat`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/sessions` | List all chat sessions (last 50, sorted by updatedAt) |
| POST | `/sessions` | Create new chat session |
| DELETE | `/sessions/:id` | Delete session + all its messages |
| POST | `/message` | Send message → LLM → SSE stream response |
| GET | `/history` | Get messages for a session |
| DELETE | `/history` | Clear all messages in a session |

---

## 7. Database Schema

### User
```
email: String (unique, indexed)
passwordHash: String (bcrypt, 12 rounds)
name: String
age: Number (13–120)
gender: enum [female, male, non-binary, prefer-not-to-say]
authProvider: enum [email, google]
googleId: String
avatar: String (URL)
preferences: {
  budget: enum [budget, mid-range, premium]
  isVegan: Boolean
  isCrueltyFree: Boolean
  isFragranceFree: Boolean
  sensitivities: [String]
  notifications: Boolean
}
refreshToken: String
timestamps: true
```
*Note: passwordHash and refreshToken are stripped from all JSON responses via toJSON transform*

### Analysis
```
userId: ObjectId (ref: User, indexed with createdAt)
imageUrl: String (Cloudinary URL)
imagePublicId: String (Cloudinary public ID for deletion)
skinType: enum [oily, dry, combination, normal, sensitive]
skinTypeConfidence: Number (0–100)
fitzpatrickScale: Number (1–6)
concerns: [{
  name: String
  label: String
  severity: Number
  confidence: Number
  regions: [{cx, cy, r}]
  description: String
  color: String
}]
healthScore: Number (0–100)
metadata: {
  imageQuality: enum [excellent, good, fair, poor]
  lightingScore: Number
  faceDetected: Boolean
  processingTime: Number (ms)
}
routineId: ObjectId (ref: Routine)
timestamps: true
```

### Routine
```
userId: ObjectId (ref: User)
analysisId: ObjectId (ref: Analysis)
skinType: String
concerns: [String]
amRoutine: [{
  order, category, name, ingredients[], why, duration, instructions,
  avoid[], keyIngredients[]
}]
pmRoutine: [{same structure}]
weeklyTreatments: [{
  name, frequency, ingredients[], instructions
}]
notes: String
timestamps: true
```

### Product
```
name, brand, category, price, priceRange
keyIngredients: [String]
skinTypes: [String]
targets: [String]  (concern names)
isVegan, isCrueltyFree, isFragranceFree, isParabenFree: Boolean
rating: Number, reviewCount: Number
timeOfDay: enum [am, pm, both]
description, howToUse, imageUrl, purchaseUrl: String
matchScore: Number  (computed at query time, not stored)
```

### TrackingEntry
```
userId: ObjectId (ref: User)
date: String (YYYY-MM-DD, unique per user)
amCompleted: Boolean
pmCompleted: Boolean
timestamps: true
```
*Compound index on {userId, date} — one entry per user per day enforced at application level*

### ChatSession
```
userId: ObjectId (ref: User)
title: String  (auto-set from first message, max 50 chars)
timestamps: true (updatedAt refreshed on every message)
```

### ChatMessage
```
userId: ObjectId (ref: User)
sessionId: ObjectId (ref: ChatSession)
role: enum [user, assistant]
content: String
analysisContext: ObjectId (ref: Analysis, nullable)
timestamps: true
```

---

## 8. Frontend Design System

AuraCare uses a custom design system built on CSS variables and Tailwind CSS utility classes.

### Color Palette
| Variable | Hex | Usage |
|----------|-----|-------|
| `--bg` | #F6F3EE | Page background (warm cream) |
| `--bg-2` | #EDE8E0 | Secondary surfaces (sidebar, strips) |
| `--ink` | #1A1A1A | Primary text, buttons, dark elements |
| `--ink-2` | #3D3D3D | Secondary text |
| `--muted` | #8A8A8A | Placeholder, labels, captions |
| `--line` | #E5E0D8 | Borders, dividers |
| `--lav` | #8B7CFF | Primary accent (lavender) |
| `--lav-deep` | #5F4FD6 | Lavender text on light backgrounds |
| `--lav-soft` | #F0EEFF | Lavender tint backgrounds |
| `--peach` | #FFB5A7 | Secondary accent (peach) |
| `--peach-deep` | #D4614A | Peach text |
| `--peach-soft` | #FFF0EC | Peach tint backgrounds |
| `--butter` | #FFD670 | Tertiary accent (golden yellow) |
| `--butter-deep` | #B07800 | Butter text |
| `--butter-soft` | #FFFAEC | Butter tint backgrounds |
| `--green` | #4CAF50 | Positive states (check-in done) |

### Typography
- **Sans-serif:** Manrope (weights 400–800) — all body text, UI elements
- **Serif accent:** Fraunces (italic) — brand name "Care" in AuraCare logo, hero headlines, Aura name in chat

### Shape Language
- Rounded corners: `rounded-2xl` (16px), `rounded-3xl` (24px), `rounded-4xl` (custom 32px)
- Pill buttons: `rounded-full`
- **Blob shapes:** Organic SVG ellipses used as decorative background elements with CSS animations (`float`, `float-slow`)
- **Cutout images:** Irregular polygon clip-paths on profile photos and hero images for an editorial feel
- **Sticker elements:** Rotated circular cards with serif font (e.g., "~10s scan")

### Animation
- Scroll reveal: IntersectionObserver adds `.in` class triggering CSS opacity/translateY transitions with staggered delays
- Float animations: CSS `@keyframes float` with rotation variation via `--r` custom property
- Marquee: CSS `@keyframes marquee` infinite horizontal scroll
- Loading dots: 3 staggered pulsing dots

### Navigation Design
- Fixed top nav bar with glassmorphism effect (backdrop-filter: blur 20px)
- Background changes from 60% opacity to 95% opacity on scroll (scrollY > 20px)
- Bottom border appears on scroll
- Desktop: pill-shaped nav links container with white glassmorphism background
- Mobile: slide-down rounded overlay menu with backdrop blur
- Active link highlighted with white pill background and shadow

---

## 9. Security & Privacy

### Authentication Security
- Passwords hashed with bcrypt (12 salt rounds — computationally expensive enough to resist brute force)
- JWT access tokens (short-lived, in-memory only — not localStorage)
- Refresh tokens stored in database (can be invalidated server-side on logout)
- Google OAuth — no password required, tokens handled by Google
- Auth routes rate-limited to 20 requests / 15 minutes (brute-force protection)

### Image Privacy
- Images are processed in-memory by default
- Not stored unless Cloudinary credentials are configured (opt-in)
- If stored, Cloudinary URL is kept for the Results page and Dashboard scan history
- Privacy notice shown on Analyze page: "Your photo is processed in-memory and discarded immediately."
- Terms note: "Your images are processed in-memory and never shared."

### API Security
- Helmet.js sets security headers (CSP, HSTS, X-Frame-Options, etc.)
- CORS restricted to configured CLIENT_URL origin
- Global rate limiter: 200 requests / 15 minutes per IP
- express-validator for request body validation
- ML service has 15-second timeout — no hanging connections

### Data Security
- All sensitive fields (passwordHash, refreshToken) stripped from User JSON responses via Mongoose toJSON transform
- MongoDB Atlas (cloud) with network access controls

---

## 10. Deployment Architecture

### Development Setup
```
Client:  npm run dev  (Vite dev server, port 5173)
Server:  npm run dev  (nodemon, port 5000)
ML:      uvicorn main:app --reload (port 8000)
DB:      MongoDB Atlas (cloud) or local MongoDB
```

### Production (Railway)
- **ML Service:** Deployed as a separate Railway service
  - Python runtime with `nixpacks` builder
  - Custom `Procfile`: `web: uvicorn main:app --host 0.0.0.0 --port $PORT`
  - System dependencies: `libGL` (for OpenCV) via apt in `nixpacks.toml`
  - Python 3.11 pinned for MediaPipe compatibility
  - `requirements.txt` flattened for Railway's pip resolver
- **Node.js Backend:** Railway service with `npm start`
- **Frontend:** Vite build output (`/dist`) served via Node.js or separate static host

### Environment Variables Required
```
# Server
MONGO_URI          — MongoDB connection string
JWT_SECRET         — JWT signing secret
JWT_REFRESH_SECRET — Refresh token secret
CLIENT_URL         — Frontend URL for CORS
SERVER_URL         — Server URL for OAuth callback
GOOGLE_CLIENT_ID   — Google OAuth client ID
GOOGLE_CLIENT_SECRET — Google OAuth client secret
CLOUDINARY_CLOUD_NAME — Cloudinary config (optional)
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
GROQ_API_KEY       — Groq LLM API key (for Aura chat)
OPENAI_API_KEY     — OpenAI fallback (optional)
ML_SERVICE_URL     — Python ML service URL (default: http://localhost:8000)

# ML Service
MODEL_DIR          — Path to model files (default: ./ml/models)
ALLOWED_ORIGINS    — Comma-separated CORS origins
```

---

## 11. Key Algorithms & Logic

### Routine Generation Knowledge Base

The routine engine encodes dermatology knowledge as a data structure. Example entry for oily skin:

```javascript
oily: {
  cleanser:    { name: 'Salicylic acid gel cleanser',
                 ingredients: ['2% salicylic acid', 'niacinamide', 'tea tree'],
                 why: 'BHA dissolves sebum plugs and clears pores without stripping.' },
  toner:       { name: 'BHA toning lotion', ... },
  moisturizer: { name: 'Oil-free gel moisturizer', ... },
  spf:         { name: 'Matte SPF 50 PA++++', ... },
}
```

Concern serums are layered on top based on the top 2 detected concerns. A combination skin user with acne as primary concern and pigmentation as secondary would receive:
- AM: Balancing cleanser → Niacinamide 10% serum → Vitamin C 15% serum → Lightweight gel-cream → Fluid SPF 50
- PM: Oil cleanser → Balancing toner → 2% BHA leave-on → Alpha-arbutin + kojic acid → Moisturizer

### Product Match Score

```javascript
score = 0
if (skinType in product.skinTypes OR 'all' in product.skinTypes):  score += 40
score += min(35, matchedConcerns.length × 18)
if (vegan preference AND product.isVegan):                          score += 5
if (crueltyFree preference AND product.isCrueltyFree):             score += 5
if (fragranceFree preference AND product.isFragranceFree):          score += 5
score += min(10, (product.rating - 3) × 5)
finalScore = min(100, round(score))
```

### Streaming Chat Architecture

```
Client sends message via POST /api/chat/message
Server receives message → saves to DB → builds context window
Server calls Groq API with stream: true
For each chunk:
  - server.write("data: " + JSON.stringify({text: chunk}) + "\n\n")
Client SSE listener:
  - appends chunk to assistant message in React state
  - re-renders in real-time (streaming typing effect)
On stream end:
  - server.write("data: " + JSON.stringify({done: true}) + "\n\n")
  - server saves full assistant message to DB
```

---

## 12. Product Catalog

Complete list of 35 products in the AuraCare database:

### Cleansers (5)
| Product | Brand | Price | Targets |
|---------|-------|-------|---------|
| Foaming Facial Cleanser | CeraVe | ₹899 | Acne, Pores |
| Hydrating Gentle Cleanser | La Roche-Posay | ₹1,299 | Redness |
| Salicylic Acid 2% Face Wash | Minimalist | ₹299 | Acne, Pores |
| Ultra Gentle Hydrating Cleanser | Neutrogena | ₹649 | Redness |
| 1% Salicylic Acid Gel Cleanser | The Derma Co | ₹399 | Acne, Pores |

### Toners (4)
| Product | Brand | Price | Targets |
|---------|-------|-------|---------|
| CLEAR Toner | Paula's Choice | ₹1,699 | Acne, Pores |
| AHA/BHA Clarifying Treatment Toner | COSRX | ₹999 | Acne, Pores |
| Supple Preparation Unscented Toner | Klairs | ₹1,199 | Redness |
| AHA 25% + PHA 5% + BHA 2% Toner | Minimalist | ₹549 | Acne, Pigmentation |

### Serums (8)
| Product | Brand | Price | Targets |
|---------|-------|-------|---------|
| Niacinamide 10% + Zinc 1% | Minimalist | ₹399 | Acne, Pores, Pigmentation |
| Hyaluronic Acid 2% + B5 | The Ordinary | ₹849 | Wrinkles |
| Vitamin C 10% Face Serum | Minimalist | ₹449 | Pigmentation |
| Advanced Snail 96 Mucin Essence | COSRX | ₹1,499 | Wrinkles |
| Alpha Arbutin 2% + HA | Minimalist | ₹349 | Pigmentation |
| Retinol Serum | The Inkey List | ₹999 | Wrinkles, Pigmentation |
| Salicylic + LHA Gentle Exfoliating Serum | Plum | ₹549 | Acne, Pores |
| Barrier Repair Serum | Dot & Key | ₹799 | Redness |
| Red Vine 10% Niacinamide Serum | Pilgrim | ₹449 | Pigmentation, Pores, Acne |

### Moisturizers (6)
| Product | Brand | Price | Targets |
|---------|-------|-------|---------|
| Moisturizing Cream | CeraVe | ₹999 | Redness |
| Peptide Moisturizer SPF 25 | Minimalist | ₹499 | Wrinkles |
| Hydro Boost Water Gel | Neutrogena | ₹1,099 | Wrinkles |
| Sensibio Rich Cream | Bioderma | ₹1,599 | Redness |
| Cica Calming Gel Cream | Dot & Key | ₹649 | Redness, Acne |
| Natural Moisturizing Factors | The Ordinary | ₹699 | Wrinkles |

### SPF (4)
| Product | Brand | Price | Targets |
|---------|-------|-------|---------|
| SPF 50 PA++++ Sunscreen | Minimalist | ₹349 | Pigmentation |
| Anthelios Fluid SPF 50+ | La Roche-Posay | ₹1,799 | Pigmentation |
| Ultra Sheer Dry-Touch SPF 50+ | Neutrogena | ₹549 | Pigmentation |
| Oxyshield Matte SPF 50 PA+++ | Re'equil | ₹599 | Pores, Pigmentation |

### Eye Creams (3), Masks (2), Exfoliants (2), Face Oils (2)
Various products from Minimalist, Olay, The Derma Co, Forest Essentials, Origins, Paula's Choice, Kama Ayurveda at price points from ₹349 to ₹2,499.

---

## 13. Limitations & Disclaimers

1. **Not Medical Advice:** All analyses are AI-generated. The platform explicitly disclaims medical diagnosis and advises consulting a licensed dermatologist for serious or persistent skin concerns.

2. **ML Model Accuracy:** The skin type model outputs 3 classes (dry/normal/oily) and uses heuristics to derive combination and sensitive. Combination and sensitive detection are inference-based, not directly learned, and may be less accurate than the primary 3 classes.

3. **Concern Detection Scope:** The concern model currently detects 5 categories. Dark circles, uneven texture, and dehydration (shown on the landing page marketing) are not yet part of the v2 ML model. The v2 model is an improvement over v1 in input resolution (300×300 vs. standard 224×224) and multi-label capability.

4. **Fitzpatrick Estimation:** The brightness-based heuristic is influenced by ambient lighting and may not accurately reflect the user's actual skin tone, especially with unusual lighting conditions.

5. **Image Quality Dependency:** Results are significantly better with high-resolution, evenly-lit, no-makeup, front-facing selfies. Poor lighting or heavy filters will degrade accuracy.

6. **Fallback Engine:** When the ML service is unavailable, a deterministic rule-based simulation is used. This produces plausible but not personalized outputs.

7. **Product Coverage:** The product database covers the Indian market (INR pricing, local brands). No international shipping integration is available; purchase links are informational only.

8. **Chat Context Window:** Aura only uses the last 10 messages per session as context. Very long conversations may lose early context.

---

## 14. Summary Table of Features

| Feature | Status | Technology |
|---------|--------|-----------|
| AI Skin Type Classification | ✅ Live | EfficientNetB0 (TF/Keras) |
| Multi-Label Concern Detection | ✅ Live | EfficientNetV2B0 (TF/Keras) |
| Fitzpatrick Scale | ✅ Live | Brightness heuristic |
| Skin Health Score | ✅ Live | Computed formula |
| Facial Heatmap Overlay | ✅ Live | SVG circles (React) |
| Image Preprocessing Pipeline | ✅ Live | OpenCV, CLAHE, Bilateral Filter |
| Face Detection | ✅ Live | OpenCV Haar Cascade |
| Rule-Based Fallback Engine | ✅ Live | Pure JavaScript |
| Personalized AM/PM Routine | ✅ Live | Rule-based Knowledge Graph |
| Weekly Treatment Recommendations | ✅ Live | Skin-type knowledge base |
| Ingredient Conflict Warnings | ✅ Live | Hard-coded conflict pairs |
| Product Recommendations | ✅ Live | Match score algorithm |
| Product Filtering (category/price/ethics) | ✅ Live | MongoDB queries |
| Product Search | ✅ Live | Text search |
| AI Chat Assistant (Aura) | ✅ Live | Groq LLaMA 3.3 70B (streaming) |
| Analysis Context in Chat | ✅ Live | System prompt injection |
| Multi-Session Chat History | ✅ Live | MongoDB persistence |
| Dashboard with Stats | ✅ Live | Parallel API aggregation |
| Progress Chart | ✅ Live | Recharts / SVG |
| Routine Check-in & Streaks | ✅ Live | TrackingEntry model |
| Tracking Calendar | ✅ Live | Monthly entry visualization |
| Scan History (Before/After) | ✅ Live | Analysis history grid |
| Email/Password Auth | ✅ Live | JWT + bcrypt |
| Google OAuth | ✅ Live | Passport.js |
| User Preferences | ✅ Live | MongoDB User model |
| Print/Save Report (PDF) | ✅ Live | Browser print API + CSS |
| Cloudinary Image Storage | ✅ Live (opt-in) | multer-storage-cloudinary |
| Rate Limiting | ✅ Live | express-rate-limit |
| Responsive Design | ✅ Live | Tailwind CSS |
| Mobile Navigation | ✅ Live | Glassmorphic overlay menu |
| Scroll Reveal Animations | ✅ Live | IntersectionObserver |
| Marquee / Ticker | ✅ Live | CSS animation |
| Dark Circles Detection | ⏳ Planned | Not in v2 model |
| Uneven Texture Detection | ⏳ Planned | Not in v2 model |
| Dehydration Detection | ⏳ Planned | Not in v2 model |
| International Products | ⏳ Planned | INR-only currently |

---

*AuraCare AI — Version 1.0 — © 2026*
*Built with React 18, Node.js/Express, MongoDB, TensorFlow/Keras, FastAPI, Groq LLaMA 3.3 70B*
*Not a substitute for professional dermatological advice.*
