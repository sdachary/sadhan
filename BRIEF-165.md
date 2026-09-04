# ACHA-165: BYOK Route Hardening

## Context
Sadhan is a multi-tenant career platform. BYOK (Bring Your Own Key) lets users supply their own AI provider API keys. The orchestrator (src/lib/ai/orchestrator.ts) has loadUserSettings() that reads per-user keys, but many API routes still fall back to hardcoded platform env keys.

## Task
Audit ALL API routes that call AI providers and ensure they use the user's key from user_ai_settings, not the platform env key.

Steps:
1. Find all routes that import or use AI provider keys (grep for ANTHROPIC_API_KEY, OPENAI_API_KEY, GROQ_API_KEY, etc.)
2. For each route, verify it calls loadUserSettings() or equivalent to get the user's key
3. If a route falls back to process.env keys, fix it to require user keys or use the orchestrator's runAI() which chains providers
4. Check src/lib/ai/orchestrator.ts — ensure runAI() tries user key first, then falls back gracefully
5. Verify the settings API (src/app/api/settings/ai/route.ts) correctly stores and retrieves encrypted keys

## Constraints
- No code comments unless prefixed `// ponytail:`
- Do NOT commit
- Run `npm test` after changes
- Report what was fixed
