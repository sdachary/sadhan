import { NextResponse } from "next/server";
import { searchJobs } from "@/lib/jobs/index";
import { requireAuth, AuthError } from '@/lib/auth/auth';
import { checkRedisRateLimit, getClientIp } from '@/lib/rates/redis-rate-limit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);

    const rl = await checkRedisRateLimit(`jobs-search:ip:${getClientIp(request)}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many search requests. Try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } }
      );
    }

    const { searchParams } = new URL(request.url);
    const keywords = searchParams.get("q") || "";
    const location = searchParams.get("location") || "";
    const sources = searchParams.get("sources") || "all";
    const remote_only = searchParams.get("remote_only") === "true";

    if (!keywords) {
      return NextResponse.json({ error: "Search query required" }, { status: 400 });
    }

    const jobs = await searchJobs({
      keywords,
      location,
      sources: sources === "all" ? ["all"] : sources.split(","),
      remote_only,
    });

    return NextResponse.json({ data: jobs, count: jobs.length });
  } catch (error: any) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error("Jobs search error:", error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
