# AI-Driven-HR-Management-System
Enterprise HR ecosystem designed to optimize recruitment velocity and workforce operations. Features Gemini-driven automated talent pipeline filtering and blockchain-based asset verification.

> Team: 
K. Nandhan Kumar | V. Karthik Reddy | Vishwas  

# What This System Does

An intelligent HR automation platform covering **~75% of the proposed system**:

| Module | Status | Description |
|--------|--------|-------------|
| ✅ JWT Authentication | **Complete** | Register, login, role-based access |
| ✅ AI Resume Shortlisting | **Complete** | Gemini AI scores and ranks candidates |
| ✅ Candidate Management | **Complete** | Full CRUD, status tracking |
| ✅ Interview Email Invites | **Complete** | Nodemailer auto-dispatch |
| ✅ HR Chatbot | **Complete** | Gemini-powered Q&A |
| ✅ Task Management | **Complete** | Create, assign, approve, track |
| ✅ Blockchain Verification | **Complete** | SHA-256 offer letter auth |
| ✅ Real-time Updates | **Complete** | Socket.IO live sync |
| ✅ Dashboard with Stats | **Complete** | Live counts and analytics |
| ⚠️ IMAP Email Auto-fetch | Partial | Setup requires Gmail App Password |

---

## 🛠️ Tech Stack

- **Frontend:** React.js + Tailwind CSS + React Router
- **Backend:** Node.js + Express.js + Socket.IO
- **Database:** MongoDB + Mongoose
- **AI:** Google Gemini API (resume analysis + chatbot)
- **Security:** JWT + bcrypt + SHA-256 blockchain hashing
- **Email:** Nodemailer (interview invites)
- **Resume Parsing:** pdf-parse + mammoth

---

## ⚡ Quick Start

### 1. Prerequisites
- Node.js 18+ installed
- MongoDB running locally OR MongoDB Atlas account
- Google Gemini API key (free at https://aistudio.google.com)

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your keys (see below)
npm install
npm run dev
```

### 3. Frontend Setup (new terminal)

```bash
cd frontend
npm install
npm start
```

Open **http://localhost:3000** → Register your account → Start using!

---

## 🔑 Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hr_system
JWT_SECRET=change_this_to_any_long_random_string

# REQUIRED for AI features:
GEMINI_API_KEY=your_key_from_aistudio.google.com
GEMINI_MODEL=gemini-1.5-flash

# OPTIONAL - for email features:
EMAIL_USER=yourhrteam@gmail.com
EMAIL_PASS=your_gmail_app_password   # Gmail > Security > App Passwords
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
```

**Getting Gemini API Key (free):**
1. Go to https://aistudio.google.com
2. Click "Get API Key" → Create API key
3. Paste into `.env` as `GEMINI_API_KEY`

**Getting Gmail App Password:**
1. Go to Google Account → Security
2. Enable 2-Step Verification
3. Search "App passwords" → Create one for "Mail"
4. Use the 16-character code as `EMAIL_PASS`

---

## 📁 Project Structure

```
hr-system/
├── backend/
│   ├── models/
│   │   ├── User.js          # User accounts
│   │   ├── Candidate.js     # Job applicants
│   │   ├── Task.js          # HR tasks
│   │   ├── OfferLetter.js   # Blockchain records
│   │   └── ChatLog.js       # Chat history
│   ├── routes/
│   │   ├── authRoutes.js    # Login/Register
│   │   ├── shortlistRoutes.js # AI resume analysis
│   │   ├── chatbotRoutes.js # HR chatbot
│   │   ├── taskRoutes.js    # Task management
│   │   ├── blockchainRoutes.js # Offer verification
│   │   ├── emailRoutes.js   # Interview invites
│   │   └── candidateRoutes.js  # Candidate CRUD
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── server.js            # Main server
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── pages/
        │   ├── Login.js
        │   ├── Dashboard.js
        │   ├── ResumeShortlister.js
        │   ├── Candidates.js
        │   ├── HRChatbot.js
        │   ├── TaskManager.js
        │   └── BlockchainVerifier.js
        ├── components/
        │   └── Navbar.js
        ├── utils/
        │   └── api.js
        ├── App.js
        └── index.css
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| POST | /api/resume/shortlist | Upload & AI-rank resumes |
| GET | /api/candidates | Get all candidates |
| PUT | /api/candidates/:id | Update candidate status |
| POST | /api/chatbot/message | Chat with HR bot |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| POST | /api/blockchain/store | Register offer letter |
| POST | /api/blockchain/verify | Verify offer letter |
| GET | /api/blockchain/records | All blockchain records |
| POST | /api/email/send-invite | Send interview invite |

## 👨‍💻 Usage Guide

### Resume Shortlisting
1. Go to **Resume AI** tab
2. Paste the job description
3. Fill interview details (date, time, mode)
4. Upload PDF/DOCX resumes
5. Click **Shortlist** → Gemini AI ranks candidates
6. Click **Send Invite** to email top candidates

### HR Chatbot
1. Go to **HR Bot** tab
2. Ask questions like "What is the leave policy?" or "How does performance review work?"
3. Click quick question buttons or type your own

### Task Manager
1. Go to **Tasks** tab
2. Click **+ New Task** → fill title, assign to, priority, due date
3. Toggle **Requires Approval** if needed
4. Track status with the dropdown in each task card

### Offer Letter Verification
1. Go to **Verify** tab → **Issue** sub-tab
2. Paste offer letter text → click Store on Blockchain → note the hash
3. To verify: paste any offer letter in **Verify** tab → instant result



