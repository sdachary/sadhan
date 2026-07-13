import { NextResponse } from "next/server";
import { searchJobs } from "@/lib/jobs/index";
export const runtime = "edge";

export async function GET(request: Request) {
  try {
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
    console.error("Jobs search error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
