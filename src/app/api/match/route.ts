import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { type Identity, type MatchMode, type MoodReport } from "@/lib/moodbox";
import { identitySessionCookie } from "@/lib/server/auth-cookies";
import { createMoodboxMatch } from "@/lib/server/match-service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identity?: Identity;
      report?: MoodReport;
      mode?: MatchMode;
      boundaries?: { acceptSameGender?: boolean; acceptOppositeGender?: boolean };
      beautify?: boolean;
    };

    const cookieStore = await cookies();
    const match = await createMoodboxMatch({
      identity: body.identity,
      report: body.report,
      mode: body.mode,
      boundaries: body.boundaries,
      beautify: body.beautify,
      sessionId: cookieStore.get(identitySessionCookie)?.value,
    });

    return NextResponse.json({ match });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to match" },
      { status: 400 }
    );
  }
}
