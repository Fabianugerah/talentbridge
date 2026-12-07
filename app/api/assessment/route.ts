import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const attempts = await prisma.assessmentAttempt.findMany({ where: { userId: session.user.id }, orderBy: { completedAt: 'desc' }, take: 20 });
  return NextResponse.json({ attempts });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  const score = Math.max(0, Math.min(100, Math.round(Number(body.score) || 0)));
  const attempt = await prisma.assessmentAttempt.create({
    data: {
      userId: session.user.id,
      assessmentType: String(body.assessmentType || 'cross_context_demo'),
      answers: Array.isArray(body.answers) ? body.answers : [],
      score,
      completedAt: new Date(),
    },
  });
  return NextResponse.json({ attempt }, { status: 201 });
}
