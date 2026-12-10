
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
} from 'lucide-react';

type AssessmentOption = {
  id: string;
  label: string;
  order: number;
};

type AssessmentQuestion = {
  id: string;
  prompt: string;
  order: number;
  competency: {
    name: string;
  };
  options: AssessmentOption[];
};

type AssessmentCase = {
  id: string;
  title: string;
  field: string;
  description: string;
  questions: AssessmentQuestion[];
};

type QuestionItem = {
  assessmentCase: AssessmentCase;
  question: AssessmentQuestion;
};

// Tipe hasil assessment dari backend
type AssessmentResult = {
  id: string;
  score: number;
  completedAt: string;
  evidence: {
    id: string;
    score: number;
    context: string;
    competency: {
      name: string;
    };
  }[];
};

type AssessmentApiResponse = {
  error?: string;
  message?: string;
  attempt?: AssessmentResult;
};

export default function Assessment() {
  const [cases, setCases] = useState<AssessmentCase[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [done, setDone] = useState(false);

  const [result, setResult] = useState<AssessmentResult | null>(null);

  // Mengambil data assessment dari API
  async function fetchAssessmentCases() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/assessment/cases');

      if (response.status === 401) {
        throw new Error('Silakan login terlebih dahulu.');
      }

      if (!response.ok) {
        throw new Error('Gagal mengambil data assessment.');
      }

      const data = await response.json();

      const assessmentCases: AssessmentCase[] =
        data.assessmentCases;

      if (!assessmentCases.length) {
        throw new Error(
          'Belum ada studi kasus assessment yang tersedia.'
        );
      }

      const flattenedQuestions: QuestionItem[] =
        assessmentCases.flatMap((assessmentCase) =>
          assessmentCase.questions.map((question) => ({
            assessmentCase,
            question,
          }))
        );

      if (!flattenedQuestions.length) {
        throw new Error(
          'Belum ada pertanyaan assessment yang tersedia.'
        );
      }

      setCases(assessmentCases);
      setQuestions(flattenedQuestions);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat mengambil data.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAssessmentCases();
  }, []);

  const current = questions[step];

  // Mengirim jawaban dan menyimpan hasil assessment
  async function finishAssessment() {
    if (saving) return;

    // Pastikan seluruh pertanyaan sudah dijawab
    const allAnswered = questions.every(
      ({ question }) => Boolean(answers[question.id])
    );

    if (!allAnswered) {
      setSaveError(
        'Pastikan semua pertanyaan sudah dijawab.'
      );
      return;
    }

    try {
      setSaving(true);
      setSaveError('');

      // Format jawaban yang dikirim ke backend
      const submittedAnswers = questions.map(({ question }) => ({
        questionId: question.id,
        optionId: answers[question.id],
      }));

      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          answers: submittedAnswers,
        }),
      });

      const data: AssessmentApiResponse =
        await response.json();

      if (response.status === 401) {
        throw new Error(
          'Sesi login tidak ditemukan. Silakan login kembali.'
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || 'Gagal menyimpan hasil assessment.'
        );
      }

      if (!data.attempt) {
        throw new Error(
          'Hasil assessment tidak ditemukan dari respons server.'
        );
      }

      // Simpan hasil dari backend ke state
      setResult(data.attempt);

      // Tampilkan halaman hasil
      setDone(true);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan assessment.'
      );
    } finally {
      setSaving(false);
    }
  }

  // Navigasi pertanyaan berikutnya
  function next() {
    if (!current || !answers[current.question.id] || saving) {
      return;
    }

    if (step < questions.length - 1) {
      setStep((previous) => previous + 1);
    } else {
      finishAssessment();
    }
  }

  // Navigasi pertanyaan sebelumnya
  function previous() {
    if (step > 0 && !saving) {
      setStep((previous) => previous - 1);
    }
  }

  // Tampilan loading
  if (loading) {
    return (
      <AppShell>
        <div
          className="panel"
          style={{ textAlign: 'center', padding: 40 }}
        >
          <p>Loading assessment...</p>
        </div>
      </AppShell>
    );
  }

  // Tampilan error saat mengambil data
  if (error) {
    return (
      <AppShell>
        <div
          className="panel"
          style={{
            maxWidth: 650,
            margin: 'auto',
            padding: 35,
          }}
        >
          <h2>Assessment tidak dapat dimuat</h2>
          <p className="muted">{error}</p>

          <button
            className="btn-primary"
            onClick={fetchAssessmentCases}
          >
            Coba lagi
          </button>
        </div>
      </AppShell>
    );
  }

  // Tampilan hasil setelah assessment berhasil disimpan
  if (done && result) {
    return (
      <AppShell>
        <div className="page-heading">
          <div>
            <span className="eyebrow">
              ASSESSMENT COMPLETED
            </span>

            <h1>You've taken a meaningful step.</h1>

            <p>
              Hasil assessment berhasil diproses dan disimpan.
            </p>
          </div>
        </div>

        <div
          className="panel"
          style={{
            maxWidth: 750,
            margin: 'auto',
            textAlign: 'center',
            padding: 40,
          }}
        >
          <CheckCircle2 size={42} color="#16a89a" />

          <h2 style={{ fontFamily: 'Manrope' }}>
            Your assessment is complete!
          </h2>

          <p className="muted">
            Berikut adalah hasil awal dari assessment kompetensimu.
          </p>

          {/* Skor keseluruhan */}
          <div
            style={{
              margin: '30px auto',
              padding: 25,
              background: 'var(--surface-secondary, #f5f7f8)',
              borderRadius: 14,
              maxWidth: 300,
            }}
          >
            <span className="muted">
              Overall assessment score
            </span>

            <h1
              style={{
                fontSize: 48,
                margin: '10px 0',
                fontFamily: 'Manrope',
              }}
            >
              {result.score}
              <span style={{ fontSize: 20 }}>/100</span>
            </h1>
          </div>

          {/* Skor masing-masing kompetensi */}
          <div style={{ textAlign: 'left', marginTop: 30 }}>
            <h3 style={{ fontFamily: 'Manrope' }}>
              Competency results
            </h3>

            {result.evidence.map((item) => (
              <div
                key={item.id}
                className="career-item"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 15,
                }}
              >
                <div>
                  <b>{item.competency.name}</b>
                  <small>{item.context}</small>
                </div>

                <strong style={{ whiteSpace: 'nowrap' }}>
                  {item.score}/100
                </strong>
              </div>
            ))}
          </div>

          <div className="notice" style={{ textAlign: 'left' }}>
            Hasil ini merupakan gambaran awal kompetensi berdasarkan
            jawaban pada assessment. Hasil belum menjadi ukuran
            kemampuan profesional atau keputusan kelayakan kerja.
          </div>

          <Link
            className="btn-primary"
            href="/dashboard"
            style={{ marginTop: 25 }}
          >
            Back to dashboard <ArrowRight size={15} />
          </Link>
        </div>
      </AppShell>
    );
  }

  if (!current) return null;

  const { assessmentCase, question } = current;

  const answeredCount = questions.filter(
    ({ question: item }) => Boolean(answers[item.id])
  ).length;

  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            WORK-INSPIRED SIMULATION
          </span>

          <h1>Competency assessment</h1>

          <p>
            Think through each situation and choose the response
            you consider most effective.
          </p>
        </div>

        <div className="date-chip">
          <Clock3
            size={13}
            style={{
              display: 'inline',
              marginRight: 6,
            }}
          />
          About 8–10 min
        </div>
      </div>

      <div className="assessment-layout">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>{assessmentCase.title}</h3>
              <p>Choose one response for each question</p>
            </div>

            <span className="question-number">
              {String(step + 1).padStart(2, '0')} /{' '}
              {String(questions.length).padStart(2, '0')}
            </span>
          </div>

          <div
            className="track"
            style={{
              height: 5,
              marginBottom: 27,
            }}
          >
            <div
              className="fill"
              style={{
                width: `${
                  ((step + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>

          <span className="question-number">
            {assessmentCase.field.toUpperCase()}
          </span>

          <h2 className="question-title">
            {assessmentCase.description}
          </h2>

          <p className="question-desc">
            {question.prompt}
          </p>

          <h3
            style={{
              font: '700 13px Manrope',
              marginTop: 25,
            }}
          >
            Select your response
          </h3>

          {question.options.map((option) => (
            <label className="option" key={option.id}>
              <input
                type="radio"
                name={`question-${question.id}`}
                checked={answers[question.id] === option.id}
                disabled={saving}
                onChange={() =>
                  setAnswers((previous) => ({
                    ...previous,
                    [question.id]: option.id,
                  }))
                }
              />

              <span>{option.label}</span>
            </label>
          ))}

          {/* Error saat menyimpan */}
          {saveError && (
            <div
              className="notice"
              role="alert"
              style={{ marginTop: 20 }}
            >
              {saveError}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 25,
              gap: 10,
            }}
          >
            <button
              className="btn-secondary"
              disabled={step === 0 || saving}
              onClick={previous}
            >
              <ArrowLeft
                size={14}
                style={{
                  display: 'inline',
                  marginRight: 5,
                }}
              />
              Previous
            </button>

            <button
              className="btn-primary"
              disabled={!answers[question.id] || saving}
              onClick={next}
            >
              {saving
                ? 'Saving assessment...'
                : step === questions.length - 1
                  ? 'Complete assessment'
                  : 'Next question'}

              {!saving && <ArrowRight size={14} />}
            </button>
          </div>
        </section>

        {/* Sidebar progress */}
        <aside className="panel">
          <h3
            style={{
              font: '700 14px Manrope',
              margin: '0 0 8px',
            }}
          >
            Assessment progress
          </h3>

          <p className="muted">
            Your assessment covers several work-related competencies.
          </p>

          <div className="career-item">
            <div className="career-symbol">
              {answeredCount}
            </div>

            <div>
              <b>Questions answered</b>
              <small>
                {answeredCount} of {questions.length} questions
              </small>
            </div>
          </div>

          {cases.map((item, index) => (
            <div className="career-item" key={item.id}>
              <div className="career-symbol">
                {index + 1}
              </div>

              <div>
                <b>{item.title}</b>
                <small>
                  {item.questions.length} questions
                </small>
              </div>
            </div>
          ))}

          <div className="notice">
            This assessment is a prototype for competency exploration.
            It is not a validated psychometric test or a hiring assessment.
          </div>
        </aside>
      </div>
    </AppShell>
  );
}