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
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  const body = await request.json();

  const fullName = String(body.fullName || '').trim();

  const educationLevel = String(body.educationLevel || '').trim();
  const institution = String(body.institution || '').trim();
  const major = String(body.major || '').trim();
  const experience = String(body.experience || '').trim();

  const graduationYearRaw = body.graduationYear;
  const graduationYear =
    graduationYearRaw === '' ||
    graduationYearRaw === null ||
    graduationYearRaw === undefined
      ? null
      : Number(graduationYearRaw);

  if (
    graduationYear !== null &&
    (!Number.isInteger(graduationYear) ||
      graduationYear < 1900 ||
      graduationYear > 2100)
  ) {
    return NextResponse.json(
      { error: 'Tahun kelulusan tidak valid' },
      { status: 400 }
    );
  }

  if (fullName) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: fullName },
    });
  }

  const interestAreas = Array.isArray(body.interestAreas)
    ? body.interestAreas.map(String)
    : [];

  const selfReportedSkills = Array.isArray(body.selfReportedSkills)
    ? body.selfReportedSkills.map(String)
    : [];

  const profile = await prisma.profile.upsert({
    where: { userId: session.user.id },

    create: {
      userId: session.user.id,
      educationLevel,
      institution,
      major,
      graduationYear,
      experience,
      interestAreas,
      selfReportedSkills,
    },

    update: {
      educationLevel,
      institution,
      major,
      graduationYear,
      experience,
      interestAreas,
      selfReportedSkills,
    },
  });

  return NextResponse.json({ profile });
}
