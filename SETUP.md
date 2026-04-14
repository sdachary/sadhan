# Local Setup Guide

Follow these steps to set up **Unnati** on your local machine.

## 1. Prerequisites

- **Node.js**: v20 or newer.
- **npm**: v10 or newer.
- **Supabase**: A free project created on [supabase.com](https://supabase.com).

## 2. Environment Setup

Copy the example configuration (if one exists) or create a `.env.local` file in the root:

```env
# Supabase (Required)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# API Keys (Optional but recommended)
OPENROUTER_API_KEY=your-openrouter-key
GROQ_API_KEY=your-groq-key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 3. Database Initialization

1.  Log in to your Supabase dashboard.
2.  Open the **SQL Editor**.
3.  Copy and paste the entire content of `schema.sql` from this repository.
4.  Run the query. This will create the `unnati` schema and all required tables.

## 4. Local Installation

```bash
# Clone the repository
git clone https://github.com/your-username/unnati.git
cd unnati

# Install dependencies
npm install

# Run the development server
npm run dev
```

Your application should now be running at [http://localhost:3000](http://localhost:3000).

---

## 🔧 Troubleshooting

- **Supabase Connectivity**: Ensure you added the `db: { schema: 'unnati' }` configuration if you manually initialize the client.
- **Edge Runtime Errors**: Remember that API routes use the Edge Runtime. Avoid using Node.js built-ins like `fs`, `path`, or `child_process` in `src/app/api`.
