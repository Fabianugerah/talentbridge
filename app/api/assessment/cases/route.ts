
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // 1. Periksa sesi login pengguna
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Ambil semua studi kasus yang aktif
    const assessmentCases = await prisma.assessmentCase.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        title: 'asc',
      },
      select: {
        id: true,
        title: true,
        field: true,
        description: true,

        // 3. Ambil pertanyaan berdasarkan urutan
        questions: {
          orderBy: {
            order: 'asc',
          },
          select: {
            id: true,
            prompt: true,
            order: true,

            competency: {
              select: {
                name: true,
              },
            },

            // 4. Ambil pilihan jawaban
            options: {
              orderBy: {
                order: 'asc',
              },
              select: {
                id: true,
                label: true,
                order: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      assessmentCases,
    });
  } catch (error) {
    console.error('Failed to fetch assessment cases:', error);

    return NextResponse.json(
      { error: 'Failed to fetch assessment cases' },
      { status: 500 }
    );
  }
}