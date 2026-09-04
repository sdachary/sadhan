# Claude — overnight / daily brief (2026-09-03)

> **Task tracking**: Notion (not Paca). Database: "ACHA Tasks". Workflow: `wiki/CLAUDE-NOTION-WORKFLOW.md`.
> **Rules**: no code comments unless prefixed `// ponytail:`. You own implement→verify→commit→push. Search for the relevant feature branch/repo per task.

Pick up tasks in priority order. For each, work in the relevant repo, verify with the repo's test/typecheck command, then commit + push. Update the Notion task status to Done when finished (see workflow doc for how).

## Task 1 (HIGH) — Login page 404 on `/auth/v2/session` (bug)
- **Repo**: `sadhan` (Next.js 16 SPA, auth via Better-Auth/GoTrue on oradb :4000, proxied `/api/*`)
- **Symptom**: Navigating to `/auth/v2/session` returns 404.
- **Investigate**: frontend route structure under `src/app/` or `src/pages/`; where is the auth v2 session route expected vs defined? Check for a stale route definition / missing page. Look at `ARCHITECTURE.md` for routing. The fix is likely a missing route file or a redirect.
- **Verify**: `cd frontend && npm run typecheck` + `npm test`. Confirm the route resolves.
- **Commit + push** when green. Comment the Notion task with the fix + commit SHA.

## Task 2 — Review Micro-Python-Codes repo (code review)
- **Note**: this repo was renamed `saraswati` (kids coding education, Web). Review the current `saraswati` repo for code quality, security, and architecture issues. Produce a written review; do NOT make changes unless asked.

## Task 3 — Create IaC Codeberg repo + document repo-first discipline
- **Context**: owner wants infrastructure-as-code centralized on Codeberg and a "repo-first discipline" documented. Create the repo skeleton (Terraform/Ansible/README) per `wiki/iac-checklist.md` / `wiki/INFRA-OPS-PLAYBOOK.md`. If org/credentials unavailable, produce the skeleton + doc and hand back with a note.

## Not tonight (need session context / multi-session) — skip unless explicitly briefed:
- Nidhi MVP epic, Sadhan public multi-tenant platform, Sampada Portal phases, Monetization roadmap — these are multi-session stories. Do not start them without a fresh owner brief.
