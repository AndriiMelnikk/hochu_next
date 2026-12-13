import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Яка версія фронтенду зараз працює (задається під час збірки Docker-образу) */
export function GET() {
  return NextResponse.json({
    service: 'web',
    version: process.env.APP_VERSION || 'dev',
    commit: process.env.APP_COMMIT || null,
    builtAt: process.env.APP_BUILT_AT || null,
  });
}
