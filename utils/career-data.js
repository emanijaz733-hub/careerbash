// utils/career-data.js
// ─────────────────────────────────────────────────────────────
// The "brain" of CareerBash: career tracks, skill keywords used
// for resume/GitHub analysis, curated courses & projects, career
// roadmaps and interview question banks.
// ─────────────────────────────────────────────────────────────

// Keywords the resume analyzer scans for (lowercase). The `label`
// is what we display; `aliases` are extra spellings to match.
const SKILL_KEYWORDS = [
  { label: 'Python',        aliases: ['python'] },
  { label: 'JavaScript',    aliases: ['javascript', 'js', 'es6'] },
  { label: 'TypeScript',    aliases: ['typescript'] },
  { label: 'HTML/CSS',      aliases: ['html', 'css', 'html5', 'css3'] },
  { label: 'React',         aliases: ['react', 'reactjs', 'react.js'] },
  { label: 'Next.js',       aliases: ['next.js', 'nextjs'] },
  { label: 'Node.js',       aliases: ['node', 'node.js', 'nodejs', 'express'] },
  { label: 'SQL/MySQL',     aliases: ['sql', 'mysql', 'postgresql', 'postgres'] },
  { label: 'MongoDB',       aliases: ['mongodb', 'mongo'] },
  { label: 'Git/GitHub',    aliases: ['git', 'github', 'version control'] },
  { label: 'Machine Learning', aliases: ['machine learning', 'ml', 'scikit-learn', 'sklearn'] },
  { label: 'Deep Learning', aliases: ['deep learning', 'neural network', 'pytorch', 'tensorflow', 'keras'] },
  { label: 'NLP',           aliases: ['nlp', 'natural language'] },
  { label: 'Computer Vision', aliases: ['computer vision', 'opencv', 'yolo', 'yolov8', 'cnn'] },
  { label: 'Data Analysis', aliases: ['pandas', 'numpy', 'data analysis', 'matplotlib', 'seaborn'] },
  { label: 'Statistics',    aliases: ['statistics', 'probability', 'hypothesis testing'] },
  { label: 'Docker',        aliases: ['docker', 'container'] },
  { label: 'Cloud (AWS/GCP)', aliases: ['aws', 'gcp', 'azure', 'cloud'] },
  { label: 'REST APIs',     aliases: ['rest', 'api', 'restful'] },
  { label: 'Linux',         aliases: ['linux', 'kali', 'ubuntu', 'bash'] },
  { label: 'Cybersecurity', aliases: ['cybersecurity', 'penetration testing', 'pentest', 'nmap', 'wireshark', 'burp'] },
  { label: 'C/C++',         aliases: ['c++', 'cpp', ' c '] },
  { label: 'Java',          aliases: ['java'] },
  { label: 'Tailwind CSS',  aliases: ['tailwind'] },
  { label: 'Figma/UI Design', aliases: ['figma', 'ui design', 'ux'] }
];

// Map GitHub repo languages → our skill labels
const GITHUB_LANG_MAP = {
  Python: 'Python', JavaScript: 'JavaScript', TypeScript: 'TypeScript',
  HTML: 'HTML/CSS', CSS: 'HTML/CSS', 'Jupyter Notebook': 'Data Analysis',
  Java: 'Java', 'C++': 'C/C++', C: 'C/C++', Shell: 'Linux', PHP: 'REST APIs'
};

// ── Career tracks ────────────────────────────────────────────
const CAREERS = {
  'ai-engineer': {
    name: 'AI Engineer',
    icon: '🤖',
    tagline: 'Build and ship intelligent systems',
    requiredSkills: ['Python', 'Machine Learning', 'Deep Learning', 'Data Analysis', 'Statistics', 'NLP', 'Computer Vision', 'Git/GitHub', 'Docker', 'Cloud (AWS/GCP)'],
    roadmap: [
      { phase: 'Foundations', months: '0–3', items: ['Python mastery (OOP, comprehensions, venvs)', 'Math refresh: linear algebra, calculus, probability', 'NumPy + Pandas for data wrangling'] },
      { phase: 'Core ML', months: '3–6', items: ['Supervised & unsupervised learning with scikit-learn', 'Model evaluation: cross-validation, metrics, bias/variance', 'Kaggle: complete 2 competitions end-to-end'] },
      { phase: 'Deep Learning', months: '6–9', items: ['PyTorch fundamentals → CNNs → Transformers', 'Fine-tune a pretrained model on your own dataset', 'Learn prompt engineering & LLM APIs'] },
      { phase: 'Production', months: '9–12', items: ['Serve models with FastAPI + Docker', 'MLOps basics: experiment tracking, model registry', 'Deploy one full AI product; write about it publicly'] }
    ],
    courses: [
      { title: 'Machine Learning Specialization', provider: 'Coursera · Andrew Ng', level: 'Beginner', skill: 'Machine Learning', url: 'https://www.coursera.org/specializations/machine-learning-introduction' },
      { title: 'Deep Learning Specialization', provider: 'Coursera · DeepLearning.AI', level: 'Intermediate', skill: 'Deep Learning', url: 'https://www.coursera.org/specializations/deep-learning' },
      { title: 'Practical Deep Learning for Coders', provider: 'fast.ai', level: 'Intermediate', skill: 'Deep Learning', url: 'https://course.fast.ai' },
      { title: 'CS50\u2019s Intro to AI with Python', provider: 'Harvard / edX', level: 'Beginner', skill: 'Python', url: 'https://cs50.harvard.edu/ai/' },
      { title: 'Hugging Face NLP Course', provider: 'Hugging Face', level: 'Intermediate', skill: 'NLP', url: 'https://huggingface.co/learn/nlp-course' },
      { title: 'AWS Certified Machine Learning', provider: 'AWS', level: 'Advanced', skill: 'Cloud (AWS/GCP)', url: 'https://aws.amazon.com/certification/certified-machine-learning-specialty/' }
    ],
    projects: [
      { title: 'AI Image Forensics Tool', desc: 'Detect manipulated or AI-generated images using CNN classifiers + metadata analysis.', skills: ['Computer Vision', 'Deep Learning'] },
      { title: 'Resume Screening Assistant', desc: 'NLP pipeline that ranks resumes against a job description with explainable scores.', skills: ['NLP', 'Machine Learning'] },
      { title: 'Real-time Object Detection App', desc: 'YOLOv8 + OpenCV webcam app with a clean desktop UI.', skills: ['Computer Vision', 'Python'] },
      { title: 'LLM-powered Study Buddy', desc: 'RAG chatbot over your own course notes with citation of sources.', skills: ['NLP', 'REST APIs'] }
    ]
  },

  'web-developer': {
    name: 'Web Developer',
    icon: '🕸️',
    tagline: 'Craft fast, beautiful web experiences',
    requiredSkills: ['HTML/CSS', 'JavaScript', 'React', 'Node.js', 'SQL/MySQL', 'Git/GitHub', 'REST APIs', 'TypeScript', 'Next.js', 'Tailwind CSS'],
    roadmap: [
      { phase: 'Foundations', months: '0–2', items: ['Semantic HTML, modern CSS (flex, grid, animations)', 'JavaScript deep-dive: closures, async/await, DOM', 'Git workflow: branches, PRs, merge conflicts'] },
      { phase: 'Frontend', months: '2–5', items: ['React: hooks, state management, component patterns', 'Tailwind CSS + responsive design systems', 'Build & deploy 3 polished frontend projects'] },
      { phase: 'Backend', months: '5–8', items: ['Node.js + Express: REST APIs, auth, middleware', 'MySQL/PostgreSQL: schema design, joins, indexing', 'Security basics: hashing, JWT, input validation'] },
      { phase: 'Full-stack Pro', months: '8–12', items: ['Next.js: SSR, API routes, deployment on Vercel', 'Testing (Jest) + CI/CD pipelines', 'Ship a SaaS-style capstone with real users'] }
    ],
    courses: [
      { title: 'The Odin Project — Full Stack JS', provider: 'The Odin Project', level: 'Beginner', skill: 'JavaScript', url: 'https://www.theodinproject.com' },
      { title: 'Full Stack Open', provider: 'University of Helsinki', level: 'Intermediate', skill: 'React', url: 'https://fullstackopen.com/en/' },
      { title: 'CS50\u2019s Web Programming', provider: 'Harvard / edX', level: 'Intermediate', skill: 'Node.js', url: 'https://cs50.harvard.edu/web/' },
      { title: 'Learn Next.js', provider: 'Vercel', level: 'Intermediate', skill: 'Next.js', url: 'https://nextjs.org/learn' },
      { title: 'SQL for Devs', provider: 'Mode / SQLBolt', level: 'Beginner', skill: 'SQL/MySQL', url: 'https://sqlbolt.com' },
      { title: 'Epic React', provider: 'Kent C. Dodds', level: 'Advanced', skill: 'React', url: 'https://epicreact.dev' }
    ],
    projects: [
      { title: 'SaaS Landing + Auth Starter', desc: 'Marketing page, glassmorphic dashboard, JWT auth, MySQL — a real product shell.', skills: ['Node.js', 'SQL/MySQL'] },
      { title: 'Realtime Collab Notes', desc: 'WebSocket-powered shared notes with presence indicators.', skills: ['JavaScript', 'Node.js'] },
      { title: 'E-commerce Storefront', desc: 'Next.js storefront with cart, Stripe test checkout, admin panel.', skills: ['Next.js', 'React'] },
      { title: 'Portfolio v2 with CMS', desc: 'Personal site with a headless CMS and perfect Lighthouse score.', skills: ['HTML/CSS', 'React'] }
    ]
  },

  'data-scientist': {
    name: 'Data Scientist',
    icon: '📊',
    tagline: 'Turn raw data into decisions',
    requiredSkills: ['Python', 'Data Analysis', 'Statistics', 'SQL/MySQL', 'Machine Learning', 'Git/GitHub', 'Deep Learning', 'Cloud (AWS/GCP)'],
    roadmap: [
      { phase: 'Foundations', months: '0–3', items: ['Python + Pandas + NumPy fluency', 'Statistics: distributions, hypothesis testing, A/B tests', 'SQL: joins, window functions, CTEs'] },
      { phase: 'Analysis & Viz', months: '3–6', items: ['Exploratory data analysis on messy real datasets', 'Storytelling with Matplotlib/Seaborn/Plotly', 'Build 3 analysis case studies with write-ups'] },
      { phase: 'Modeling', months: '6–9', items: ['ML with scikit-learn: pipelines, tuning, evaluation', 'Feature engineering & handling imbalanced data', 'Intro deep learning for tabular/text data'] },
      { phase: 'Impact', months: '9–12', items: ['Dashboards (Streamlit/PowerBI) for stakeholders', 'Communicate insights: reports, presentations', 'Capstone: end-to-end DS project on real-world data'] }
    ],
    courses: [
      { title: 'Google Data Analytics Certificate', provider: 'Coursera · Google', level: 'Beginner', skill: 'Data Analysis', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
      { title: 'Statistics with Python', provider: 'Coursera · UMich', level: 'Intermediate', skill: 'Statistics', url: 'https://www.coursera.org/specializations/statistics-with-python' },
      { title: 'Kaggle Micro-courses', provider: 'Kaggle Learn', level: 'Beginner', skill: 'Machine Learning', url: 'https://www.kaggle.com/learn' },
      { title: 'IBM Data Science Certificate', provider: 'Coursera · IBM', level: 'Beginner', skill: 'Python', url: 'https://www.coursera.org/professional-certificates/ibm-data-science' },
      { title: 'SQL for Data Science', provider: 'Coursera · UC Davis', level: 'Beginner', skill: 'SQL/MySQL', url: 'https://www.coursera.org/learn/sql-for-data-science' },
      { title: 'Machine Learning A-Z', provider: 'Udemy', level: 'Intermediate', skill: 'Machine Learning', url: 'https://www.udemy.com/course/machinelearning/' }
    ],
    projects: [
      { title: 'Churn Prediction Case Study', desc: 'Predict customer churn with explainable ML + a stakeholder dashboard.', skills: ['Machine Learning', 'Data Analysis'] },
      { title: 'City Crime Data Deep-Dive', desc: 'EDA + geospatial viz on open crime data, published as a report.', skills: ['Data Analysis', 'Statistics'] },
      { title: 'A/B Test Analyzer', desc: 'Web tool that runs significance tests and explains the result in plain English.', skills: ['Statistics', 'Python'] },
      { title: 'Sales Forecasting Pipeline', desc: 'Time-series forecasting with automated retraining and error tracking.', skills: ['Machine Learning', 'SQL/MySQL'] }
    ]
  },

  'cybersecurity-analyst': {
    name: 'Cybersecurity Analyst',
    icon: '🛡️',
    tagline: 'Defend systems, hunt threats',
    requiredSkills: ['Linux', 'Cybersecurity', 'Python', 'SQL/MySQL', 'REST APIs', 'Git/GitHub', 'Cloud (AWS/GCP)', 'Docker'],
    roadmap: [
      { phase: 'Foundations', months: '0–3', items: ['Networking: TCP/IP, DNS, HTTP, subnetting', 'Linux command line + Bash scripting', 'Security+ syllabus: CIA triad, threat types'] },
      { phase: 'Hands-on Labs', months: '3–6', items: ['TryHackMe / HackTheBox learning paths', 'Wireshark traffic analysis + Nmap scanning', 'Web vulns: OWASP Top 10 in a lab environment'] },
      { phase: 'Specialize', months: '6–9', items: ['Pick a lane: SOC/blue team or pentest/red team', 'SIEM basics (Splunk/ELK) & log analysis', 'Python for security automation'] },
      { phase: 'Professional', months: '9–12', items: ['Certification: Security+, eJPT, or CEH', 'Contribute to an open-source security tool', 'Build a home lab & document it publicly'] }
    ],
    courses: [
      { title: 'Google Cybersecurity Certificate', provider: 'Coursera · Google', level: 'Beginner', skill: 'Cybersecurity', url: 'https://www.coursera.org/professional-certificates/google-cybersecurity' },
      { title: 'TryHackMe — Pre Security Path', provider: 'TryHackMe', level: 'Beginner', skill: 'Cybersecurity', url: 'https://tryhackme.com/path/outline/presecurity' },
      { title: 'CompTIA Security+ Prep', provider: 'Professor Messer', level: 'Intermediate', skill: 'Cybersecurity', url: 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/' },
      { title: 'Practical Ethical Hacking', provider: 'TCM Security', level: 'Intermediate', skill: 'Cybersecurity', url: 'https://academy.tcm-sec.com/p/practical-ethical-hacking-the-complete-course' },
      { title: 'Linux Journey', provider: 'linuxjourney.com', level: 'Beginner', skill: 'Linux', url: 'https://linuxjourney.com' },
      { title: 'Python for Cybersecurity', provider: 'Coursera · Infosec', level: 'Intermediate', skill: 'Python', url: 'https://www.coursera.org/specializations/pythonforcybersecurity' }
    ],
    projects: [
      { title: 'Phishing Email Detector', desc: 'Hybrid rule-based + ML classifier that scores suspicious emails.', skills: ['Python', 'Cybersecurity'] },
      { title: 'Memory Forensics Plugin', desc: 'Contribute a plugin to Volatility 3 — real open-source impact.', skills: ['Python', 'Linux'] },
      { title: 'Home SOC Lab', desc: 'VirtualBox lab with SIEM, attack VM, and documented detections.', skills: ['Linux', 'Cybersecurity'] },
      { title: 'Password Audit Toolkit', desc: 'Tool that audits password policies and demonstrates hash cracking ethically.', skills: ['Python', 'Cybersecurity'] }
    ]
  }
};

// ── Interview question banks ─────────────────────────────────
const HR_QUESTIONS = [
  'Tell me about yourself and what drew you to this field.',
  'Describe a project you\u2019re most proud of. What was your exact contribution?',
  'Tell me about a time you disagreed with a teammate. How did you resolve it?',
  'What is your biggest weakness, and what are you doing about it?',
  'Where do you see yourself in three years?',
  'Describe a time you failed. What did you learn?',
  'Why should we hire you over other candidates?',
  'How do you handle tight deadlines and pressure?',
  'Tell me about a time you had to learn something completely new, fast.',
  'What questions do you have for us?'
];

const TECH_QUESTIONS = {
  'ai-engineer': [
    'Explain the bias–variance tradeoff with an example.',
    'What is the difference between L1 and L2 regularization?',
    'How does backpropagation work, conceptually?',
    'When would you choose a transformer over a CNN?',
    'How do you handle an imbalanced dataset?',
    'Explain overfitting and three ways to prevent it.',
    'What is transfer learning and when is it useful?',
    'How would you deploy a trained model to production?',
    'Explain precision vs recall — when does each matter more?',
    'What are word embeddings and why do they work?'
  ],
  'web-developer': [
    'Explain the difference between == and === in JavaScript.',
    'What happens when you type a URL and press Enter?',
    'Explain the event loop and why Node.js is non-blocking.',
    'What are React hooks and why were they introduced?',
    'How do you secure a REST API? Name at least three measures.',
    'Explain SQL injection and how to prevent it.',
    'What is the difference between cookies, localStorage, and sessionStorage?',
    'Explain CSS specificity and the box model.',
    'What is CORS and why does it exist?',
    'How would you optimize a slow-loading web page?'
  ],
  'data-scientist': [
    'Explain p-values to a non-technical manager.',
    'What is the difference between correlation and causation?',
    'How do you handle missing data? Name three strategies.',
    'Explain a confusion matrix and the metrics derived from it.',
    'What is feature engineering? Give two concrete examples.',
    'When would you use a median instead of a mean?',
    'Explain train/validation/test splits and data leakage.',
    'Describe A/B testing and one common pitfall.',
    'SQL: how would you find the second-highest salary in a table?',
    'What is the Central Limit Theorem and why does it matter?'
  ],
  'cybersecurity-analyst': [
    'Explain the CIA triad with a real-world example of each.',
    'What is the difference between symmetric and asymmetric encryption?',
    'Walk me through how a TLS handshake works.',
    'What is SQL injection and how do you prevent it?',
    'Explain the difference between IDS and IPS.',
    'What steps would you take after detecting a compromised machine?',
    'What is the OWASP Top 10? Name five items.',
    'Explain hashing vs encryption vs encoding.',
    'What is a zero-day vulnerability?',
    'How does a phishing attack work, and what defenses exist?'
  ]
};

module.exports = { SKILL_KEYWORDS, GITHUB_LANG_MAP, CAREERS, HR_QUESTIONS, TECH_QUESTIONS };
