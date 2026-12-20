'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ListChecks,
  Lock,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const LIKERT_SCALE = [1, 2, 3, 4, 5];

function TwoStageProgressStepper({ steps }) {
  return (
    <div
      aria-label="Stepper 2 tahapan asesmen"
      className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs sm:px-6"
    >
      <ol className="flex items-center justify-between gap-3 sm:gap-5">
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isActive = step.status === 'active';
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.id}
              className={cn(
                'flex items-center gap-3',
                !isLast && 'min-w-0 flex-1'
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all',
                  isCompleted &&
                    'bg-emerald-500 text-white ring-4 ring-emerald-50',
                  isActive &&
                    'bg-[#0055CC] text-white shadow-sm ring-4 shadow-[#0055CC]/20 ring-[#EBF3FF]',
                  !isCompleted &&
                    !isActive &&
                    'border border-[#0055CC]/25 bg-[#EBF3FF] text-[#0055CC]'
                )}
              >
                {isCompleted ? (
                  <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  step.stepNumber
                )}
              </span>

              <div className="min-w-0">
                <p
                  className={cn(
                    'truncate text-xs font-bold sm:text-sm',
                    isCompleted || isActive
                      ? 'text-[#0A1931]'
                      : 'text-[#64748B]'
                  )}
                >
                  {step.badgeLabel}:{' '}
                  {step.stepNumber === 1 ? 'Tes Bakat' : 'Tes Minat'}
                </p>
                <p className="hidden truncate text-[11px] text-[#64748B] sm:block">
                  {isCompleted
                    ? 'Selesai'
                    : isActive
                      ? 'Tahap Aktif'
                      : 'Siap Dikerjakan'}
                </p>
              </div>

              {!isLast && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'mx-2 h-0.5 flex-1 rounded-full sm:mx-4',
                    isCompleted ? 'bg-emerald-400' : 'bg-slate-200'
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ResultStatusBanner({ status, released }) {
  // Saat hasil sudah dirilis, banner fokus utama sudah ditampilkan di bagian paling atas dashboard.
  // Saat in_progress, sembunyikan banner hasil akhir sesuai kontrak API v0.2.
  if (released || status === 'in_progress') {
    return null;
  }

  // Status scored/reviewed & released === false: Banner status tinjauan konsultan
  if (status === 'scored' || status === 'reviewed') {
    return (
      <section
        aria-labelledby="result-status-banner-title"
        className="rounded-3xl border border-[#0055CC]/20 bg-[#EBF3FF]/80 p-6 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#0055CC]/15 bg-white text-[#0055CC] shadow-2xs">
              <Clock className="size-5" aria-hidden="true" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50 px-3 py-0.5 text-[11px] font-semibold text-amber-700">
                Dalam Tinjauan Konsultan
              </span>
              <h2
                id="result-status-banner-title"
                className="mt-2 text-lg leading-snug font-bold tracking-tight text-[#0A1931] sm:text-xl"
              >
                Jawaban Terkirim — Hasil Sedang Ditinjau Konsultan
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
                Seluruh jawabanmu telah diterima. Konsultan sedang memeriksa
                hasil pemetaanmu sebelum laporan resmi dirilis.
              </p>
            </div>
          </div>

          <Link
            href="/hasil"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#0055CC] px-5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition-all duration-150 hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
          >
            <span>Cek Status Hasil</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    );
  }

  return null;
}

function LikertScaleMiniPreview() {
  const [selectedScore, setSelectedScore] = useState(5);

  return (
    <div className="mt-6 rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-4">
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#64748B]">
        <span>Contoh Skala 1–5</span>
        <span className="rounded-full bg-[#EBF3FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#0055CC]">
          Pilihan: {selectedScore}
        </span>
      </div>

      <div
        role="group"
        aria-label="Ilustrasi skala penilaian 1 sampai 5"
        className="mt-3 grid grid-cols-5 gap-2"
      >
        {LIKERT_SCALE.map((score) => {
          const isHighlighted = selectedScore === score;
          return (
            <button
              key={score}
              type="button"
              aria-pressed={isHighlighted}
              onClick={() => setSelectedScore(score)}
              className={cn(
                'flex h-9 cursor-pointer items-center justify-center rounded-lg text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                isHighlighted
                  ? 'bg-[#0055CC] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-[#64748B] hover:border-[#0055CC]/35 hover:text-[#0A1931]'
              )}
            >
              {score}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#64748B]">
        <span>Sangat Tidak Setuju</span>
        <span className="font-semibold text-[#0055CC]">Sangat Setuju</span>
      </div>
    </div>
  );
}

function InterestToggleMiniPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 rounded-2xl border border-slate-200/70 bg-[#FAFAFC] p-4"
    >
      <p className="text-[11px] font-medium text-[#64748B]">
        Pratinjau Pilihan Cepat
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#0055CC]/25 bg-[#EBF3FF]/80 px-3 text-xs font-semibold text-[#0055CC]">
          <ThumbsUp className="size-3.5" />
          Suka
        </div>
        <div className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#64748B]">
          <ThumbsDown className="size-3.5" />
          Tidak Suka
        </div>
      </div>
    </div>
  );
}

function AssessmentStageCard({ step, isSubmitted, onStartStep }) {
  const isLocked = step.status === 'locked';
  const isCompleted = step.status === 'completed';
  const isActive = step.status === 'active';
  const metaIcons = [ListChecks, SlidersHorizontal];

  return (
    <article
      className={cn(
        'flex h-full flex-col justify-between rounded-3xl border bg-white p-7 shadow-2xs transition-all sm:p-8',
        isActive
          ? 'border-[#0055CC]/35 ring-1 ring-[#0055CC]/10 hover:shadow-md hover:shadow-blue-950/5'
          : isCompleted
            ? 'border-emerald-200/90'
            : isLocked
              ? 'border-slate-200/80 opacity-85'
              : 'border-slate-200/80 hover:border-[#0055CC]/30 hover:shadow-md hover:shadow-slate-900/5'
      )}
    >
      <div className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide',
              isCompleted
                ? 'bg-emerald-50 text-emerald-700'
                : isLocked
                  ? 'bg-slate-100 text-[#64748B]'
                  : 'bg-[#EBF3FF] text-[#0055CC]'
            )}
          >
            {step.badgeLabel}
          </span>

          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Selesai
            </span>
          ) : isLocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#FAFAFC] px-3 py-1 text-xs font-medium text-[#64748B]">
              <Lock className="size-3.5 text-[#64748B]" aria-hidden="true" />
              {step.statusLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0055CC]/15 bg-[#EBF3FF]/70 px-3 py-1 text-xs font-semibold text-[#0055CC]">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#0055CC]"
              />
              {step.statusLabel}
            </span>
          )}
        </div>

        <h2 className="mt-5 text-xl font-bold tracking-tight text-[#0A1931]">
          {step.title}
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(step.metaItems || []).map((meta, idx) => {
            const Icon = metaIcons[idx] || ListChecks;
            return (
              <span
                key={meta}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-[#FAFAFC] px-3 py-1 text-xs font-medium text-[#64748B]"
              >
                <Icon className="size-3.5 text-[#0055CC]" aria-hidden="true" />
                {meta}
              </span>
            );
          })}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
          {step.description}
        </p>

        <div className="mt-auto">
          {step.previewType === 'likert' && <LikertScaleMiniPreview />}
          {step.previewType === 'interest-toggle' && (
            <InterestToggleMiniPreview />
          )}

          {isSubmitted ? (
            <div className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              <span>Jawaban Tahap Ini Tersimpan</span>
            </div>
          ) : isLocked ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="mt-6 inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-slate-100 px-4 text-sm font-semibold text-slate-400"
            >
              <Lock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{step.ctaLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartStep(step)}
              className={cn(
                'group mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                isCompleted
                  ? 'border border-slate-200 bg-white text-[#0A1931] hover:border-[#0055CC]/35 hover:bg-[#EBF3FF]/50 hover:text-[#0055CC]'
                  : 'bg-[#0055CC] text-white shadow-xs hover:bg-[#003F99]'
              )}
            >
              <span>{isCompleted ? 'Tinjau Ulang Tahap' : step.ctaLabel}</span>
              <ArrowRight
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function AssessmentRoadmap({
  assessmentSteps,
  onStartStep,
  status = 'in_progress',
  submitted = false,
  released = false,
}) {
  const twoSteps = assessmentSteps.slice(0, 2);

  return (
    <section aria-label="Peta perjalanan tes" className="space-y-6">
      <TwoStageProgressStepper steps={twoSteps} />

      <ResultStatusBanner status={status} released={released} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {twoSteps.map((step) => (
          <AssessmentStageCard
            key={step.id}
            step={step}
            isSubmitted={submitted || released}
            onStartStep={onStartStep}
          />
        ))}
      </div>
    </section>
  );
}
