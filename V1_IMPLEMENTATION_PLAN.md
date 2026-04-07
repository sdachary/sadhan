# Unnati V1: The Absolute Zero-Cost AI Job Hunter

Welcome to the roadmap for **Unnati V1**. This plan outlines how we will transform your project into a fully functional, AI-powered "Auto-Job Hunt" system without any monthly subscriptions.

---

## 🏗️ Architecture Overview

| Component | Provider | Purpose | Cost |
| :--- | :--- | :--- | :--- |
| **Frontend/API** | **Cloudflare Pages** | UI, Dashboard, and Edge Logic | **FREE** |
| **Database/Storage** | **Supabase** | Permanent state & Resume storage | **FREE (1GB)** |
| **Intelligence (AI)** | **OpenRouter** | Resume Parsing & Cover Letters (Gemini/Llama) | **FREE (Selected Models)** |
| **Runner (Automation)** | **Hugging Face** | Playwright (Browser) based "Apply" engine | **FREE (16GB RAM)** |

---

## 🛠️ Step-by-Step Implementation

### Phase 1: The "Brain" (Next.js & OpenRouter)
1. **Supabase Client**: Complete the server-side client logic.
2. **AI Analysis API**: Replace mock `api/career-ops` with a call to **OpenRouter**.
3. **Resume Parsing**: Claude (via OpenRouter) reads your resume and extracts:
   - Technical Skills
   - Core Competencies
   - Career Target Matches
4. **User Profile**: Build a simple form to save your:
   - Target Job Titles
   - Preferred Location
   - Current & Expected CTC

### Phase 2: The "Hunt" (Job Search & Database)
1. **Job Search API**: Integrate **Adzuna** or **Reed** free APIs.
2. **Database Sync**: Save found jobs into a `potential_jobs` table in Supabase.
3. **Application Tracking**: A dashboard view that shows status:
   - `Found` (Wait for review)
   - `Pending` (Ready to apply)
   - `Applying` (Worker is busy)
   - `Applied` (Success!)

### Phase 3: The "Executor" (Hugging Face Spaces)
1. **Docker Setup**: We will create a simple `Dockerfile` for Hugging Face.
2. **Playwright Agent**: A Node.js script that:
   - Polls Supabase for `Pending` tasks.
   - Logs into the job link.
   - Fills forms using AI-generated data.
   - Updates status to `Applied`.

---

## 🚀 Tomorrow's To-Do List

1. [ ] **Connect OpenRouter**: Add the API key and implement the Analysis logic.
2. [ ] **Database Setup**: Create the SQL tables in your Supabase Dashboard.
3. [ ] **Search Engine**: Hook up the live job feed.
4. [ ] **Docker Prep**: Create the automation script for Hugging Face.

---

> [!TIP]
> **To start fresh tomorrow**: Just say "Start Phase 1: OpenRouter Integration" and we'll dive right in!
