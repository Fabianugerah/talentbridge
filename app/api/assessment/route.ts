
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type SubmittedAnswer = {
  questionId: string;
  optionId: string;
};

type ValidatedAnswer = {
  questionId: string;
  question: string;
  optionId: string;
  rawScore: number;
  competencyId: string;
  competencyName: string;
  caseTitle: string;
};

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const attempts = await prisma.assessmentAttempt.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        completedAt: 'desc',
      },
      take: 20,
      include: {
        evidence: {
          include: {
            competency: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ attempts });
  } catch (error) {
    console.error('Failed to fetch assessment history:', error);

    return NextResponse.json(
      { error: 'Failed to fetch assessment history' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== 'object' ||
      body === null ||
      !('answers' in body) ||
      !Array.isArray(body.answers) ||
      body.answers.length === 0
    ) {
      return NextResponse.json(
        { error: 'Assessment answers are required.' },
        { status: 400 }
      );
    }

    const answers: SubmittedAnswer[] = [];

    for (const item of body.answers) {
      if (typeof item !== 'object' || item === null) {
        return NextResponse.json(
          { error: 'Invalid answer format.' },
          { status: 400 }
        );
      }

      const answer = item as Record<string, unknown>;

      if (
        typeof answer.questionId !== 'string' ||
        typeof answer.optionId !== 'string' ||
        answer.questionId.trim().length === 0 ||
        answer.optionId.trim().length === 0
      ) {
        return NextResponse.json(
          { error: 'Invalid answer format.' },
          { status: 400 }
        );
      }

      answers.push({
        questionId: answer.questionId,
        optionId: answer.optionId,
      });
    }

    const questionIds = answers.map(
      (answer) => answer.questionId
    );

    if (new Set(questionIds).size !== questionIds.length) {
      return NextResponse.json(
        { error: 'Duplicate question answers are not allowed.' },
        { status: 400 }
      );
    }

    const assessmentCases = await prisma.assessmentCase.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        title: true,
        questions: {
          select: {
            id: true,
            prompt: true,
            competencyId: true,
            competency: {
              select: {
                name: true,
              },
            },
            options: {
              select: {
                id: true,
                score: true,
              },
            },
          },
        },
      },
    });

    const allQuestions = assessmentCases.flatMap((item) =>
      item.questions.map((question) => ({
        ...question,
        caseTitle: item.title,
      }))
    );

    if (allQuestions.length === 0) {
      return NextResponse.json(
        { error: 'No active assessment questions found.' },
        { status: 400 }
      );
    }

    if (answers.length !== allQuestions.length) {
      return NextResponse.json(
        { error: 'Please answer all assessment questions.' },
        { status: 400 }
      );
    }

    const questionMap = new Map(
      allQuestions.map((question) => [
        question.id,
        question,
      ])
    );

    const validatedAnswers: ValidatedAnswer[] = [];

    for (const answer of answers) {
      const question = questionMap.get(answer.questionId);

      if (!question) {
        return NextResponse.json(
          { error: 'Invalid assessment question.' },
          { status: 400 }
        );
      }

      const selectedOption = question.options.find(
        (option) => option.id === answer.optionId
      );

      if (!selectedOption) {
        return NextResponse.json(
          { error: 'Invalid answer option.' },
          { status: 400 }
        );
      }

      validatedAnswers.push({
        questionId: question.id,
        question: question.prompt,
        optionId: selectedOption.id,
        rawScore: selectedOption.score,
        competencyId: question.competencyId,
        competencyName: question.competency.name,
        caseTitle: question.caseTitle,
      });
    }

    const totalRawScore = validatedAnswers.reduce(
      (total, answer) => total + answer.rawScore,
      0
    );

    const averageRawScore =
      totalRawScore / validatedAnswers.length;

    const overallScore = Math.round(
      ((averageRawScore - 1) / 3) * 100
    );

    const competencyGroups = new Map<
      string,
      {
        name: string;
        scores: number[];
        contexts: string[];
      }
    >();

    for (const answer of validatedAnswers) {
      const existing = competencyGroups.get(
        answer.competencyId
      );

      if (existing) {
        existing.scores.push(answer.rawScore);

        if (!existing.contexts.includes(answer.caseTitle)) {
          existing.contexts.push(answer.caseTitle);
        }
      } else {
        competencyGroups.set(answer.competencyId, {
          name: answer.competencyName,
          scores: [answer.rawScore],
          contexts: [answer.caseTitle],
        });
      }
    }

    const evidenceData = Array.from(
      competencyGroups.entries()
    ).map(([competencyId, group]) => {
      const averageScore =
        group.scores.reduce(
          (total, score) => total + score,
          0
        ) / group.scores.length;

      const normalizedScore = Math.round(
        ((averageScore - 1) / 3) * 100
      );

      return {
        userId: session.user.id,
        competencyId,
        score: normalizedScore,
        context: `Assessment: ${group.contexts.join(', ')}`,
      };
    });

    const attempt = await prisma.$transaction(async (tx) => {
      return tx.assessmentAttempt.create({
        data: {
          userId: session.user.id,
          assessmentType: 'competency_assessment',
          answers: validatedAnswers.map((answer) => ({
            questionId: answer.questionId,
            optionId: answer.optionId,
          })),
          score: overallScore,
          evidence: {
            create: evidenceData,
          },
        },
        include: {
          evidence: {
            include: {
              competency: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: 'Assessment completed successfully.',
        attempt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to save assessment:', error);

    return NextResponse.json(
      { error: 'Failed to save assessment.' },
      { status: 500 }
    );
  }
}