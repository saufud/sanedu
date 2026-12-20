'use client';

import { useState } from 'react';
import { MousePointerClick, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import RecommendedMajorsCard from './RecommendedMajorsCard';
import TalentProfileCard from './TalentProfileCard';

const CENTER_X = 240;
const CENTER_Y = 162;
const MAX_RADIUS = 100;
const RING_LEVELS = [0.25, 0.5, 0.75, 1];

// Posisi label terkalibrasi per sudut heksagon agar bebas terpotong di semua ukuran layar
const LABEL_LAYOUT_BY_CODE = {
  R: { anchor: 'middle', dx: 0, dy: -26, rectOffsetX: -48, rectWidth: 96 },
  I: { anchor: 'start', dx: 14, dy: -4, rectOffsetX: 0, rectWidth: 112 },
  A: { anchor: 'start', dx: 14, dy: 4, rectOffsetX: 0, rectWidth: 96 },
  S: { anchor: 'middle', dx: 0, dy: 20, rectOffsetX: -46, rectWidth: 92 },
  E: { anchor: 'end', dx: -14, dy: 4, rectOffsetX: -108, rectWidth: 108 },
  C: { anchor: 'end', dx: -14, dy: -4, rectOffsetX: -112, rectWidth: 112 },
};

function polarToCartesian(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((CENTER_X + radius * Math.cos(rad)).toFixed(2)),
    y: Number((CENTER_Y + radius * Math.sin(rad)).toFixed(2)),
  };
}

function buildPolygonPoints(dimensions, radiiScale) {
  return dimensions
    .map((dim) => {
      const scale =
        typeof radiiScale === 'function' ? radiiScale(dim) : radiiScale;
      const { x, y } = polarToCartesian(dim.angleDeg, MAX_RADIUS * scale);
      return `${x},${y}`;
    })
    .join(' ');
}

export default function RiasecExplorer({
  riasecDimensions,
  scores = [],
  recommendationText = '',
}) {
  const defaultDimension =
    riasecDimensions.find((dim) => dim.isTop) ||
    [...riasecDimensions].sort((a, b) => b.score - a.score)[0];
  const [selectedCode, setSelectedCode] = useState(
    defaultDimension?.code || 'I'
  );

  const selectedDimension =
    riasecDimensions.find((dim) => dim.code === selectedCode) ||
    riasecDimensions[0];

  const vertices = riasecDimensions.map((dim) => {
    const scoreScale = dim.score / 100;
    const point = polarToCartesian(dim.angleDeg, MAX_RADIUS * scoreScale);
    const outer = polarToCartesian(dim.angleDeg, MAX_RADIUS);
    const layout = LABEL_LAYOUT_BY_CODE[dim.code] || LABEL_LAYOUT_BY_CODE.R;

    return {
      ...dim,
      point,
      outer,
      layout,
      labelX: outer.x + layout.dx,
      labelY: outer.y + layout.dy,
    };
  });

  const dataPolygonPoints = buildPolygonPoints(
    riasecDimensions,
    (dim) => dim.score / 100
  );

  const handleVertexKeyDown = (event, code) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedCode(code);
    }
  };

  return (
    <section aria-labelledby="riasec-explorer-title">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Grafik Radar RIASEC Interaktif */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2
                  id="riasec-explorer-title"
                  className="text-lg font-bold tracking-tight text-[#0A1931] sm:text-xl"
                >
                  Peta Minat RIASEC (Holland Code)
                </h2>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                  <MousePointerClick
                    className="size-3.5 text-[#0055CC]"
                    aria-hidden="true"
                  />
                  <span>Klik dimensi untuk melihat rincian skor</span>
                </p>
              </div>

              <span className="inline-flex items-center rounded-full border border-[#0055CC]/15 bg-[#EBF3FF] px-3 py-1 text-xs font-semibold text-[#0055CC]">
                Aktif: {selectedDimension.name} ({selectedDimension.score}%)
              </span>
            </div>

            {/* Grafik Radar SVG Interaktif (Heksagon) */}
            <div className="mt-5">
              <svg
                viewBox="0 0 480 324"
                className="mx-auto h-auto w-full max-w-[520px] select-none"
                role="group"
                aria-label="Grafik radar interaktif enam dimensi minat RIASEC"
              >
                {/* Jaring Heksagon Konsentris */}
                {RING_LEVELS.map((level) => (
                  <polygon
                    key={level}
                    points={buildPolygonPoints(riasecDimensions, level)}
                    fill={level === 1 ? '#FAFAFC' : 'none'}
                    fillOpacity={level === 1 ? '0.65' : undefined}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                ))}

                {/* Garis Sumbu dari Pusat */}
                {vertices.map((axis) => (
                  <line
                    key={`${axis.code}-axis`}
                    x1={CENTER_X}
                    y1={CENTER_Y}
                    x2={axis.outer.x}
                    y2={axis.outer.y}
                    stroke={axis.isTop ? '#BFDBFE' : '#E2E8F0'}
                    strokeWidth={axis.isTop ? '1.35' : '1'}
                  />
                ))}

                {/* Penanda Skala Ringkas pada Sumbu Atas */}
                <text
                  x={CENTER_X + 4}
                  y={CENTER_Y - MAX_RADIUS * 0.5 + 3}
                  fill="#94A3B8"
                  fontSize="9"
                  fontWeight="500"
                >
                  50%
                </text>
                <text
                  x={CENTER_X + 4}
                  y={CENTER_Y - MAX_RADIUS + 10}
                  fill="#94A3B8"
                  fontSize="9"
                  fontWeight="500"
                >
                  100%
                </text>

                {/* Poligon Area Data */}
                <polygon
                  points={dataPolygonPoints}
                  fill="#0055CC"
                  fillOpacity="0.15"
                  stroke="#0055CC"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* 6 Titik & Label Dimensi Interaktif */}
                {vertices.map((axis) => {
                  const isSelected = axis.code === selectedCode;
                  const isTop = Boolean(axis.isTop);
                  return (
                    <g
                      key={axis.code}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      aria-label={`Pilih dimensi ${axis.name}${isTop ? ' (Dominan)' : ''} dengan skor ${axis.score} persen`}
                      onClick={() => setSelectedCode(axis.code)}
                      onKeyDown={(event) =>
                        handleVertexKeyDown(event, axis.code)
                      }
                      className="group cursor-pointer outline-none"
                    >
                      {/* Area sentuh lebar di sekitar titik data */}
                      <circle
                        cx={axis.point.x}
                        cy={axis.point.y}
                        r="18"
                        fill="transparent"
                      />

                      {/* Sorotan halus untuk dimensi is_top */}
                      {isTop && !isSelected && (
                        <circle
                          cx={axis.point.x}
                          cy={axis.point.y}
                          r="9.5"
                          fill="#059669"
                          fillOpacity="0.16"
                          stroke="#059669"
                          strokeWidth="1.25"
                        />
                      )}

                      {/* Highlight Ring untuk Dimensi Terpilih */}
                      {isSelected && (
                        <>
                          <circle
                            cx={axis.point.x}
                            cy={axis.point.y}
                            r="13.5"
                            fill="#0055CC"
                            fillOpacity="0.13"
                          />
                          <circle
                            cx={axis.point.x}
                            cy={axis.point.y}
                            r="9.25"
                            fill="none"
                            stroke="#0055CC"
                            strokeWidth="1.8"
                          />
                        </>
                      )}

                      {/* Titik Data */}
                      <circle
                        cx={axis.point.x}
                        cy={axis.point.y}
                        r={isSelected ? 5.75 : isTop ? 5 : 4.25}
                        fill={
                          isSelected
                            ? '#0055CC'
                            : isTop
                              ? '#059669'
                              : '#64748B'
                        }
                        stroke="#FFFFFF"
                        strokeWidth={isSelected || isTop ? 2.2 : 1.75}
                      />

                      {/* Area klik transparan untuk teks label */}
                      <rect
                        x={axis.labelX + axis.layout.rectOffsetX}
                        y={axis.labelY - 14}
                        width={axis.layout.rectWidth}
                        height="34"
                        rx="6"
                        fill="transparent"
                      />

                      {/* Nama Dimensi */}
                      <text
                        x={axis.labelX}
                        y={axis.labelY}
                        textAnchor={axis.layout.anchor}
                        fill={
                          isSelected
                            ? '#0055CC'
                            : isTop
                              ? '#0A1931'
                              : '#475569'
                        }
                        fontSize="12"
                        fontWeight={isSelected || isTop ? '700' : '600'}
                      >
                        {axis.name}
                      </text>

                      {/* Skor Persentase */}
                      <text
                        x={axis.labelX}
                        y={axis.labelY + 14}
                        textAnchor={axis.layout.anchor}
                        fill={
                          isSelected
                            ? '#0055CC'
                            : isTop
                              ? '#059669'
                              : '#64748B'
                        }
                        fontSize="11.5"
                        fontWeight={isSelected || isTop ? '700' : '500'}
                      >
                        {axis.score}%{isTop ? ' • Utama' : ''}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 6 Tombol Dimensi Interaktif di Bawah Radar */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2.5 flex items-center justify-between text-[11px] text-[#64748B]">
              <span className="font-medium">Pilih Dimensi Minat</span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span
                  aria-hidden="true"
                  className="inline-block size-2 rounded-full bg-[#059669]"
                />
                <span>Dimensi Dominan</span>
              </span>
            </div>

            <div
              role="group"
              aria-label="Pilih dimensi RIASEC"
              className="grid grid-cols-3 gap-2 sm:grid-cols-6"
            >
              {riasecDimensions.map((dim) => {
                const isSelected = dim.code === selectedCode;
                const isTop = Boolean(dim.isTop);
                return (
                  <button
                    key={dim.code}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${dim.name}${isTop ? ' (Dimensi Dominan)' : ''} (${dim.score}%)`}
                    onClick={() => setSelectedCode(dim.code)}
                    className={cn(
                      'relative flex cursor-pointer flex-col items-center justify-center rounded-xl border px-2.5 py-2.5 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]',
                      isSelected
                        ? 'border-[#0055CC] bg-[#0055CC] text-white shadow-xs'
                        : isTop
                          ? 'border-emerald-200 bg-[#ECFDF5]/60 text-[#0A1931] hover:border-[#0055CC]/40 hover:bg-[#EBF3FF]/60'
                          : 'border-slate-200/80 bg-[#FAFAFC] text-[#0A1931] hover:border-[#0055CC]/40 hover:bg-[#EBF3FF]/60'
                    )}
                  >
                    {isTop && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute top-1.5 right-1.5 size-1.5 rounded-full',
                          isSelected ? 'bg-emerald-300' : 'bg-[#059669]'
                        )}
                      />
                    )}
                    <span className="font-mono text-sm leading-none font-bold">
                      {dim.code}
                    </span>
                    <span
                      className={cn(
                        'mt-1 text-[11px] leading-none font-semibold tabular-nums',
                        isSelected
                          ? 'text-blue-100'
                          : isTop
                            ? 'text-[#059669]'
                            : 'text-[#64748B]'
                      )}
                    >
                      {dim.score}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Detail Dimensi Minat Terpilih & Profil Bakat */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Kartu Atas: Detail Dimensi Minat Terpilih (100% dari API) */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {selectedDimension.isTop && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#059669]">
                  <Sparkles className="size-3 shrink-0" aria-hidden="true" />
                  <span>Dimensi Dominan</span>
                </span>
              )}
              <span className="ml-auto font-mono text-xs font-semibold text-[#64748B]">
                Kode {selectedDimension.category || selectedDimension.code}
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <h3 className="text-2xl font-bold tracking-tight text-[#0A1931]">
                {selectedDimension.name}
              </h3>
              <span className="text-3xl font-extrabold tracking-tight text-[#0055CC] tabular-nums">
                {selectedDimension.score}%
              </span>
            </div>

            <p className="mt-1.5 text-sm text-[#64748B]">
              Skor {selectedDimension.rawScore} dari{' '}
              {selectedDimension.maxScore}
            </p>

            {/* Progress Bar Biru #0055CC */}
            <div
              role="progressbar"
              aria-label={`Skor ${selectedDimension.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={selectedDimension.score}
              className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[#EBF3FF]"
            >
              <div
                className="h-full rounded-full bg-[#0055CC] transition-[width] duration-300"
                style={{ width: `${selectedDimension.score}%` }}
              />
            </div>
          </div>

          {/* Kartu Tengah: Profil Bakat (hanya bakat tertinggi) */}
          <TalentProfileCard scores={scores} />

          {/* Kartu Bawah: Ringkasan Kapsul Rekomendasi Jurusan */}
          <RecommendedMajorsCard text={recommendationText} />
        </div>
      </div>
    </section>
  );
}
