# SkillSwap

**SkillSwap** is a MERN-based peer-to-peer skill exchange platform for students. Users list skills they can teach and skills they want to learn, discover compatible peers through a server-side matching service, manage structured exchange requests with mutual completion confirmation, and rate each other after completing an exchange.

---

## Features & Functionality

- **Authentication & Security:** Register, login, and logout with `bcrypt` password hashing, JWT Bearer middleware, and `passwordHash` excluded from API responses.
- **Profile & Skill Management:** Update name, short bio, `teachSkills`, and `learnSkills` with blank/duplicate validation.
- **Smart Matching:** Server-side matching normalizes skills (trimmed, whitespace-collapsed, case-insensitive) and classifies peers as **Perfect Match** (two-way reciprocal) or **Partial Match** (`you_teach` / `they_teach`), ranking perfect matches first and excluding self/non-matches.
- **Structured Exchange Requests (Option B):**
  - Validates participant existence, self-request prevention, skill ownership, compatibility, and duplicate pending requests (`409`).
  - Only the recipient can accept or reject pending requests.
  - **Mutual Completion Confirmation:** One participant proposes completion and the other confirms it before status moves to `completed`.
- **Reviews & Ratings:** Unlocked only for `completed` exchanges; server derives the `reviewee` (preventing self-reviews), enforces integer ratings `1–5`, and blocks duplicate reviews per request.

---

## Technologies Used

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcrypt, CORS, dotenv
- **Database:** MongoDB (local or Atlas)
- **Testing:** Jest, Supertest (mocked-model unit tests)

---

## Application Architecture

The repository is organized into a separated `client/` and `server/` structure:

- **`client/`** — React + Tailwind SPA (`pages/` for Landing, Auth, Overview Dashboard, Discover People, My Exchanges, My Skills, and Reviews; `components/` for reusable UI; `context/AuthContext.jsx` and `api/axios.js` for JWT session handling).
- **`server/`** — Express REST API (`models/` for `User`, `Request`, `Review`; `services/matchingService.js` for matching logic; `controllers/` & `routes/` for Auth, Users, Matches, Requests, and Reviews; `middleware/` for JWT auth & centralized error handling).

---

## Setup & Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/poonamy1903-qt/SkillSwap.git
   cd SkillSwap
   ```

2. **Install dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

3. **Configure environment variables:**
   Create `server/.env` from `server/.env.example`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/skillswap
   JWT_SECRET=replace_with_a_long_random_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```
   *(Ensure local MongoDB is running on `127.0.0.1:27017`.)*

4. **(Optional) Seed demo data:**
   ```bash
   npm run seed
   ```
   Seeds 100 demo users (`Demo@123`), sample requests, and reviews.

---

## Instructions to Run the Application

Run backend and frontend in two terminals from the project root:

```bash
# Terminal 1 — Start Express API (http://localhost:5000)
npm run server

# Terminal 2 — Start React client (http://localhost:5173)
npm run client
```

Open `http://localhost:5173` in your browser.

### Run Automated Tests
```bash
npm test
```
Verified output: **4 test suites passed, 25 tests passed, 0 failed** (`authAndMiddleware.test.js`, `matchingService.test.js`, `requestController.test.js`, `reviewController.test.js`).

---

## Screenshots

### Overview Dashboard
![SkillSwap Overview Dashboard](docs/screenshots/dashboard.jpg)

### My Exchanges (Structured Request Lifecycle)
![SkillSwap My Exchanges](docs/screenshots/exchanges.jpg)

### My Skills & Profile
![SkillSwap My Skills and Profile](docs/screenshots/profile.png)

### Reviews & Ratings
![SkillSwap Reviews and Ratings](docs/screenshots/reviews.jpg)

---

## AI Development Experience — How Code0 Was Used

I used the **Code0** VS Code extension as an interactive coding assistant for focused backend architecture, business logic, and automated testing—reviewing every plan before approving edits and independently verifying each output via file inspection and `npm test`.

| # | Task | How Code0 Was Used | Independent Verification & Outcome |
|---|---|---|---|
| 1 | **Mongoose Models** | Inspected existing controllers and generated `User.js`, `Request.js`, and `Review.js` with `select: false` on `passwordHash`, integer rating validation, participant/status indexes, and unique `{ request, reviewer }` index | Inspected all 3 files and verified `server/app.js` loads cleanly (`npm test` initially failed only because tests were not written yet) |
| 2 | **Matching Algorithm** | Built `matchingService.js`, `matchController.js`, and `matchingService.test.js` with normalized skill comparison, `perfect`/`partial` classification, explicit `direction`, and rating aggregation | Ran `npm test` (4/4 passed). Caught and fixed a `null === null` edge case in `getCompatibility` when user objects omit `_id` |
| 3 | **Request State Machine** | Implemented `requestController.js` & `requestRoutes.js` enforcing skill ownership, duplicate pending prevention (`409`), receiver-only accept/reject, and mutual completion via explicit `PATCH` actions | Audited all authorization/transition guards and ran `npm test` (2 suites, 9/9 passed) |
| 4 | **Automated Test Suite** | Added `authAndMiddleware.test.js` and `reviewController.test.js` covering password hashing, duplicate email (`409`), JWT errors (`401`), and review eligibility/rating/duplicate/self-review guards | Re-ran `npm test` independently and confirmed **4 suites, 25/25 tests passed** |
