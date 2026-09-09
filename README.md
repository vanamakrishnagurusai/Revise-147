# 🧠 Revise147 - Spaced Repetition & Study Management System

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg?style=for-the-badge)](https://opensource.org/licenses/ISC)

**Revise147** is an intelligent, full-stack study management platform built to optimize long-term memory retention using the **1-4-7 Spaced Repetition Method**. It combines interactive active recall drills, task management, target goal tracking, analytics, and intelligent review scheduling into a unified web application.

---

## 📋 Table of Contents

- [Features](#-features)
- [How 1-4-7 Spaced Repetition Works](#-how-1-4-7-spaced-repetition-works)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
  - [Running the Application](#running-the-application)
- [API Reference](#-api-reference)
- [Key Components](#-key-components)
- [License](#-license)

---

## ✨ Features

### 📅 **1-4-7 Spaced Repetition Engine**
- **Automated Milestone Scheduling:** Automatically calculates review schedules (Day 1, Day 4, Day 7, or custom intervals) based on when topics were learned.
- **Reschedule & Overdue Management:** Flexibly adjust revision dates with reason tracking and manage overdue study items.

### ⚡ **Active Recall Drill Sessions**
- **Interactive Flashcard Review:** Conduct timed recall sessions on study topics.
- **Confidence Ratings:** Self-evaluate retention difficulty (Easy / Medium / Hard) to track mastery over time.
- **Direct Resource Links:** Access study materials and reference links directly inside drill modals.

### 📊 **Analytics & Retention Dashboard**
- **Retention Heatmaps & Activity Charts:** Visualize consistency and daily revision completions.
- **Subject Mastery Distribution:** Breakdown of performance across different topics and subjects.
- **Retention Stability Index:** Scientific metric estimating memory durability.

### 📋 **Kanban Task Execution Board**
- **Integrated Study Tasks:** Manage prep work, homework assignments, and reading lists.
- **Task Prioritization:** Sort by priority (High / Medium / Low) with estimated effort in minutes.
- **Drag & Toggle Workflows:** Seamlessly mark tasks complete or move across workflow states.

### 🎯 **Goals & Gamified Achievements**
- **Periodic Goal Setting:** Create daily, weekly, or monthly targets for revisions and completed tasks.
- **Achievement Badges:** Unlock badges such as *First Step*, *Revision Pioneer*, *Habit Builder*, *Curriculum Master*, and *Productivity Champion*.

### 🔔 **Smart Notification System**
- **In-App Notification Center:** Receive timely alerts for due and overdue revisions.
- **Customizable Preferences:** Set preferred daily reminder times, timezone, overdue frequency, and weekly summaries.

### 💾 **Hybrid Data Storage & Cloud Sync**
- **Dual Mode:** Works 100% offline via `LocalStorage` with zero setup, or seamlessly syncs with a MongoDB backend when authenticated.
- **Migration Utility:** Migrate offline local study data to cloud accounts in one click.

---

## 🔬 How 1-4-7 Spaced Repetition Works

The **Hermann Ebbinghaus Forgetting Curve** shows that memory decays exponentially after learning new information unless reviewed at increasing intervals.

```
Learning Day 0 ──► Day 1 Review ──► Day 4 Review ──► Day 7 Review ──► Long-term Memory 🧠
```

1. **Day 0:** Learn a new topic and record it in Revise147.
2. **Day 1 (24 Hours Later):** First review session solidifies initial understanding.
3. **Day 4:** Second review prevents major memory decay.
4. **Day 7:** Third review converts knowledge into long-term retention.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework:** React 19 + Vite
- **Styling:** Tailwind CSS + Custom CSS Variables Design Tokens
- **Icons & Fonts:** Material Symbols Outlined, Geist Sans, JetBrains Mono

### **Backend**
- **Runtime & Server:** Node.js (ES Modules) + Express 5
- **Database:** MongoDB via Mongoose 9 ODM
- **Authentication:** JSON Web Tokens (JWT) + Bcrypt.js password hashing
- **Security & Utilities:** Express Rate Limit, CORS, Dotenv

---

## 📂 Project Architecture

```
revise147/
├── index.html                # Application HTML entry point & Tailwind configuration
├── package.json              # Client and server dependencies & scripts
├── vite.config.js            # Vite build configuration
├── style.css                 # Global design system & theme variables
├── server/                   # Backend Express Server
│   ├── index.js              # Server entry point, middleware & API routes
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── models/               # Mongoose Schemas (User, Topic, Revision, Task, Goal, etc.)
│   └── services/             # Business logic (revisions, notifications, analytics)
├── src/                      # Frontend React Application
│   ├── main.jsx              # React application entry point
│   ├── App.jsx               # Main state container & view routing
│   ├── components/           # UI Views & Components
│   │   ├── ActiveDrillModal.jsx   # Interactive flashcard/drill session modal
│   │   ├── AnalyticsDashboard.jsx # Visual analytics & retention statistics
│   │   ├── AuthPanel.jsx          # Login & registration forms
│   │   ├── CalendarView.jsx       # Visual calendar of revisions & tasks
│   │   ├── DashboardView.jsx      # Overview dashboard & summary widgets
│   │   ├── GoalsView.jsx          # Goals and achievements module
│   │   ├── Header.jsx             # Top bar navigation & search
│   │   ├── LandingPage.jsx        # Public welcome screen & feature highlights
│   │   ├── NotificationCenter.jsx # Dropdown notifications drawer
│   │   ├── NotificationSettings.jsx # User notification preferences
│   │   ├── RevisionsView.jsx      # Revision queue (Today, Overdue, Upcoming)
│   │   ├── Sidebar.jsx            # Main app navigation bar
│   │   ├── TaskBoard.jsx          # Kanban task board
│   │   ├── TopicDetailModal.jsx   # Individual topic history view
│   │   ├── TopicForm.jsx          # Topic creation & edit modal
│   │   └── TopicsView.jsx         # Full library of study topics
│   ├── services/             # Client API handlers & LocalStorage manager
│   └── utils/                # Schedule calculation utilities
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)
- **MongoDB** (Local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/revise147.git
   cd revise147
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Environment Configuration

Create a `.env` file in the root directory (you can copy `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` with your backend server details:

```env
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/revise147?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
```

### Running the Application

1. **Start the Express backend server:**
   ```bash
   npm run server
   ```
   *The server will start on `http://localhost:4000`.*

2. **In a separate terminal, start the Vite frontend development server:**
   ```bash
   npm run dev
   ```
   *The app will be accessible at `http://localhost:5173`.*

3. **Build for production:**
   ```bash
   npm run build
   ```

---

## 🔌 API Reference

### Auth Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create a new user account |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |

### Topic Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/topics` | Retrieve all user topics |
| `POST` | `/api/topics` | Create a new topic (auto-generates revisions) |
| `PUT` | `/api/topics/:id` | Update topic and reschedule revisions |
| `DELETE` | `/api/topics/:id` | Delete topic and associated revisions |

### Revision Routes
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/revisions` | Get all revisions |
| `GET` | `/api/revisions/today` | Get revisions scheduled for today |
| `GET` | `/api/revisions/overdue` | Get overdue revisions |
| `PATCH` | `/api/revisions/:id/complete` | Mark a revision as completed/pending |
| `PATCH` | `/api/revisions/:id/reschedule` | Reschedule a revision date |

### Tasks & Goals
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/tasks` | Fetch or create study tasks |
| `GET` / `POST` | `/api/goals` | Fetch or create study goals |
| `GET` | `/api/achievements` | Retrieve user achievement badges & progress |

---

## 💡 Key Components Overview

- **`DashboardView.jsx`**: Summary widget showing today's review counts, streak statistics, quick drill launcher, and daily progress bar.
- **`RevisionsView.jsx`**: Tabbed interface for filtering revisions by *Today*, *Upcoming*, and *Overdue*.
- **`ActiveDrillModal.jsx`**: Focused review environment featuring a drill timer, confidence score selection, and topic notes.
- **`CalendarView.jsx`**: Full monthly/weekly grid mapping out future revision milestones.
- **`TaskBoard.jsx`**: Agile-style task board organizing study assignments and action items.

---



