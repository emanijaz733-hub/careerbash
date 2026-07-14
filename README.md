# 🚀 CareerBash

AI-powered career guidance platform — resume analysis, GitHub skill detection, personalized recommendations, career roadmaps, and mock interviews. Built with **HTML, CSS, JavaScript, Node.js (Express), and MySQL**.

## ✨ Features

- **Auth** — Sign up / Login / Logout with bcrypt-hashed passwords, JWT in httpOnly cookies, and a live password strength meter (uppercase + lowercase + number + special char + 8 chars)
- **Client + server validation** on every form
- **Uploads** — resume PDF (max 5 MB), certificates, and project details, stored securely per-user
- **GitHub integration** — link your profile; public repos are analyzed via the GitHub API
- **Skill analysis** — resume text (pdf-parse) + GitHub repos scanned against a 25-skill knowledge base
- **Skill gap + readiness %** — compared against your chosen career track
- **Recommendations** — courses, certifications, and projects ranked so gap-closers come first, with live search
- **Career roadmap** — 12-month phased plan per track (AI Engineer, Web Developer, Data Scientist, Cybersecurity Analyst)
- **Mock interviews** — timed technical + HR questions with confidence scoring, saved to your history
- **Dashboard** — readiness ring, documents, detected skills, projects, recent activity feed
- **Premium UI** — glassmorphism, dark/light mode, orbiting-skill hero animation, scroll reveals, fully responsive, reduced-motion support

## 📁 Folder structure

```
careerbash/
├── server.js               # Express entry point
├── package.json
├── .env.example            # copy to .env and fill in
├── config/db.js            # MySQL connection pool
├── middleware/auth.js      # JWT cookie verification
├── utils/
│   ├── validators.js       # server-side validation rules
│   └── career-data.js      # careers, skills, courses, roadmaps, questions
├── routes/
│   ├── auth.js             # signup / login / logout / me
│   ├── profile.js          # uploads, projects, github, career goal
│   ├── analyze.js          # resume + GitHub analysis, recommendations
│   ├── dashboard.js        # aggregated dashboard data
│   └── interview.js        # question generation + session results
├── database/schema.sql     # full MySQL schema
├── uploads/                # user PDFs (randomized filenames)
└── public/                 # frontend
    ├── css/style.css       # design system
    ├── js/shared.js        # navbar, theme, toasts, API helper
    ├── js/auth.js          # login/signup + strength meter
    ├── js/app.js           # dashboard / profile / recs / interview logic
    └── *.html              # 9 pages
```

## ⚙️ Setup (5 minutes)

**1. Install dependencies**
```bash
npm install
```

**2. Create the database**
```bash
mysql -u root -p < database/schema.sql
```

**3. Configure environment**
```bash
cp .env.example .env
# then edit .env → set DB_PASSWORD and a random JWT_SECRET
```

**4. Run**
```bash
npm start          # or: npm run dev  (auto-reload with nodemon)
```

Open **http://localhost:3000** 🎉

## 🧪 Quick demo flow

1. Sign up (watch the strength meter go green)
2. On **Profile**: pick a career track → upload your resume PDF → paste your GitHub URL → hit **Analyze my skills**
3. Open **Recommendations** to see your gap, ranked courses, and roadmap
4. Run a **Mock Interview** and check your score land on the **Dashboard**

## 🔒 Security notes

- Passwords: bcrypt (12 rounds), never stored in plain text
- Sessions: JWT in an `httpOnly` cookie (unreadable by page JS)
- SQL: parameterized queries everywhere (no string concatenation)
- Uploads: PDF-only mime filter, 5 MB cap, randomized filenames
- All user input re-validated server-side; HTML output escaped client-side

## 🛠️ Tech

Node.js · Express · MySQL (mysql2) · bcryptjs · jsonwebtoken · multer · pdfjs-dist · vanilla HTML/CSS/JS (no frontend framework — everything hand-built)
