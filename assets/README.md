# 🍼 My Journey: Interactive Breastfeeding & Postpartum Web App

**My Journey** is a production-ready, highly polished progressive web application designed for **Lotus Lactation Services** and consultant Dee Miller. Built to provide seamless support for new parents, the application combines real-time logging, educational resources, direct booking pathways, and a freemium tier managed securely via Firebase.

---

## 🚀 Live Demo & Deployment
* **Live Application:** [View on Vercel](https://arborweblab-dev.vercel.app) *(Update with your exact deployment link)*
* **Client Brand Hub:** [Lotus Lactation Services](https://lactationlotus.com)

---

## 🛠️ Tech Stack & Architecture

* **Frontend Framework:** React (with Hooks, Context, and Memoized components for optimal rendering performance)
* **Styling & UI:** Tailwind CSS, Lucide React Icons, and custom typography (`Playfair Display` & `Montserrat`)
* **Backend & Database:** Firebase (Authentication & Cloud Firestore for real-time data synchronization)
* **Integration Points:** WordPress REST API integration for dynamic blog loading and external consultation/booking links (IntakeQ, The Lactation Network).
* **Deployment Pipeline:** Automated continuous deployment via Vercel and GitHub.

---

## ✨ Key Features

### 1. Advanced Tracking & Management
* **Dual-Side Feeding & Sleep Timers:** Real-time tracking loops with side-preference memory.
* **Split Pump Session Logs:** Detailed left/right ounce logging with automated daily totals (exclusive to premium tiers).
* **Growth & Stash Trackers:** Interactive baby weight tracking and freezer bag inventory management.
* **Diaper Tracking:** Quick-tap logging for wet and dirty diapers with chronological history views.

### 2. Freemium Access Control & Monetization
* **Tiered User Access:** Instant access code redemption (`LOTUS-VIP`) alongside secure Firebase authentication sync.
* **Gated Content:** Dynamic locking for extended tracking history, downloadable PDF guides (e.g., Newborn Supply & Output Tracker), and premium blog resources.

### 3. Integrated Client Portal & Resources
* **Educational Library:** Live-fetched WordPress blog posts with bookmarking functionality and category filters (Free vs. Premium).
* **Direct Booking & Consultation Flows:** Quick links to schedule in-home or virtual postpartum consultations, newborn classes, and insurance verification through The Lactation Network.
* **Customizable UI Themes:** Multiple background gradients and aesthetic themes tailored to user preference.

---

## 📁 Project Structure

```text
src/
├── components/          # Modular UI components (NavBar, Modals, Carousels)
├── hooks/               # Custom Firebase hooks (useAuth, useTrackerData, useJournalData)
├── config/              # Firebase configuration & App Content Manager (APP_CONTENT)
└── App.jsx              # Main router, theme switcher, and state orchestration
