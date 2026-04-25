<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express" alt="Express" />
  <img src="https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Socket.io-4.x-010101?style=for-the-badge&logo=socket.io" alt="Socket.io" />
  <img src="https://img.shields.io/badge/Python-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/OpenAI-GPT--4-412991?style=for-the-badge&logo=openai&logoColor=white" alt="OpenAI" />
</p>

<h1 align="center">🏠 PropNest</h1>

<p align="center">
  <strong>India's First AI-Powered, Broker-Free Real Estate Platform</strong>
</p>

<p align="center">
  PropNest connects verified builders directly with buyers — eliminating middlemen, enabling real-time private negotiations, and leveraging AI to score locations, review listings, and suggest optimal pricing.
</p>

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Real-Time Deal Room](#-real-time-deal-room)
- [AI Microservice](#-ai-microservice)
- [User Roles](#-user-roles)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with **access + refresh token** rotation
- OTP verification via **Twilio SMS** and **Nodemailer email**
- Role-based access control: **Buyer**, **Builder**, **Admin**
- Multi-step registration with document upload and identity verification

### 🏗️ Builder Portal
- Multi-step onboarding: Personal Info → Document Upload → Company Profile
- Property listing with **photos, videos, 360° panoramas**
- Dashboard with real-time analytics (total listings, active deals, views)
- AI-powered **optimal pricing suggestions**

### 🛒 Buyer Experience
- Advanced property search with filters (city, type, price, BHK)
- Property detail pages with image galleries and **virtual 360° tours**
- Save/bookmark properties for later
- AI-generated **Livability Score** for every property

### 💬 Private Deal Room (Real-Time)
- **Socket.io** powered 1-on-1 negotiation between buyer and builder
- Real-time messaging with offer/counter-offer system
- Visual negotiation timeline with price history
- Deal finalization and withdrawal workflows
- **Admin-blind**: No third party can see deal room conversations

### 🛡️ Admin Dashboard
- Approve/reject builder registrations and property listings
- AI-assisted listing review with automated recommendations
- Platform-wide analytics and reporting
- Flag management system for reported content
- User management across all roles

### 🤖 AI-Powered Features
- **Location Scorer**: Rates neighborhoods based on nearby hospitals, schools, transit, and amenities using Google Places API
- **Listing Reviewer**: GPT-4 powered analysis of property descriptions for quality, completeness, and red flags
- **Pricing Engine**: ML-based price suggestions using comparable listings and market data

---

## 🏗 Architecture

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│                  │     │                  │     │                  │
│   Next.js App    │────▶│  Express API     │────▶│   MongoDB        │
│   (Port 3000)    │     │  (Port 5000)     │     │   (Port 27017)   │
│                  │     │                  │     │                  │
└──────────────────┘     └────────┬─────────┘     └──────────────────┘
        │                        │
        │ Socket.io              │ HTTP
        │ (Real-time)            │
        └────────────────────────┤
                                 │
                          ┌──────▼─────────┐     ┌──────────────────┐
                          │                │     │                  │
                          │  FastAPI AI    │     │   Cloudinary     │
                          │  (Port 8000)   │     │   (Media CDN)    │
                          │                │     │                  │
                          └────────────────┘     └──────────────────┘
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15, React 19, TypeScript, Zustand, Axios |
| **Styling** | Vanilla CSS, Plus Jakarta Sans, Lucide Icons |
| **Backend** | Express.js, Mongoose ODM, Socket.io |
| **Database** | MongoDB |
| **Authentication** | JWT (Access + Refresh Tokens), bcrypt |
| **File Storage** | Cloudinary (Images, Videos, Documents) |
| **SMS/Email** | Twilio (OTP), Nodemailer (Gmail SMTP) |
| **AI Service** | Python FastAPI, OpenAI GPT-4, Google Places API |
| **Real-Time** | Socket.io (WebSockets) |
| **Dev Tools** | Nodemon, ESLint, dotenv |

---

## 📁 Project Structure

```
PropNest/
├── propnest/                    # Frontend (Next.js)
│   ├── app/                     # App Router pages
│   │   ├── admin/               # Admin dashboard, approvals, reports
│   │   ├── builder/             # Builder dashboard, listings, deal room
│   │   ├── buyer/               # Buyer profile, deals, saved properties
│   │   ├── property/            # Property detail + 360° tour
│   │   ├── search/              # Search with filters
│   │   ├── login/               # Authentication
│   │   └── layout.tsx           # Root layout with AuthProvider
│   ├── components/              # Reusable UI components
│   │   ├── admin/               # AdminSidebar
│   │   ├── builder/             # BuilderSidebar
│   │   ├── providers/           # AuthProvider (session restoration)
│   │   └── shared/              # Navbar, Footer, PropertyCard, etc.
│   ├── lib/                     # API clients & utilities
│   │   ├── api.ts               # Axios instance with JWT interceptors
│   │   ├── auth-api.ts          # Auth endpoints
│   │   ├── property-api.ts      # Property CRUD
│   │   ├── deal-api.ts          # Deal lifecycle
│   │   └── upload-api.ts        # File uploads
│   └── store/                   # Zustand state management
│       └── auth-store.ts        # Auth state with real API calls
│
├── propnest-backend/            # Backend (Express.js)
│   ├── src/
│   │   ├── config/              # DB, Cloudinary, Socket.io setup
│   │   ├── controllers/         # Route handlers
│   │   │   ├── auth.controller.js
│   │   │   ├── property.controller.js
│   │   │   ├── deal.controller.js
│   │   │   ├── builder.controller.js
│   │   │   ├── buyer.controller.js
│   │   │   ├── admin.controller.js
│   │   │   ├── notification.controller.js
│   │   │   └── upload.controller.js
│   │   ├── models/              # Mongoose schemas
│   │   │   ├── User.js          # Auth + roles
│   │   │   ├── Property.js      # Listings
│   │   │   ├── Deal.js          # Negotiations
│   │   │   ├── Builder.js       # Builder profiles
│   │   │   ├── Buyer.js         # Buyer preferences
│   │   │   └── Notification.js  # In-app alerts
│   │   ├── middleware/          # Auth, validation, file upload
│   │   ├── routes/              # Express route definitions
│   │   ├── services/            # Email, SMS, notifications
│   │   └── utils/               # JWT helpers, phone formatting
│   └── server.js                # Entry point
│
├── propnest-ai/                 # AI Microservice (Python FastAPI)
│   ├── main.py                  # FastAPI app entry
│   ├── routers/
│   │   ├── location_scorer.py   # Google Places neighborhood scoring
│   │   ├── listing_reviewer.py  # GPT-4 listing quality analysis
│   │   └── pricing_engine.py    # ML price suggestions
│   └── requirements.txt
│
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- **Python** 3.10+
- **MongoDB** (local or Atlas)
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/tejas31007/PropNest.git
cd PropNest
```

### 2. Backend Setup

```bash
cd propnest-backend
npm install

# Create your .env file (see Environment Variables section below)
cp .env.example .env
# Edit .env with your actual keys

# Start the server
npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd propnest
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
echo "NEXT_PUBLIC_SOCKET_URL=http://localhost:5000" >> .env.local

# Start the dev server
npm run dev
# App runs on http://localhost:3000
```

### 4. AI Microservice Setup

```bash
cd propnest-ai
pip install -r requirements.txt

# Start the service
python main.py
# Service runs on http://localhost:8000
```

### 5. Seed Test Users (Optional)

```bash
cd propnest-backend
node seed-user.js
# Creates: buyer@test.com / Test@1234
```

---

## 🔑 Environment Variables

### Backend (`propnest-backend/.env`)

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/propnest

# JWT Secrets (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_ACCESS_SECRET=your_generated_secret
JWT_REFRESH_SECRET=your_generated_secret
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Cloudinary (https://cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Twilio SMS (https://twilio.com/try-twilio)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx

# Gmail SMTP (use App Password: https://myaccount.google.com/apppasswords)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password

# AI Service
AI_SERVICE_URL=http://localhost:8000
OPENAI_API_KEY=sk-your-openai-key
GOOGLE_MAPS_API_KEY=your_maps_key
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register/buyer` | Register new buyer | Public |
| `POST` | `/api/auth/register/builder` | Register new builder | Public |
| `POST` | `/api/auth/login` | Login (returns JWT) | Public |
| `POST` | `/api/auth/verify-otp` | Verify phone/email OTP | Public |
| `POST` | `/api/auth/refresh` | Refresh access token | Cookie |
| `POST` | `/api/auth/logout` | Logout + clear refresh | Protected |
| `GET` | `/api/auth/me` | Get current user profile | Protected |

### Properties
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/properties` | Search properties (with filters) | Public |
| `GET` | `/api/properties/:id` | Get property details | Public |
| `POST` | `/api/properties` | Create new listing | Builder |
| `PUT` | `/api/properties/:id` | Update listing | Builder |
| `DELETE` | `/api/properties/:id` | Delete listing | Builder |

### Deals
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/deals` | Initiate a deal | Buyer |
| `GET` | `/api/deals/:id` | Get deal details + messages | Protected |
| `PUT` | `/api/deals/:id/finalize` | Finalize deal | Builder |
| `PUT` | `/api/deals/:id/reject` | Reject deal | Builder |
| `PUT` | `/api/deals/:id/withdraw` | Withdraw from deal | Buyer |

### Admin
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Platform statistics | Admin |
| `GET` | `/api/admin/properties/pending` | Pending approvals | Admin |
| `PUT` | `/api/admin/properties/:id/approve` | Approve listing | Admin |
| `PUT` | `/api/admin/properties/:id/reject` | Reject listing | Admin |

---

## 💬 Real-Time Deal Room

The Deal Room uses **Socket.io** for real-time, private negotiations:

```
Client                          Server
  │                                │
  ├── join-deal-room (dealId) ────▶│  Joins private room
  │                                │
  ├── send-message ───────────────▶│  Broadcasts to room
  │◀── new-message ────────────────┤
  │                                │
  ├── send-offer ─────────────────▶│  Saves offer + broadcasts
  │◀── new-offer ──────────────────┤
  │                                │
  │◀── deal-finalized ─────────────┤  Builder finalizes
  │◀── deal-rejected ──────────────┤  Deal rejected/withdrawn
  │                                │
```

**Privacy Guarantee**: Deal rooms are strictly between the buyer and builder. Even platform admins cannot access deal room conversations.

---

## 🤖 AI Microservice

| Endpoint | Method | Description |
|---|---|---|
| `/score-location` | `POST` | Scores a location (0-10) based on nearby amenities |
| `/review-listing` | `POST` | GPT-4 reviews listing quality and flags issues |
| `/suggest-price` | `POST` | Suggests optimal price based on market comparables |

### Location Scoring Breakdown
```
Transit Score  → Nearby bus stops, metro, railway stations (1km radius)
Education Score → Schools and colleges (2km radius)
Healthcare Score → Hospitals and clinics (3km radius)
Shopping Score → Supermarkets and stores (1km radius)
Dining Score  → Restaurants and cafes (500m radius)

Final Score = Weighted average → 0 to 10
```

---

## 👥 User Roles

| Role | Capabilities |
|---|---|
| **Buyer** | Search properties, save favorites, initiate deals, negotiate in deal rooms, submit offers |
| **Builder** | List properties, upload media/documents, manage listings, negotiate with buyers, finalize deals |
| **Admin** | Approve/reject listings & builders, view platform analytics, manage flags, configure AI settings |

---

## 📸 Screenshots

<details>
<summary><strong>🏠 Landing Page</strong></summary>
<br />
<em>A premium landing page with hero section, featured properties, and trust signals.</em>
</details>

<details>
<summary><strong>🔍 Property Search</strong></summary>
<br />
<em>Advanced search with city, price, BHK, and property type filters. Results fetched from MongoDB via Express API.</em>
</details>

<details>
<summary><strong>🏗️ Builder Registration (3-Step)</strong></summary>
<br />
<em>Step 1: Personal Info → Step 2: Document Upload (Aadhaar, License) → Step 3: Company Profile</em>
</details>

<details>
<summary><strong>💬 Deal Room (Real-Time)</strong></summary>
<br />
<em>Private 1-on-1 negotiation with live messaging, offer/counter-offer cards, and deal timeline.</em>
</details>

<details>
<summary><strong>🛡️ Admin Dashboard</strong></summary>
<br />
<em>Platform analytics, pending approvals queue, and user management.</em>
</details>

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is for educational and portfolio purposes.

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/tejas31007">Tejas</a>
</p>
