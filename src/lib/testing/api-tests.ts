const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

export async function testApplicationsAPI(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/applications`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}

export async function testNotificationsAPI(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/notifications`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}

export async function testJobSearch(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/jobs/search?query=test&limit=1`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}

export async function runAllTests(): Promise<{
  applications: boolean;
  notifications: boolean;
  jobSearch: boolean;
}> {
  const [applications, notifications, jobSearch] = await Promise.all([
    testApplicationsAPI(),
    testNotificationsAPI(),
    testJobSearch()
  ]);

  return { applications, notifications, jobSearch };
}
