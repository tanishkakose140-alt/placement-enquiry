# 🎓 Placement Enquiry System

A full-stack, Model-View-Controller (MVC) architecture web application built to streamline campus placement activities. It connects students, college administration, and corporate recruiters into a unified platform.

## ✨ Features
- **Role-Based Authentication:** Secure Login and Registration using JWT.
  - *Admin:* Full control over companies, drives, and student applications.
  - *Student:* Apply to drives, submit queries, and upload resumes.
- **Company & Drive Management:** Admins can add companies and schedule placement drives.
- **Application Tracking:** Students can apply to drives and track their status (Shortlisted, Applied, Rejected).
- **Query / Enquiry System:** Direct ticketing system between students and placement cell.
- **Notifications System:** Automated alerts when applications change status or queries are answered.
- **Resume Uploading:** Multer integration for handling PDF resume uploads.
- **Dynamic Dashboards:** Real-time statistics for Admins (Total students, active drives, pending queries).

## 🚀 Technologies Used
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Bootstrap 5 (Dark Theme UI)
- **Backend:** Node.js, Express.js
- **Database:** Supabase (PostgreSQL Cloud Database)
- **Security:** bcryptjs (password hashing), jsonwebtoken (auth)
- **File Uploads:** Multer

---

## 🛠️ Installation & Local Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Git](https://git-scm.com/)

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/placement-enquiry-system.git
cd placement-enquiry-system
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Setup Environment Variables
Create a file named `.env` in the root directory and add your Supabase credentials:
```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
JWT_SECRET=your_super_secret_jwt_key
PORT=3000
```

### 5. Setup Supabase Database
1. Create a free project on [Supabase](https://supabase.com/).
2. Navigate to the **SQL Editor**.
3. Copy the contents of the `supabase_schema.sql` file and run it to generate all required tables.
4. Run the following SQL to disable RLS (since backend handles security):
```sql
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE companies DISABLE ROW LEVEL SECURITY;
ALTER TABLE placement_drives DISABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries DISABLE ROW LEVEL SECURITY;
ALTER TABLE applications DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
```

### 6. Start the Server
```bash
npm start
```
The application will run on `http://localhost:3000`.

---

## 🌍 Deployment Instructions (Render / GitHub)

### Preparing for GitHub:
This project is already equipped with a `.gitignore` to prevent secret keys (`.env`) and large folders (`node_modules`) from being exposed publicly.

### Deploying the Backend on Render.com (Free Tier):
1. Create a new "Web Service" on Render and link your GitHub repository.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **Environment Variables:** In the Render dashboard, add the exact same variables you have in your local `.env` file (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `JWT_SECRET`).
5. Click **Deploy**. Render will automatically host your Node.js backend!

---

## 📸 Screenshots
*(To be added by user after deployment)*
- `Admin Dashboard View`
- `Student Application Tracking`
- `Query Ticketing System`
