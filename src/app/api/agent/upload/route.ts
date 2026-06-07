import { NextResponse } from "next/server";
import type { SourceFile } from "@/lib/moodbox";
import { processAgentUpload } from "@/lib/server/report-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      uploadToken?: string;
      files?: SourceFile[];
    };

    if (!body.sessionId || !body.uploadToken) {
      return NextResponse.json({ error: "Missing sessionId or uploadToken" }, { status: 400 });
    }

    const result = await processAgentUpload({
      sessionId: body.sessionId,
      uploadToken: body.uploadToken,
      files: Array.isArray(body.files) ? body.files : [],
    });

    return NextResponse.json({
      sessionId: body.sessionId,
      fileCount: result.fileCount,
      reportId: result.reportId,
      report: result.report,
      roleProfile: result.roleProfile,
      personaImageUrl: result.personaImageUrl,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid upload payload" },
      { status: 400 }
    );
  }
}
