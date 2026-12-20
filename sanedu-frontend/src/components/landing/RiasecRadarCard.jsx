import { badgeVariants } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const RIASEC_AXES = [
  {
    label: 'Realistic (45%)',
    score: 0.45,
    angleDeg: -90,
    highlight: false,
    anchor: 'middle',
    dx: 0,
    dy: -12,
  },
  {
    label: 'Investigative (92%)',
    score: 0.92,
    angleDeg: -30,
    highlight: true,
    anchor: 'start',
    dx: 9,
    dy: 2,
  },
  {
    label: 'Artistic (85%)',
    score: 0.85,
    angleDeg: 30,
    highlight: true,
    anchor: 'start',
    dx: 9,
    dy: 5,
  },
  {
    label: 'Social (75%)',
    score: 0.75,
    angleDeg: 90,
    highlight: false,
    anchor: 'middle',
    dx: 0,
    dy: 15,
  },
  {
    label: 'Enterprising (58%)',
    score: 0.58,
    angleDeg: 150,
    highlight: false,
    anchor: 'end',
    dx: -9,
    dy: 5,
  },
  {
    label: 'Conventional (62%)',
    score: 0.62,
    angleDeg: 210,
    highlight: false,
    anchor: 'end',
    dx: -9,
    dy: 2,
  },
];

const CENTER_X = 170;
const CENTER_Y = 87;
const MAX_RADIUS = 45;
const RING_LEVELS = [0.34, 0.67, 1];

function polarToCartesian(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((CENTER_X + radius * Math.cos(rad)).toFixed(2)),
    y: Number((CENTER_Y + radius * Math.sin(rad)).toFixed(2)),
  };
}

function buildPolygonPoints(radiiScale) {
  return RIASEC_AXES.map((axis, idx) => {
    const scale =
      typeof radiiScale === 'function' ? radiiScale(axis, idx) : radiiScale;
    const { x, y } = polarToCartesian(axis.angleDeg, MAX_RADIUS * scale);
    return `${x},${y}`;
  }).join(' ');
}

export default function RiasecRadarCard({ className, id }) {
  const dataVertices = RIASEC_AXES.map((axis) => ({
    ...axis,
    point: polarToCartesian(axis.angleDeg, MAX_RADIUS * axis.score),
    outer: polarToCartesian(axis.angleDeg, MAX_RADIUS),
  }));

  const dataPolygon = buildPolygonPoints((axis) => axis.score);

  return (
    <Card
      id={id}
      className={cn(
        'gap-0 rounded-2xl bg-white/95 p-3.5 shadow-[0_18px_40px_-12px_rgba(10,25,49,0.12)] ring-1 ring-slate-200/80 backdrop-blur-xs transition-all duration-300',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[9px] font-bold tracking-widest text-[#0055CC] uppercase">
            KODE HOLLAND CODE
          </p>
          <h2 className="mt-0.5 text-sm font-bold text-[#0A1931]">
            Peta Minat RIASEC
          </h2>
        </div>

        <span
          className={cn(
            badgeVariants({ variant: 'outline' }),
            'h-auto shrink-0 rounded-full border-[#0055CC]/15 bg-[#EBF3FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#0055CC]'
          )}
        >
          I: 92% • A: 85%
        </span>
      </div>

      <div className="mt-1 w-full sm:my-auto lg:my-0 lg:mt-1">
        <svg
          viewBox="0 0 340 172"
          className="h-auto w-full"
          role="img"
          aria-label="Grafik radar peta minat RIASEC: Investigative 92%, Artistic 85%, Social 75%, Conventional 62%, Enterprising 58%, Realistic 45%"
        >
          <defs>
            <linearGradient
              id="riasec-radar-fill"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#0055CC" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0070F3" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Concentric grid hexagons */}
          {RING_LEVELS.map((level) => (
            <polygon
              key={level}
              points={buildPolygonPoints(level)}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          ))}

          {/* Axis lines */}
          {dataVertices.map((axis) => (
            <line
              key={axis.label}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={axis.outer.x}
              y2={axis.outer.y}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          ))}

          {/* Data polygon */}
          <polygon
            points={dataPolygon}
            fill="url(#riasec-radar-fill)"
            stroke="#0055CC"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Data vertex dots */}
          {dataVertices.map((axis) => (
            <circle
              key={`${axis.label}-dot`}
              cx={axis.point.x}
              cy={axis.point.y}
              r="3.2"
              fill={axis.highlight ? '#0070F3' : '#0055CC'}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}

          {/* Axis labels */}
          {dataVertices.map((axis) => (
            <text
              key={`${axis.label}-text`}
              x={axis.outer.x + axis.dx}
              y={axis.outer.y + axis.dy}
              textAnchor={axis.anchor}
              fill={axis.highlight ? '#0055CC' : '#64748B'}
              fontSize="9.5"
              fontWeight={axis.highlight ? '700' : '500'}
            >
              {axis.label}
            </text>
          ))}
        </svg>
      </div>
    </Card>
  );
}
