import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } });
  return NextResponse.json({ profile, user: session.user });
}

export async function PUT(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  const fullName = String(body.fullName || '').trim();
  if (fullName) await prisma.user.update({ where: { id: session.user.id }, data: { name: fullName } });
  const profile = await prisma.profile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      educationLevel: String(body.educationLevel || ''),
      experience: String(body.experience || ''),
      interestAreas: Array.isArray(body.interestAreas) ? body.interestAreas.map(String) : [],
      selfReportedSkills: Array.isArray(body.selfReportedSkills) ? body.selfReportedSkills.map(String) : [],
    },
    update: {
      educationLevel: String(body.educationLevel || ''),
      experience: String(body.experience || ''),
      interestAreas: Array.isArray(body.interestAreas) ? body.interestAreas.map(String) : [],
      selfReportedSkills: Array.isArray(body.selfReportedSkills) ? body.selfReportedSkills.map(String) : [],
    },
  });
  return NextResponse.json({ profile });
}
