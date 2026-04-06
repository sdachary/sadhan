import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const applications = await prisma.application.findMany({
    orderBy: { appliedAt: "desc" },
  });
  return NextResponse.json(applications);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { companyName, jobTitle, jobUrl, status, notes, coverLetter } = body;

  const application = await prisma.application.create({
    data: {
      companyName,
      jobTitle,
      jobUrl,
      status,
      notes,
      coverLetter,
      userId: "default", // TODO: Add auth later
    },
  });

  return NextResponse.json(application);
}
