const PACA_URL = process.env.PACA_URL || "http://68.233.97.153";
const PACA_USER = process.env.PACA_USER || "admin";
const PACA_PASS = process.env.PACA_PASS || "";
const PACA_PROJECT_ID = "79359ae8-38c4-49e4-99b8-597a78cf8f40";
const PACA_SPRINT_ID = "4715305b-bd84-4d2b-8dad-46ed69b53f17";
const PACA_TYPE_ID = "2b5cada2-de6c-4d8c-814c-4879d9f34048";

const STATUS_MAP: Record<string, string> = {
  FOUND: "01e8ad20-3aa8-4926-922a-2ff38e2b43a0",
  APPLIED: "74246279-98eb-4909-a0a6-7a2e5f376f07",
  VIEWED: "74246279-98eb-4909-a0a6-7a2e5f376f07",
  INTERVIEW: "5031e532-0c8e-43c9-b04f-56086628d5e6",
  OFFER: "9b4f2015-eec9-478e-9428-be38ecd89513",
  REJECTED: "32faded8-e714-4e28-bd15-02d741c2502e",
};

let authCookie = "";

async function login(): Promise<string> {
  if (authCookie) return authCookie;
  try {
    const res = await fetch(`${PACA_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: PACA_USER, password: PACA_PASS }),
    });
    if (!res.ok) return "";
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) authCookie = setCookie.split(";")[0];
    return authCookie;
  } catch {
    return "";
  }
}

interface ApplicationData {
  id: string;
  company_name: string;
  job_title: string;
  status: string;
  job_url?: string;
  location?: string;
  match_score?: number;
}

interface PacaTask {
  id?: string;
}

export async function syncApplication(app: ApplicationData): Promise<void> {
  if (!PACA_PASS) return;
  const cookie = await login();
  if (!cookie) return;

  const title = `${app.job_title} @ ${app.company_name}`;
  const description = [
    app.job_url && `URL: ${app.job_url}`,
    app.location && `Location: ${app.location}`,
    app.match_score && `Match: ${app.match_score}%`,
  ]
    .filter(Boolean)
    .join("\n");

  const pacaStatus = STATUS_MAP[app.status] || STATUS_MAP.FOUND;

  // Check if task already exists (lookup by external_id or search)
  const existing = await findTaskByApp(app.id, cookie);
  if (existing) {
    await fetch(`${PACA_URL}/api/v1/tasks/${existing}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({
        title,
        description,
        statusId: pacaStatus,
      }),
    });
  } else {
    await fetch(`${PACA_URL}/api/v1/tasks`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookie,
      },
      body: JSON.stringify({
        projectId: PACA_PROJECT_ID,
        sprintId: PACA_SPRINT_ID,
        typeId: PACA_TYPE_ID,
        statusId: pacaStatus,
        title,
        description,
        tags: ["unnati", app.status.toLowerCase()],
      }),
    });
  }
}

async function findTaskByApp(
  appId: string,
  cookie: string
): Promise<string | null> {
  try {
    const res = await fetch(
      `${PACA_URL}/api/v1/tasks?projectId=${PACA_PROJECT_ID}&q=${encodeURIComponent(appId)}`,
      { headers: { Cookie: cookie } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.items?.[0]?.id || null;
  } catch {
    return null;
  }
}
