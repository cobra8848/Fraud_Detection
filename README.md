# 🛡️ FraudGuard — Online Fraud Detection System
> BCA 2nd Year Project | ReactJS + Python Flask + MySQL

---

## 📁 Project Structure

```
fraud-detection/
├── frontend/          ← React.js app (deploy to Vercel)
│   ├── src/
│   │   └── App.jsx    ← Main React component
│   ├── vercel.json
│   └── package.json
│
├── backend/           ← Python Flask API (deploy to Render)
│   ├── app.py
│   └── requirements.txt
│
└── database/
    └── schema.sql     ← Run this in MySQL
```

---

## 🚀 Setup Instructions

### Step 1 — Database (MySQL)
```sql
-- Open MySQL Workbench or terminal and run:
SOURCE database/schema.sql;
```

### Step 2 — Backend (Flask)
```bash
cd backend
pip install -r requirements.txt

# Edit app.py → update these lines:
# app.config['MYSQL_PASSWORD'] = 'YOUR_PASSWORD'
# app.config['SECRET_KEY'] = 'any_long_random_string'

python app.py
# Runs on http://localhost:5000
```

### Step 3 — Frontend (React)
```bash
cd frontend
npm create vite@latest . -- --template react
# Replace src/App.jsx with the provided App.jsx

npm install
npm run dev
# Runs on http://localhost:5173
```

---

## ☁️ Deployment

### Frontend → Vercel
1. Push `frontend/` folder to GitHub
2. Go to vercel.com → Import project
3. Set `VITE_API_URL` env variable to your backend URL
4. Click Deploy ✅

### Backend → Render.com (free)
1. Push `backend/` to GitHub
2. Go to render.com → New Web Service
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn app:app`
5. Add environment variables (DB credentials)

### Database → PlanetScale or Railway
- Railway.app → New MySQL service (free tier)
- Copy connection string to backend environment variables

---

## 🔍 How Fraud Detection Works

The system uses **rule-based scoring** (0–100):

| Rule | Score Added |
|------|------------|
| Amount > ₹10,000 | +40 |
| Amount > ₹5,000 | +20 |
| Transaction at 12AM–6AM | +25 |
| Unknown/Foreign location | +20 |
| Wire Transfer type | +15 |

- **0–39** → ✅ SAFE
- **40–69** → ⚠️ SUSPICIOUS  
- **70–100** → 🚨 FRAUD

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js (Vite), CSS-in-JS |
| Backend | Python Flask, JWT Auth |
| Database | MySQL |
| Hosting | Vercel (frontend), Render (backend) |
| Security | bcrypt, JWT, CORS |

---

## 📌 Features
- ✅ User Registration & Login (JWT secured)
- ✅ Real-time fraud risk scoring
- ✅ Transaction history with filters
- ✅ Dashboard with statistics
- ✅ Risk gauge visualization
- ✅ Flag-based fraud explanations
- ✅ Responsive dark-themed UI

---

*Project by [Your Name] | BCA 2nd Year | [College Name] | 2024–25*
