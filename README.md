# SkillSwap

A MERN-based peer-to-peer skill exchange platform built around **Option B — Structured Skill Exchange**. Students can list skills they can teach and want to learn, discover compatible peers via a backend matching service, manage structured exchange requests with **mutual completion confirmation**, and rate/review each other after completing an exchange.

---

## Problem Statement & Solution

**Problem:** Students often want to learn new skills without paying for expensive courses or mentorships, even though they already possess skills worth teaching to others.

**Solution:** SkillSwap pairs complementary learners through a server-side matching engine. Instead of unstructured messages, every swap follows a validated lifecycle (`pending → accepted / rejected → mutual completion confirmation → completed`), unlocking verified post-exchange reviews and ratings.

---

## Core Features

- **Authentication & Protected Access:** Registration, login, logout, `bcrypt` password hashing, JWT Bearer auth middleware, and `passwordHash` omitted from all API responses.
- **Profile & Skill Management:** Edit name, short bio, `teachSkills`, and `learnSkills` with blank/duplicate validation and real rating summaries.
- **Server-Side Matching Algorithm:** Normalizes skills (trim, collapse whitespace, case-insensitive) and classifies candidates as **Perfect** (reciprocal two-way) or **Partial** (one-way with explicit direction labels: `you_teach` / `they_teach`), excluding self and non-matches.
- **Structured Exchange Requests (Option B):**
  - Validates participant existence, self-request prevention, skill ownership, compatibility direction, and duplicate pending requests (`409`).
  - Only the recipient can accept or reject pending requests.
  - **Mutual completion confirmation:** one participant proposes completion (`completionProposedBy`), and the **other** participant confirms it (`completionConfirmedBy`) to mark the exchange `completed`.
  - `PATCH /api/requests/:id` accepts only explicit action values—arbitrary status/field updates are rejected.
- **Reviews & Ratings:** Unlocked only after a request is `completed`. Server derives the `reviewee` (preventing self-review), enforces integer ratings `1–5`, and prevents duplicate reviews via both controller checks and a compound unique MongoDB index.
- **Responsive React + Tailwind UI:** Landing, Register, Login, Dashboard (live counts from MongoDB), My Profile, Find Matches, Requests, and Reviews pages with loading, empty, success, and error states plus double-submit protection.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v3, React Router v6, Axios, Lucide React |
| Backend | Node.js, Express.js, Mongoose |
| Database | MongoDB (local or Atlas) |
| Auth & Security | JWT (`jsonwebtoken`), `bcrypt`, CORS, centralized error middleware |
| Testing | Jest, Supertest (mocked-model unit tests) |

---

## Architecture & Folder Structure

```text
SkillSwap/
├── server/
│   ├── __tests__/
│   │   ├── authAndMiddleware.test.js
│   │   ├── matchingService.test.js
│   │   ├── requestController.test.js
│   │   └── reviewController.test.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── matchController.js
│   │   ├── requestController.js
│   │   ├── reviewController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Request.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── matchRoutes.js
│   │   ├── requestRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── userRoutes.js
│   ├── services/
│   │   └── matchingService.js
│   ├── utils/
│   │   ├── skillUtils.js
│   │   └── validators.js
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── utils/format.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Matching Algorithm

Implemented in `server/services/matchingService.js` using normalized skill comparison (`skill.trim().replace(/\s+/g, " ").toLowerCase()`):

- `aCanTeachB`: intersection of `currentUser.teachSkills` and `candidate.learnSkills`
- `bCanTeachA`: intersection of `candidate.teachSkills` and `currentUser.learnSkills`

| Condition | `type` | `direction` | Included? |
|---|---|---|---|
| Both intersections non-empty | `perfect` | `both` | Yes (ranked first) |
| Only `aCanTeachB` non-empty | `partial` | `you_teach` | Yes |
| Only `bCanTeachA` non-empty | `partial` | `they_teach` | Yes |
| Neither non-empty | — | — | No (excluded) |

The logged-in user is always excluded. Original skill casing (with cleaned whitespace) is preserved for readable UI labels, and blank or non-string entries are ignored.

---

## Database Collections & Indexes

### `User`
- `name` (String, required, trimmed)
- `email` (String, required, unique, lowercase, trimmed)
- `passwordHash` (String, required, `select: false`)
- `bio` (String, default `""`)
- `teachSkills` (`[String]`, default `[]`)
- `learnSkills` (`[String]`, default `[]`)
- `timestamps: true`

### `Request`
- `fromUser` (ObjectId → `User`, required)
- `toUser` (ObjectId → `User`, required)
- `offeredSkill` (String, required, trimmed)
- `wantedSkill` (String, required, trimmed)
- `message` (String, default `""`, maxlength `500`)
- `status` (`"pending" | "accepted" | "rejected" | "completed"`, default `"pending"`)
- `completionProposedBy` (ObjectId → `User`, default `null`)
- `completionConfirmedBy` (ObjectId → `User`, default `null`)
- `timestamps: true`
- Indexes: `{ fromUser: 1, status: 1 }`, `{ toUser: 1, status: 1 }`, `{ status: 1 }`

### `Review`
- `request` (ObjectId → `Request`, required)
- `reviewer` (ObjectId → `User`, required)
- `reviewee` (ObjectId → `User`, required)
- `rating` (Number, required, min `1`, max `5`, integer validator)
- `comment` (String, default `""`, maxlength `1000`)
- `timestamps: true`
- Compound unique index: `{ request: 1, reviewer: 1 }`

---

## REST API Endpoints

| Method | Route | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate and return JWT |
| `GET` | `/api/users/me` | Bearer JWT | Get current profile & review summary |
| `PUT` | `/api/users/me` | Bearer JWT | Update name, bio, teach/learn skills |
| `GET` | `/api/matches` | Bearer JWT | Get ranked compatible matches + ratings |
| `POST` | `/api/requests` | Bearer JWT | Create a validated exchange request |
| `GET` | `/api/requests` | Bearer JWT | List user requests (`?type=incoming\|outgoing`, `?status=...`) |
| `GET` | `/api/requests/:id` | Bearer JWT | Get single request (participants only) |
| `PATCH` | `/api/requests/:id` | Bearer JWT | Explicit actions: `accept`, `reject`, `propose_complete`, `confirm_complete` |
| `POST` | `/api/reviews` | Bearer JWT | Submit review for a completed request |
| `GET` | `/api/users/:userId/reviews` | Bearer JWT | Get received reviews and average rating |

---

## Environment Variables & Setup

Copy the example env files before running locally (never commit real `.env` files):

### `server/.env` (from `server/.env.example`)
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillswap
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### `client/.env` (from `client/.env.example`, optional)
```env
VITE_API_URL=/api
```
*(In development, Vite proxies `/api` requests to `http://localhost:5000`.)*

---

## Installation & Run Commands

```bash
# 1. Install dependencies
npm --prefix server install
npm --prefix client install

# 2. Ensure local MongoDB is running at mongodb://127.0.0.1:27017/skillswap

# 3. Run backend (Terminal 1)
npm run server

# 4. Run frontend (Terminal 2)
npm run client

# 5. Build frontend for production
npm run client:build
```

Open `http://localhost:5173` in your browser.

---

## Automated Tests

Run the Jest test suite:
```bash
npm test
```

### Verified Test Summary (2026-12-23)
```text
PASS __tests__/authAndMiddleware.test.js
PASS __tests__/reviewController.test.js
PASS __tests__/requestController.test.js
PASS __tests__/matchingService.test.js

Test Suites: 4 passed, 4 total
Tests:       25 passed, 25 total
Snapshots:   0 total
Time:        2.957 s
```

Tests cover password hashing & `passwordHash` omission, duplicate email `409`, invalid credentials `401`, missing/invalid/expired JWT handling, normalized bidirectional matching & sorting, request validation & explicit state transitions (including mutual completion), and review eligibility/rating/duplicate/self-review guards.

---

## Screenshots

*Add live browser screenshots after running the local 2-user walkthrough (Landing, My Profile, Find Matches, Requests, Reviews).*

---

## Code0 (VS Code) Development Activity Log

| # | Date | Task / Problem | What I Asked Code0 | What Code0 Suggested / Generated | What I Independently Checked | Final Outcome |
|---|---|---|---|---|---|---|
| 1 | 2026-12-23 | Mongoose schemas & indexes | Inspect `server/` controllers and create `User.js`, `Request.js`, and `Review.js` with validation, refs, timestamps, and indexes without editing controllers/routes | Generated all three CommonJS Mongoose models with `select: false` on `passwordHash`, integer rating validator, `{ fromUser, status }` / `{ toUser, status }` / `{ status }` indexes, and unique `{ request, reviewer }` index; honestly stopped when `npm test` exited because no tests existed yet | Read all three model files and verified `server/app.js` loads cleanly with `node -e` | Accepted; all models matched existing controllers |
| 2 | 2026-12-23 | Bidirectional matching service | Implement `matchingService.js`, `matchController.js` (`GET /api/matches`), and mount route with normalized matching, explicit `direction`, perfect-first sorting, and candidate rating aggregation | Built pure helpers (`getCompatibility`, `findMatches`), rating aggregation in `matchController.js`, and 4 unit tests in `matchingService.test.js` | Read all generated files and ran `npm test` (4/4 passed). **Bug caught:** line 22 returned `null` if both objects lacked `_id` (`null === null`). Fixed guard to check both IDs are truthy before equality check | Accepted with independent edge-case fix |
| 3 | 2026-12-23 | Structured request lifecycle (`Option B`) | Implement `requestController.js` and `requestRoutes.js` with skill ownership, duplicate pending check, receiver-only accept/reject, and mutual completion via explicit `PATCH` actions | Created controller & routes enforcing all 4 explicit actions (`accept`, `reject`, `propose_complete`, `confirm_complete`), participant-only access, safe population, and unit tests in `requestController.test.js` | Audited every authorization/status branch and ran `npm test` (2 suites, 9/9 passed) | Accepted and pushed to `main` (`605c45d`) |
| 4 | 2026-12-23 | Auth, middleware & review unit tests | Add Jest unit tests in `authAndMiddleware.test.js` and `reviewController.test.js` covering hashing, duplicate/invalid auth, JWT errors, and review rules without changing production code | Added mocked-model Jest suites covering all requested valid and invalid cases; left production code untouched | Re-ran `npm test` independently and confirmed exact output: 4 suites, 25/25 passed, 0 failed | Accepted and verified |

---

## Known Limitations & Future Improvements

- **Known limitations:**
  - Automated tests use mocked Mongoose models rather than an in-memory MongoDB server (`mongodb-memory-server`) for fast local execution.
  - Matching checks exact normalized skill strings (no synonym or fuzzy matching).
  - Sending a request requires both users to have at least one listed teaching skill to keep exchanges structured (`offeredSkill` + `wantedSkill`).
  - No real-time messaging or email notifications; participants coordinate outside the app after acceptance.
- **Future improvements:**
  - Add MongoDB integration tests with `mongodb-memory-server`.
  - Add optional session scheduling, calendar links, and real-time exchange chat.
  - Add skill autocomplete, fuzzy/category matching, and user profile pages showing full swap history.
  - Deploy backend and frontend with HTTPS and managed MongoDB Atlas.
