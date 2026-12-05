# 🎓 Tuyishime Honore's Professional Portfolio

Welcome to the official repository for **Tuyishime Honore's Portfolio**. This project showcases the work of a passionate educator, ICT Trainer, and Education Technology Advocate based in Rwanda.

---

## 🚀 Project Overview

This portfolio is designed to represent Honore's professional journey, technical expertise, and commitment to transforming education through technology. It serves as a central hub for his projects, educational background, teaching roles, and spiritual ministry.

---

## 📂 Project Structure

The project is organized following a professional frontend/backend architecture:

```plaintext
tuyishime-honore-portfolio/
├── api/                  # Vercel Serverless API routes (contact, health)
├── src/                  # TypeScript source architecture
│   ├── frontend/         # Modular TS (i18n, accessibility, chat, contact, navigation, etc.)
│   ├── database/         # Typed Neon PostgreSQL client & schema helpers
│   └── backend/          # Typed Express + AI + PostgreSQL server
├── frontend/             # Static web deliverables (HTML5, CSS3, compiled JS bundle)
│   ├── assets/
│   │   ├── css/          # Custom responsive stylesheet
│   │   ├── js/           # Compiled JS bundle (built from src/frontend/main.ts)
│   │   └── images/       # Professional photos and icons
│   └── *.html            # Semantic HTML5 pages
├── backend/              # Compiled Node.js server output (built from src/backend/server.ts)
├── database/             # Compiled Neon DB helper & schema.sql
├── docs/                 # Certificates, CV data, and project documentation
├── package.json          # TypeScript/esbuild build & typecheck scripts
├── tsconfig.json         # Strict TypeScript config (frontend)
├── tsconfig.backend.json # Strict TypeScript config (backend, database & api)
└── vercel.json           # Vercel deployment and routing configuration
```

---

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, TypeScript, compiled JavaScript (ES2020+), FontAwesome
- **Backend**: Node.js, Express, TypeScript
- **Database**: Neon PostgreSQL (`pg`)
- **Tooling**: TypeScript (`tsc`), `esbuild`
- **Deployment**: Vercel
- **AI Integration**: Custom AI Assistant powered by Google Gemini / Groq / OpenAI

---

## 🌟 Key Features

- **Responsive Design**: Fully optimized for mobile, tablet, and desktop.
- **AI Chatbot**: An intelligent agent that answers questions about Honore's work and background.
- **Dynamic Documents**: Integration with PDF.js for real-time document analysis.
- **Role-Based Content**: Specific sections for Teaching, ICT Training, and Ministry work.
- **Accessibility**: Built with semantic HTML for screen reader compatibility.

---

## ⚙️ Setup and Deployment

### Building TypeScript & Running Locally
1. Install dependencies (once): `npm install`
2. Configure `.env` (copy `.env.example` to `.env` and set `DATABASE_URL` to your Neon PostgreSQL connection string).
3. Run strict type-checking and compile TypeScript to JavaScript: `npm run build`
4. Start the local backend/API server (`npm start`) for contact form storage (`/api/contact`) and AI chat endpoints, or deploy to Vercel with `DATABASE_URL` set in Project Environment Variables.

### Deploying to Vercel
This project is pre-configured for Vercel. 
1. Connect this repository to your Vercel account.
2. Vercel will automatically detect the `vercel.json` file and handle the rewrites for professional URLs (e.g., `/about` instead of `/about.html`).

---

## 👤 About the Author

**Tuyishime Honore**  
Professional Educator & ICT Trainer  
📍 Nyagatare, Rwanda  
📧 tuyishimehonore63@gmail.com  
📞 +250 791 684 429

### Professional References
- **Br. BIZIYAREMYE Ferdinand** (Coordinator of PTRP, TTC De La Salle Byumba): +250 789 139 618
- **Dr. Barnabas Muyengwa** (Principal, Rukara Model School of Sciences & Maths): +250 792 045 452
- **Erick Iyamuremyi** (Head of PISQUARE & DOS, Rukara Model School): +250 788 244 491
- **MURWANYI Isaie** (Principal, TTC Matimba): +250 785 368 119
- **MANIRIHO Eldad Willy** (Director of Studies, GS Kagitumba): +250 782 463 210

---

## 📜 License

This project is licensed under the MIT License. Feel free to use it as a template for your own professional portfolio!

---
*Organized and optimized with ❤️ by Antigravity AI.*
