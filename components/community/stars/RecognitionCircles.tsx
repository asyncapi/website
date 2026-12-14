import React from 'react';

const MAX_DRAWN = 6;
const CENTER = { x: 200, y: 230 };
const PHOTO_RADIUS = 70;
const VIEW = { width: 400, height: 460 };

const DOTS: Array<[number, number, number]> = [
  [42, 36, 3],
  [78, 78, 2],
  [330, 42, 4],
  [362, 110, 2.5],
  [36, 168, 2],
  [368, 200, 3],
  [48, 340, 3],
  [352, 390, 2.5],
  [120, 420, 2],
  [300, 430, 3]
];

type OrbitCircle = {
  label: string;
  cx: number;
  cy: number;
  radius: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type RecognitionCirclesProps = Readonly<{
  labels: string[];
  layout: 'constellation' | 'row';
}>;

/**
 * @description Places recognition labels on a ring around the portrait.
 */
function orbitCircles(labels: string[]): OrbitCircle[] {
  const start = -Math.PI / 2;

  return labels.map((label, index) => {
    const angle = start + (index * 2 * Math.PI) / labels.length;
    const radius = label.length > 6 ? 40 : 30;
    const orbit = PHOTO_RADIUS + radius + 36;
    const cx = CENTER.x + Math.cos(angle) * orbit;
    const cy = CENTER.y + Math.sin(angle) * orbit;
    const distance = Math.hypot(cx - CENTER.x, cy - CENTER.y) || 1;
    const unitX = (cx - CENTER.x) / distance;
    const unitY = (cy - CENTER.y) / distance;

    return {
      label,
      cx,
      cy,
      radius,
      x1: CENTER.x + unitX * (PHOTO_RADIUS + 6),
      y1: CENTER.y + unitY * (PHOTO_RADIUS + 6),
      x2: cx - unitX * (radius + 2),
      y2: cy - unitY * (radius + 2)
    };
  });
}

/**
 * @description Recognition labels. The constellation sits around the photo. An empty list renders nothing.
 */
export default function RecognitionCircles({ labels, layout }: RecognitionCirclesProps) {
  const drawn = labels.slice(0, MAX_DRAWN);
  const extra = labels.slice(MAX_DRAWN);

  if (drawn.length === 0) {
    return null;
  }

  if (layout === 'row') {
    return (
      <ul className='flex flex-wrap justify-center gap-2' data-testid='RecognitionCircles-row'>
        {drawn.map((label) => (
          <li
            key={label}
            className='rounded-full bg-primary-100 px-3 py-1 text-sm font-medium text-primary-700 dark:bg-primary-500/20 dark:text-primary-200'
          >
            {label}
          </li>
        ))}
      </ul>
    );
  }

  const circles = orbitCircles(drawn);

  return (
    <div data-testid='RecognitionCircles-constellation'>
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className='h-auto w-full'
        role='img'
        aria-label={drawn.join(', ')}
      >
        <g aria-hidden='true' className='text-primary-300 dark:text-primary-400/70' fill='currentColor'>
          {DOTS.map(([x, y, radius]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={radius} opacity='0.55' />
          ))}
        </g>
        <g
          aria-hidden='true'
          stroke='currentColor'
          className='text-primary-300 dark:text-primary-400'
          strokeWidth='1.5'
          fill='none'
        >
          {circles.map((circle) => (
            <line key={`line-${circle.label}`} x1={circle.x1} y1={circle.y1} x2={circle.x2} y2={circle.y2} />
          ))}
        </g>
        {circles.map((circle) => (
          <g key={circle.label}>
            <circle
              cx={circle.cx}
              cy={circle.cy}
              r={circle.radius}
              className='fill-primary-500 dark:fill-primary-400'
            />
            <foreignObject
              x={circle.cx - circle.radius}
              y={circle.cy - circle.radius}
              width={circle.radius * 2}
              height={circle.radius * 2}
            >
              <div
                style={{
                  display: 'flex',
                  height: '100%',
                  width: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  textAlign: 'center',
                  color: 'white',
                  fontSize: '11px',
                  fontWeight: 600,
                  lineHeight: 1.15
                }}
              >
                {circle.label}
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>
      {extra.length > 0 && (
        <ul className='mt-2 flex flex-wrap justify-center gap-2'>
          {extra.map((label) => (
            <li
              key={label}
              className='rounded-full bg-primary-100 px-3 py-1 text-sm font-medium text-primary-700 dark:bg-primary-500/20 dark:text-primary-200'
            >
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
