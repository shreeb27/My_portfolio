# Sripriya B – Full-Stack Developer Portfolio

React (Vite) frontend + Flask API + MySQL. The contact form saves messages to MySQL (and can optionally email you).

```
portfolio/
├── frontend/                React app
│   ├── public/              resume.pdf, profile image, favicon, project screenshots
│   └── src/
│       ├── data/            <-- EDIT CONTENT HERE (profile, skills, projects, education, certifications)
│       ├── components/      reusable components (one per section)
│       ├── hooks/           theme, typing effect, scroll helpers
│       └── styles/global.css  colours (CSS variables at the top), layout, animations
└── backend/                 Flask API (app.py), schema.sql, requirements.txt, .env.example
```

## 1. Run locally

Prerequisites: Node.js 18+, Python 3.10+, MySQL 8 (optional locally: without `DATABASE_URL` the API falls back to SQLite).

**Backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # then edit DATABASE_URL etc.
mysql -u root -p < schema.sql     # creates the `portfolio` database (tables are also auto-created)
python app.py                     # http://127.0.0.1:5000
```
`DATABASE_URL` format: `mysql+pymysql://USER:PASSWORD@localhost:3306/portfolio`

**Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev                       # http://localhost:5173 (calls to /api are proxied to Flask)
```

Read and manage messages in the admin panel (see below), or in MySQL: `SELECT * FROM contact_messages ORDER BY created_at DESC;`

## 2. Customise (no code changes needed for content)

| To change…                    | Edit                                                                 |
|-------------------------------|----------------------------------------------------------------------|
| Name, intro, links, about text| `frontend/src/data/profile.js`                                       |
| **GitHub URL**                | `github` in `profile.js` (currently a placeholder)                   |
| Profile photo                 | put `profile.jpg` in `frontend/public/`, set `image: '/profile.jpg'` |
| Resume                        | replace `frontend/public/resume.pdf`                                 |
| Skills                        | `data/skills.js` (add icons in `components/iconMap.js`)              |
| **Add a project**             | copy an object in `data/projects.js`; add screenshot to `public/projects/` and set `image: '/projects/x.png'`; set `github` / `demo` |
| Education                     | `data/education.js`                                                  |
| Certifications / achievements | `data/certifications.js` (the achievements list is empty until you add some) |
| Colours                       | CSS variables at the top of `styles/global.css`                      |
| SEO title/description         | `frontend/index.html` (also update the JSON-LD block)                |

Items marked `TODO` in the data files were not in the resume (GitHub URL, project repo links, project tech beyond what the resume states, photo). Project cards without a demo link show a disabled "Demo coming soon" button, and without a repo link they point to your GitHub profile.


## 2a. Admin panel (edit content from the browser)

Open **/admin** on your site (locally: http://localhost:5173/admin) and sign in with the password from `backend/.env`:

```
ADMIN_PASSWORD=choose-a-strong-password
SECRET_KEY=any-long-random-string
```

You can edit the profile and links, skills, projects (with screenshot upload), education, certifications and achievements, upload your photo and resume PDF, reorder or delete items, and read or delete contact messages. Saved content is stored in MySQL (table `site_content`, created automatically) and overrides the defaults in `frontend/src/data`; "Reset to defaults" removes your saved version. If the API is unreachable the site falls back to the files in `src/data`.

Notes: uploads are stored in `backend/uploads` (set `UPLOAD_DIR` to a persistent disk in production; free hosts erase it on restart, so you may prefer pasting hosted image links). The frontend includes `vercel.json` and `public/_redirects` so `/admin` works on Vercel and Netlify.

## 3. Deploy

**Backend (e.g. Render, Railway or PythonAnywhere)**
1. Create a managed MySQL database (Railway/PlanetScale/Aiven, or PythonAnywhere's MySQL) and run `schema.sql`.
2. Deploy the `backend/` folder. Start command: `gunicorn app:app`.
3. Set environment variables: `DATABASE_URL`, `CORS_ORIGINS` (your frontend URL, e.g. `https://sripriya.vercel.app`), `ADMIN_PASSWORD`, `SECRET_KEY`, and optionally the `SMTP_*` / `NOTIFY_TO` values (for Gmail use an App Password).

**Frontend (Vercel, Netlify or GitHub Pages)**
1. Root directory `frontend`, build command `npm run build`, output directory `dist`.
2. Set `VITE_API_URL` to your deployed API URL (e.g. `https://your-api.onrender.com`, no trailing slash).
3. Redeploy; test the contact form and check that the message appears in MySQL.

## Features checklist
Sticky nav with active-section highlight and mobile menu · dark/light toggle (saved) · typing effect · scroll-reveal animations · responsive grids · project cards · timeline · validated contact form (client + server, honeypot spam trap) · resume download · back-to-top · SEO meta + Open Graph + JSON-LD · `prefers-reduced-motion` support.
