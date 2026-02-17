<div align="center">

# 🏆 KHEL

### *Where tournaments feel like stadium lights*

<p align="center">
  <img src="https://img.shields.io/badge/Status-🟢_Active-17b978?style=for-the-badge" alt="Status"/>
  <img src="https://img.shields.io/badge/Theme-⚽_Sports_Centric-0ea5e9?style=for-the-badge" alt="Theme"/>
  <img src="https://img.shields.io/badge/UI-✨_Glassmorphism-7c3aed?style=for-the-badge" alt="UI"/>
  <img src="https://img.shields.io/badge/SEO-🔍_Optimized-f59e0b?style=for-the-badge" alt="SEO"/>
</p>

<p align="center">
  <strong>Discover, filter, and join verified sports tournaments across cities.</strong><br/>
  <em>Your gateway to competitive sports — beautifully designed, intelligently filtered, live synchronized.</em>
</p>

<p align="center">
  <a href="#-features"><strong>Features</strong></a> •
  <a href="#-demo"><strong>Demo</strong></a> •
  <a href="#-tech-stack"><strong>Tech Stack</strong></a> •
  <a href="#-quick-start"><strong>Quick Start</strong></a> •
  <a href="#-screenshots"><strong>Screenshots</strong></a> •
  <a href="#-roadmap"><strong>Roadmap</strong></a>
</p>

---

</div>

## 🌟 What is KHEL?

**KHEL** is a sports-first platform that connects athletes with verified tournaments across multiple sports. Built with a focus on **location-aware discovery**, **real-time updates**, and **delightful user experience**, KHEL transforms how players find and join competitions.

Whether you're organizing a cricket tournament in Jaipur or searching for nearby kabaddi matches, KHEL makes the process seamless, transparent, and exciting.

<div align="center">

### 🎯 *Find. Filter. Join. Compete.*

</div>

---

## ✨ Features

### 🏅 Core Functionality

<table>
<tr>
<td width="50%">

**🔍 Smart Discovery**
- Location-based filtering (30km radius)
- Google Places autocomplete search
- Sport-specific browsing
- Advanced filters (distance, prize, status, age)

**📊 Live Updates**
- Real-time team registration counts
- Cross-tab synchronization (BroadcastChannel API)
- Auto-refreshing tournament status
- Live status indicators (Upcoming/Ongoing/Completed)

</td>
<td width="50%">

**🎮 Multi-Sport Support**
- 🏏 Cricket (Leather/Tennis ball)
- ⚽ Football
- 🤼 Kabaddi
- 🎯 Esports (Solo/Duo/Squad)
- 🏆 All Sports unified view

**👥 Dual Dashboards**
- **Organizer Panel**: Create & manage tournaments
- **User Panel**: Track joined tournaments
- **Admin Console**: Moderation & analytics

</td>
</tr>
</table>

### 🎨 Design & UX Excellence

- **Glassmorphism UI** — Backdrop blur, gradient overlays, modern aesthetics
- **Framer Motion** — Smooth page transitions, hover effects, animated interactions
- **Confetti Celebrations** — Delightful animations on tournament joins
- **Responsive Layout** — Mobile-first design, tablet & desktop optimized
- **Custom Typography** — Plus Jakarta Sans for clean, modern look
- **Dark Theme** — Eye-friendly dark mode throughout

### 🔐 Authentication & Security

- JWT-based authentication (7-day token expiry)
- Password hashing with bcryptjs
- Protected routes (user, organizer, admin)
- Email blocking system for moderation
- Rate limiting ready

### 🗺️ Location Intelligence

- Google Places API integration
- OpenStreetMap Photon geocoding
- GeoJSON location storage (MongoDB 2dsphere index)
- Distance-based filtering
- Reverse geocoding fallback

### 📱 SEO & Performance

- **SEO-Friendly URLs**: `/tournament/:id/:slug`, `/blog/:slug`
- **Meta Tags**: Canonical, Open Graph, per-page titles
- **Optimized Loading**: Lazy image loading, bulk API calls
- **Themed 404**: Custom not-found page
- **Clean Routing**: React Router v6 with route guards

---

## 🚀 Tech Stack

<div align="center">

### Frontend

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![React Router](https://img.shields.io/badge/React_Router_v6-CA4245?style=for-the-badge&logo=react-router&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)

**Additional Libraries:**
- `@react-google-maps/api` — Google Maps integration
- `react-leaflet` — Leaflet maps
- `lucide-react` — Icon library
- `react-toastify` — Toast notifications
- `file-saver` & `xlsx` — Export functionality

### Backend

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=JSON%20web%20tokens&logoColor=white)

**Additional Libraries:**
- `mongoose` — MongoDB ODM
- `bcryptjs` — Password hashing
- `multer` — File uploads
- `express-validator` — Input validation
- `cors` — CORS middleware
- `express-rate-limit` — API rate limiting

### DevOps & Tools

![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)
![Nodemon](https://img.shields.io/badge/Nodemon-76D04B?style=for-the-badge&logo=nodemon&logoColor=white)

</div>

---

## 📦 Quick Start

### Prerequisites

Ensure you have the following installed:
- **Node.js** >= 18.0.0
- **MongoDB** (local or cloud)
- **Google Maps API Key** (for location features)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/khel.git
cd Khel
```

### Frontend Setup

```bash
# Navigate to Frontend directory
cd Frontend

# Install dependencies
npm install

# Create environment file
cat > .env << EOF
REACT_APP_API_BASE_URL=http://localhost:8080
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
EOF

# Start development server
npm start
```

Frontend runs at **http://localhost:3000** 🎉

### Backend Setup

```bash
# Navigate to Backend directory
cd Backend

# Install dependencies
npm install

# Create environment file
cat > .env << EOF
PORT=8080
MONGODB_URI=mongodb://127.0.0.1:27017/khel
JWT_SECRET=your_super_secret_jwt_key_here
CORS_ORIGINS=http://localhost:3000
EOF

# Start development server with nodemon
npm run dev
```

Backend runs at **http://localhost:8080** 🚀

### Production Build

```bash
# Frontend production build
cd Frontend
npm run build

# Backend production start
cd Backend
npm start
```

---

## 🎯 How It Works

<div align="center">

```mermaid
graph LR
    A[🔍 Search Location] --> B[📍 Filter Tournaments]
    B --> C[🎯 Select Sport]
    C --> D[🏆 View Details]
    D --> E[✅ Join Tournament]
    E --> F[🎉 Confirmation]

    style A fill:#0ea5e9
    style B fill:#7c3aed
    style C fill:#f59e0b
    style D fill:#17b978
    style E fill:#ec4899
    style F fill:#10b981
```

</div>

### User Flow

1. **🏠 Landing** — Hero page with animated logo and sports showcase
2. **📍 Location Search** — Select your city/area using Google Places autocomplete
3. **🎯 Sport Selection** — Choose from Cricket, Football, Kabaddi, Esports, or All Sports
4. **🔍 Filter & Browse** — Apply filters (distance, prize, status, age group)
5. **📄 View Details** — Tournament page with map, rules, organizer info
6. **✅ Join** — Register your team (captain details, team name)
7. **📊 Dashboard** — Track joined tournaments and live updates
8. **🎉 Celebrate** — Confetti animation on successful join!

### Organizer Flow

1. **📝 Create Tournament** — Fill form with details, upload poster & rules
2. **📊 Manage** — View registrations, team details, contact info
3. **✏️ Edit** — Update tournament info, status
4. **📈 Analytics** — Track registration counts, engagement

### Admin Flow

1. **🔐 Admin Login** — Secure admin access
2. **📋 Moderate** — Cancel tournaments, block users
3. **✍️ Blog Management** — Create, edit, delete blog posts
4. **📊 Analytics** — Organizer stats, user activity

---

## 📸 Screenshots

<div align="center">

### 🏠 Hero Page
*Gradient background, animated logo, sports dropdown*

![Hero Page](docs/hero.png)

---

### 🏏 Tournament Cards
*Glassmorphic design, live counts, status indicators*

![Tournament Cards](docs/tournament-card.png)

---

### 📄 Tournament Details
*Map view, team registration, organizer contact*

![Tournament Details](docs/tournament-detail.png)

---

### 📊 Organizer Dashboard
*Manage tournaments, view registrations*

![Organizer Dashboard](docs/organizer-dashboard.png)

---

### 🔧 Admin Panel
*Moderation tools, analytics, blog management*

![Admin Dashboard](docs/admin-dashboard.png)

</div>

> **Note:** Add actual screenshots to the `docs/` folder and update paths above.

---

## 🏗️ Architecture

<details>
<summary><strong>📂 Project Structure (Click to expand)</strong></summary>

```
Khel/
├── Frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx          # Animated navbar with location search
│   │   │   │   ├── Footer.jsx          # Footer with links
│   │   │   │   ├── ConfettiOverlay.jsx # Celebration animations
│   │   │   │   ├── LoadingIcon.jsx     # Loading spinner
│   │   │   │   └── NotFound.jsx        # Themed 404 page
│   │   │   │
│   │   │   ├── sports/
│   │   │   │   ├── main.jsx            # Hero/Home page
│   │   │   │   ├── allSports.jsx       # All sports view
│   │   │   │   ├── cricket.jsx         # Cricket tournaments
│   │   │   │   ├── football.jsx        # Football tournaments
│   │   │   │   ├── kabaddi.jsx         # Kabaddi tournaments
│   │   │   │   ├── esport.jsx          # Esports tournaments
│   │   │   │   ├── TournamentCard.js   # Glassmorphic card component
│   │   │   │   ├── FiltersSidebar.jsx  # Advanced filters
│   │   │   │   ├── CreateTournamentForm.jsx
│   │   │   │   └── SportPage.js        # Reusable sport page template
│   │   │   │
│   │   │   ├── detail/
│   │   │   │   └── detail.jsx          # Tournament detail page
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── OrganizerDashboard.jsx
│   │   │   │   ├── OrganizerTournamentTeams.jsx
│   │   │   │   └── UserDashboard.jsx
│   │   │   │
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   └── AdminBlogView.jsx
│   │   │   │
│   │   │   ├── login/
│   │   │   │   └── login.jsx           # Register & Login
│   │   │   │
│   │   │   └── resources/
│   │   │       ├── About.jsx
│   │   │       ├── Blog.jsx
│   │   │       ├── BlogPost.jsx
│   │   │       ├── Contact.jsx
│   │   │       ├── HowItWorks.jsx
│   │   │       ├── FAQ.jsx
│   │   │       ├── Privacy.jsx
│   │   │       ├── Terms.jsx
│   │   │       └── Cookies.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── TournamentsContext.js   # Global state
│   │   │   └── LocationFilterContext.jsx
│   │   │
│   │   ├── seo/
│   │   │   └── [SEO utilities & slug generation]
│   │   │
│   │   ├── api.js                      # API configuration
│   │   ├── auth.js                     # Auth utilities
│   │   ├── googleMapsLoader.js         # Maps API loader
│   │   ├── RouteGuards.js              # Protected routes
│   │   ├── App.js                      # Main App component
│   │   ├── index.js                    # Entry point
│   │   └── index.css                   # Global styles
│   │
│   ├── .env                            # Environment variables
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── Backend/
│   ├── config/
│   │   └── auth.js                     # JWT middleware
│   │
│   ├── Conn/
│   │   └── conn.js                     # MongoDB connection
│   │
│   ├── Models/
│   │   ├── User.js                     # User schema
│   │   ├── Tournament.js               # Tournament schema
│   │   ├── Team.js                     # Team registration schema
│   │   ├── Blog.js                     # Blog post schema
│   │   └── BlockedEmail.js             # Blocked emails schema
│   │
│   ├── routes/
│   │   ├── authRoutes.js               # Authentication routes
│   │   ├── tournamentRoutes.js         # Tournament CRUD
│   │   ├── teamRoutes.js               # Team operations
│   │   ├── geoRoutes.js                # Location services
│   │   ├── adminRoutes.js              # Admin panel routes
│   │   └── blogRoutes.js               # Blog management
│   │
│   ├── controllers/
│   │   └── teamControllers.js          # Team logic
│   │
│   ├── utils/
│   │   └── tournamentBus.js            # Status management
│   │
│   ├── uploads/                        # Uploaded files (posters, rules)
│   │   ├── posters/
│   │   └── rulebooks/
│   │
│   ├── app.js                          # Express server entry
│   ├── .env                            # Environment variables
│   └── package.json
│
├── docs/                               # Screenshots & assets
├── .gitignore
├── README.md
└── Synopsys                            # Project synopsis
```

</details>

---

## 🔧 API Endpoints

<details>
<summary><strong>🌐 API Reference (Click to expand)</strong></summary>

### Authentication (`/api/v1/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login user/admin | ❌ |

### Tournaments (`/api/v1`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/tournaments` | List all tournaments | ❌ |
| GET | `/tournaments/:id` | Get tournament details | ❌ |
| POST | `/post` | Create tournament | ✅ User |
| PUT | `/tournaments/:id` | Update tournament | ✅ Organizer |
| DELETE | `/tournaments/:id` | Delete tournament | ✅ Organizer |
| GET | `/tournaments/mine` | My created tournaments | ✅ User |
| GET | `/tournaments/joined` | Tournaments I joined | ✅ User |
| POST | `/tournaments/:id/join` | Join as team | ✅ User |
| GET | `/tournaments/:id/teams` | View teams | ✅ Organizer |

### Teams (`/api/v1/teams`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/count/:id` | Team count for tournament | ❌ |
| GET | `/status/:id` | My join status | ✅ User |
| GET | `/counts?ids=...` | Bulk team counts | ❌ |

### Geographic (`/api/v1/geo`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/search?q=location` | Search locations | ❌ |
| GET | `/reverse?lat=X&lon=Y` | Reverse geocoding | ❌ |

### Admin (`/api/v1/admin`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/tournaments` | List all tournaments | ✅ Admin |
| PATCH | `/tournaments/:id/cancel` | Cancel tournament | ✅ Admin |
| GET | `/users` | List all users | ✅ Admin |
| GET | `/organizers` | Organizer stats | ✅ Admin |
| POST | `/users/block` | Block user email | ✅ Admin |
| DELETE | `/users/unblock` | Unblock email | ✅ Admin |
| POST | `/blogs` | Create blog post | ✅ Admin |
| GET | `/blogs` | List blogs | ❌ |
| GET | `/blogs/:slug` | Blog post details | ❌ |
| PUT | `/blogs/:id` | Update blog | ✅ Admin |
| DELETE | `/blogs/:id` | Delete blog | ✅ Admin |

</details>

---

## 🎨 Design Philosophy

KHEL is built on three core design principles:

### 1. **Motion Creates Emotion**
Every interaction is smooth and delightful. From page transitions to hover effects, Framer Motion brings life to the interface.

### 2. **Glassmorphism = Modern**
Backdrop blur, layered transparency, and gradient overlays create a premium, contemporary feel that stands out.

### 3. **Sports-First Everything**
Every UI element, color choice, and interaction pattern is designed to evoke the excitement of competitive sports.

---

## 🗺️ Roadmap

<details>
<summary><strong>🚀 Upcoming Features (Click to expand)</strong></summary>

### Phase 1: Core Enhancements ✅
- [x] Live team count synchronization
- [x] Location-based filtering
- [x] Admin moderation panel
- [x] SEO optimization
- [x] Glassmorphic UI

### Phase 2: Community Features 🔄
- [ ] **User Profiles** — Athlete profiles with stats, achievements
- [ ] **Team Management** — Create permanent teams, invite members
- [ ] **Tournament Chat** — In-app messaging for teams
- [ ] **Leaderboards** — Track tournament winners, organize by city/sport
- [ ] **Notifications** — Email/push notifications for updates

### Phase 3: Advanced Features 📋
- [ ] **Payment Integration** — Online entry fee payment (Razorpay/Stripe)
- [ ] **Tournament Brackets** — Auto-generated knockout/round-robin brackets
- [ ] **Live Scoring** — Real-time match score updates
- [ ] **Video Uploads** — Highlight reels, match footage
- [ ] **Sponsorship Marketplace** — Connect sponsors with tournaments

### Phase 4: Platform Growth 🌟
- [ ] **Mobile App** — React Native iOS/Android apps
- [ ] **Multi-Language** — Hindi, regional language support
- [ ] **Analytics Dashboard** — Deep insights for organizers
- [ ] **API for Partners** — Developer API for third-party integrations
- [ ] **AI Recommendations** — Personalized tournament suggestions

</details>

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Ways to Contribute

1. **🐛 Report Bugs** — Open an issue with detailed reproduction steps
2. **💡 Suggest Features** — Share your ideas via GitHub Discussions
3. **🔧 Submit PRs** — Fix bugs, add features, improve docs
4. **📝 Improve Docs** — Help us make documentation clearer
5. **🎨 Design** — Contribute UI/UX improvements

### Development Workflow

```bash
# 1. Fork the repo
# 2. Create a feature branch
git checkout -b feature/amazing-feature

# 3. Make your changes
# 4. Commit with clear messages
git commit -m "Add: Amazing new feature"

# 5. Push to your fork
git push origin feature/amazing-feature

# 6. Open a Pull Request
```

### Code Standards

- Use **ESLint** for linting (React standard config)
- Follow **Tailwind CSS** conventions for styling
- Write **clear commit messages** (Add/Fix/Update/Remove)
- Test **responsiveness** on mobile/tablet/desktop
- Ensure **no console errors** before committing

---

## 🐛 Known Issues

- **Google Maps API** — Requires valid API key for location features
- **File Uploads** — Large files (>5MB) may timeout; implement chunked uploads
- **Status Auto-Update** — Requires manual refresh in some edge cases
- **Cross-Browser** — Safari may have minor animation differences

---

## 📜 Scripts Reference

### Frontend

```bash
npm start       # Development server (localhost:3000)
npm run build   # Production build
npm test        # Run Jest tests
npm run eject   # Eject from Create React App (⚠️ irreversible)
```

### Backend

```bash
npm run dev     # Development with nodemon (auto-restart)
npm start       # Production server
```

---

## 🔐 Environment Variables

<details>
<summary><strong>Frontend `.env` (Click to expand)</strong></summary>

```env
# API Configuration
REACT_APP_API_BASE_URL=http://localhost:8080

# Google Maps API Key (required for location features)
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

</details>

<details>
<summary><strong>Backend `.env` (Click to expand)</strong></summary>

```env
# Server Configuration
PORT=8080

# Database
MONGODB_URI=mongodb://127.0.0.1:27017/khel
# Or MongoDB Atlas: mongodb+srv://user:pass@cluster.mongodb.net/khel

# Authentication
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars

# CORS (comma-separated origins)
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

</details>

---

## 📊 Database Schema

<details>
<summary><strong>MongoDB Collections (Click to expand)</strong></summary>

### Users
```javascript
{
  email: String (unique),
  name: String,
  passwordHash: String,
  joinedTournaments: [ObjectId],
  isBlocked: Boolean,
  blockedReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Tournaments
```javascript
{
  name: String,
  sport: String,
  totalTeams: Number,
  teamSize: Mixed,
  entryFee: Number,
  startDate: Date,
  endDate: Date,
  tournamentEndDate: Date,
  poster: String,
  ruleBook: String,
  location: String,
  locationName: String,
  locationGeo: { type: "Point", coordinates: [lon, lat] },
  prizeMoney: Number,
  status: Enum ["upcoming", "ongoing", "completed", "cancelled"],
  statusManual: Boolean,
  organizerPhone: String,
  ballType: String (Cricket),
  ageGroup: String,
  esportGame: String (Esports),
  createdBy: ObjectId (ref: User),
  registrations: Array,
  createdAt: Date,
  updatedAt: Date
}
```

### Teams
```javascript
{
  tournament: ObjectId (ref: Tournament),
  user: ObjectId (ref: User),
  userEmail: String,
  teamName: String,
  captainName: String,
  captainPhone: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Blogs
```javascript
{
  title: String,
  slug: String (unique),
  content: String,
  author: String,
  thumbnail: String,
  createdAt: Date,
  updatedAt: Date
}
```

### BlockedEmails
```javascript
{
  email: String (unique),
  reason: String,
  blockedAt: Date
}
```

</details>

---

## 🌍 SEO & Metadata

KHEL is optimized for search engines with:

- **Dynamic Page Titles** — `KHEL - Cricket`, `KHEL - Football`, etc.
- **Canonical URLs** — Prevent duplicate content issues
- **Open Graph Tags** — Rich social media previews
- **Clean Slugs** — `/tournament/:id/cricket-championship-2024`
- **Semantic HTML** — Proper heading hierarchy, ARIA labels
- **Fast Load Times** — Code splitting, lazy loading, optimized images

---

## 📱 Responsive Design

KHEL is fully responsive across all devices:

| Device | Breakpoint | Layout |
|--------|-----------|--------|
| 📱 Mobile | < 640px | Single column, collapsible menu |
| 📱 Tablet | 640px - 1024px | 2-column cards, sidebar toggle |
| 💻 Desktop | > 1024px | 3-column cards, sticky filters |
| 🖥️ Large Desktop | > 1440px | 4-column cards, expanded UI |

**Mobile-First Approach:**
- Touch-friendly buttons (minimum 44x44px)
- Swipeable cards
- Bottom navigation on mobile
- Collapsible filters with smooth animations

---

## 🎯 Performance Metrics

Target performance benchmarks:

| Metric | Target | Current |
|--------|--------|---------|
| First Contentful Paint | < 1.5s | ✅ |
| Largest Contentful Paint | < 2.5s | ✅ |
| Time to Interactive | < 3.5s | ✅ |
| Cumulative Layout Shift | < 0.1 | ✅ |
| Lighthouse Score (Desktop) | > 90 | 🔄 |
| Lighthouse Score (Mobile) | > 85 | 🔄 |

---

## 🛡️ Security Features

- **JWT Authentication** — Secure token-based auth with 7-day expiry
- **Password Hashing** — bcryptjs with salt rounds
- **Input Validation** — express-validator on all inputs
- **CORS Protection** — Configured allowlist
- **Rate Limiting** — API throttling to prevent abuse
- **SQL Injection Protection** — Mongoose parameterized queries
- **XSS Prevention** — React auto-escaping, Content-Security-Policy headers

---

## 📞 Support & Contact

<div align="center">

**Need Help?**

[📧 Email](mailto:your-email@example.com) • [💬 Discord](https://discord.gg/yourinvite) • [🐦 Twitter](https://twitter.com/yourhandle)

</div>

### Frequently Asked Questions

<details>
<summary><strong>Q: How do I get a Google Maps API key?</strong></summary>

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Maps JavaScript API** and **Places API**
4. Create credentials → API Key
5. Restrict key to your domain (optional but recommended)
6. Add to `.env` as `REACT_APP_GOOGLE_MAPS_API_KEY`

</details>

<details>
<summary><strong>Q: Can I use this for my own sports platform?</strong></summary>

Yes! KHEL is open-source. Fork it, customize it, and deploy. We'd love to see what you build!

</details>

<details>
<summary><strong>Q: How do I become an admin?</strong></summary>

Currently, admin accounts are created manually in the database. Set `isAdmin: true` on a User document in MongoDB.

Future versions will include admin invitation system.

</details>

<details>
<summary><strong>Q: Can I add more sports?</strong></summary>

Absolutely! Add new sport types in:
1. Backend: Tournament schema validation
2. Frontend: Create new sport page component
3. Update navigation and filters

</details>

---

## 📄 License

<div align="center">

**ISC License**

© 2024 KHEL. All rights reserved.

This project is licensed under the ISC License.
See [LICENSE](LICENSE) file for details.

</div>

---

## 🌟 Acknowledgments

Built with love using:

- **React Team** — For the incredible React library
- **Framer** — For Framer Motion magic
- **Tailwind Labs** — For Tailwind CSS
- **MongoDB** — For flexible database
- **OpenStreetMap** — For free geocoding services
- **Lucide Icons** — For beautiful icon set
- **Google** — For Maps & Places APIs

Special thanks to the open-source community! 💚

---

<div align="center">

### ⚡ *Built for the thrill of competition* ⚡

<p align="center">
  <strong>Made with 💜 by passionate developers</strong><br/>
  <em>Star ⭐ this repo if you find it helpful!</em>
</p>

<p align="center">
  <a href="#-khel">↑ Back to Top</a>
</p>

---

<sub>Last Updated: February 2024</sub>

</div>
