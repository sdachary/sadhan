import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, jobUrl, companyName, jobTitle } = body;

    const careerOpsPath = path.join(process.cwd(), "career-ops");

    return new Promise<NextResponse>((resolve) => {
      let command: string;
      let args: string[];

      switch (action) {
        case "evaluate":
          command = "npx";
          args = ["claude", "-p", `--print ${jobUrl}`];
          break;
        case "generate-pdf":
          command = "node";
          args = ["generate-pdf.mjs", "--company", companyName, "--title", jobTitle];
          break;
        case "scan":
          command = "npx";
          args = ["claude", "-p", "--print /career-ops scan"];
          break;
        default:
          resolve(NextResponse.json({ error: "Invalid action" }, { status: 400 }));
          return;
      }

      const proc = spawn(command, args, {
        cwd: careerOpsPath,
        shell: true,
      });

      let output = "";
      let errorOutput = "";

      proc.stdout.on("data", (data) => {
        output += data.toString();
      });

      proc.stderr.on("data", (data) => {
        errorOutput += data.toString();
      });

      proc.on("close", (code) => {
        if (code === 0) {
          resolve(NextResponse.json({ success: true, output }));
        } else {
          resolve(NextResponse.json({ success: false, error: errorOutput }, { status: 500 }));
        }
      });

      proc.on("error", (err) => {
        resolve(NextResponse.json({ success: false, error: err.message }, { status: 500 }));
      });
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to run career-ops" }, { status: 500 });
  }
}
