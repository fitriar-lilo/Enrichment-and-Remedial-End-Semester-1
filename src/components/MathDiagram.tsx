import React from 'react';
import { type DiagramKind } from '../data/questions';
import { MathText } from './MathText';

interface MathDiagramProps {
  kind: DiagramKind;
}

const INK = '#1C242B';
const PRIMARY = '#174942';
const STONE = '#B7B09E';
const AMBER = '#D9A066';
const GRID = '#E5E0D5';
const GRID_MINOR = '#F2EFE8';

/**
 * Generates a Fritsch-Carlson monotone cubic Bezier SVG path through strictly increasing points.
 */
function monotoneSplinePath(
  pts: Array<[number, number]>,
  mapX: (x: number) => number,
  mapY: (y: number) => number
): string {
  const n = pts.length;
  if (n < 2) return '';
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);

  const dys: number[] = [];
  const dxs: number[] = [];
  const ms: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = xs[i + 1] - xs[i];
    const dy = ys[i + 1] - ys[i];
    dxs.push(dx);
    dys.push(dy);
    ms.push(dy / dx);
  }

  const c1s: number[] = [ms[0]];
  for (let i = 0; i < dxs.length - 1; i++) {
    const m = ms[i];
    const mNext = ms[i + 1];
    if (m * mNext <= 0) {
      c1s.push(0);
    } else {
      const dx = dxs[i];
      const dxNext = dxs[i + 1];
      const common = dx + dxNext;
      c1s.push((3 * common) / ((common + dxNext) / m + (common + dx) / mNext));
    }
  }
  c1s.push(ms[ms.length - 1]);

  let d = `M ${mapX(xs[0]).toFixed(2)} ${mapY(ys[0]).toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const dx = dxs[i] / 3;
    const cp1x = xs[i] + dx;
    const cp1y = ys[i] + c1s[i] * dx;
    const cp2x = xs[i + 1] - dx;
    const cp2y = ys[i + 1] - c1s[i + 1] * dx;
    d += ` C ${mapX(cp1x).toFixed(2)} ${mapY(cp1y).toFixed(2)}, ${mapX(cp2x).toFixed(2)} ${mapY(cp2y).toFixed(2)}, ${mapX(xs[i + 1]).toFixed(2)} ${mapY(ys[i + 1]).toFixed(2)}`;
  }
  return d;
}

function sampleFunctionPath(
  fn: (x: number) => number,
  xMin: number,
  xMax: number,
  step: number,
  mapX: (x: number) => number,
  mapY: (y: number) => number,
  yClipMin: number,
  yClipMax: number
): string {
  const segments: string[] = [];
  let started = false;
  for (let x = xMin; x <= xMax + 1e-6; x += step) {
    const y = fn(x);
    if (y >= yClipMin && y <= yClipMax) {
      const px = mapX(x).toFixed(2);
      const py = mapY(y).toFixed(2);
      segments.push(`${started ? 'L' : 'M'} ${px} ${py}`);
      started = true;
    } else {
      started = false;
    }
  }
  return segments.join(' ');
}

export const MathDiagram: React.FC<MathDiagramProps> = ({ kind }) => {
  if (kind === 'none') return null;

  switch (kind) {
    case 'q3_parabola_roots': {
      const W = 380;
      const H = 310;
      const pad = { l: 42, r: 22, t: 20, b: 28 };
      const xMin = -3, xMax = 5, yMin = -10, yMax = 4;
      const mapX = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
      const mapY = (y: number) => H - pad.b - ((y - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
      const path = sampleFunctionPath((x) => x * x - 2 * x - 8, -2.6, 4.6, 0.08, mapX, mapY, yMin, yMax);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[380px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 9 }, (_, i) => xMin + i).map((xv) => (
            <g key={`x-${xv}`}>
              <line x1={mapX(xv)} y1={pad.t} x2={mapX(xv)} y2={H - pad.b} stroke={xv === 0 ? INK : GRID} strokeWidth={xv === 0 ? 1.5 : 1} />
              {xv !== 0 && (
                <text x={mapX(xv)} y={mapY(0) + 14} fontSize="10" textAnchor="middle" fill={INK} fontFamily="IBM Plex Mono">
                  {xv}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 15 }, (_, i) => yMin + i).map((yv) => (
            <g key={`y-${yv}`}>
              <line x1={pad.l} y1={mapY(yv)} x2={W - pad.r} y2={mapY(yv)} stroke={yv === 0 ? INK : yv % 2 === 0 ? GRID : GRID_MINOR} strokeWidth={yv === 0 ? 1.5 : 1} />
              {yv % 2 === 0 && yv !== 0 && (
                <text x={mapX(0) - 8} y={mapY(yv) + 3} fontSize="10" textAnchor="end" fill={INK} fontFamily="IBM Plex Mono">
                  {yv}
                </text>
              )}
            </g>
          ))}
          <text x={W - pad.r + 6} y={mapY(0) + 4} fontSize="11" fontStyle="italic" fill={INK}>x</text>
          <text x={mapX(0) + 6} y={pad.t + 8} fontSize="11" fontStyle="italic" fill={INK}>y</text>
          <path d={path} fill="none" stroke={PRIMARY} strokeWidth="2.4" />
          <text x={mapX(2.1)} y={mapY(3)} fontSize="11" fontWeight="600" fontStyle="italic" fill={PRIMARY}>
            y = x<tspan dy="-4" fontSize="8" fontStyle="normal">2</tspan><tspan dy="4"> − 2x − 8</tspan>
          </text>
        </svg>
      );
    }

    case 'q4_simultaneous_graph': {
      const W = 380;
      const H = 310;
      const pad = { l: 42, r: 24, t: 20, b: 28 };
      const xMin = -4, xMax = 4, yMin = -1, yMax = 11;
      const mapX = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
      const mapY = (y: number) => H - pad.b - ((y - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
      const parabola = sampleFunctionPath((x) => x * x, -3.3, 3.3, 0.06, mapX, mapY, yMin, yMax);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[380px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 9 }, (_, i) => xMin + i).map((xv) => (
            <g key={`gx-${xv}`}>
              <line x1={mapX(xv)} y1={pad.t} x2={mapX(xv)} y2={H - pad.b} stroke={xv === 0 ? INK : GRID} strokeWidth={xv === 0 ? 1.5 : 1} />
              {xv !== 0 && (
                <text x={mapX(xv)} y={mapY(0) + 14} fontSize="10" textAnchor="middle" fill={INK} fontFamily="IBM Plex Mono">
                  {xv}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 13 }, (_, i) => yMin + i).map((yv) => (
            <g key={`gy-${yv}`}>
              <line x1={pad.l} y1={mapY(yv)} x2={W - pad.r} y2={mapY(yv)} stroke={yv === 0 ? INK : GRID} strokeWidth={yv === 0 ? 1.5 : 1} />
              {yv >= 0 && yv % 2 === 0 && (
                <text x={mapX(0) - 8} y={mapY(yv) + 3} fontSize="10" textAnchor="end" fill={INK} fontFamily="IBM Plex Mono">
                  {yv}
                </text>
              )}
            </g>
          ))}
          <text x={W - pad.r + 6} y={mapY(0) + 4} fontSize="11" fontStyle="italic" fill={INK}>x</text>
          <text x={mapX(0) + 6} y={pad.t + 8} fontSize="11" fontStyle="italic" fill={INK}>y</text>
          <path d={parabola} fill="none" stroke={PRIMARY} strokeWidth="2.4" />
          <line x1={mapX(-4)} y1={mapY(2)} x2={mapX(4)} y2={mapY(10)} stroke={AMBER} strokeWidth="2.2" />
          <text x={mapX(-3.1)} y={mapY(10.2)} fontSize="11" fontWeight="600" fontStyle="italic" fill={PRIMARY}>
            y = x<tspan dy="-4" fontSize="8" fontStyle="normal">2</tspan>
          </text>
          <text x={mapX(1.8)} y={mapY(6.4)} fontSize="11" fontWeight="600" fontStyle="italic" fill="#A66A2B">y = x + 6</text>
        </svg>
      );
    }

    case 'q6_exponential_sketch': {
      const W = 320;
      const H = 220;
      const mapX = (x: number) => 125 + x * 60;
      const mapY = (y: number) => 185 - y * 36;
      const expPath = sampleFunctionPath((x) => Math.pow(3, x), -1.8, 1.45, 0.05, mapX, mapY, 0.05, 5);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[320px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <line x1="25" y1={mapY(0)} x2="295" y2={mapY(0)} stroke={INK} strokeWidth="1.4" />
          <line x1={mapX(0)} y1="18" x2={mapX(0)} y2="205" stroke={INK} strokeWidth="1.4" />
          <text x="298" y={mapY(0) + 4} fontSize="12" fontStyle="italic" fill={INK}>x</text>
          <text x={mapX(0) + 7} y="24" fontSize="12" fontStyle="italic" fill={INK}>y</text>
          <path d={expPath} fill="none" stroke={PRIMARY} strokeWidth="2.6" />
          <circle cx={mapX(0)} cy={mapY(1)} r="3.5" fill={AMBER} stroke={INK} strokeWidth="1.2" />
          <text x={mapX(0) + 9} y={mapY(1) + 4} fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>(0, 1)</text>
          <circle cx={mapX(1)} cy={mapY(3)} r="3.5" fill={AMBER} stroke={INK} strokeWidth="1.2" />
          <text x={mapX(1) + 9} y={mapY(3) + 4} fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>(1, 3)</text>
        </svg>
      );
    }

    case 'q7_value_table': {
      const cols = [
        { x: '$-2$', y: '$?$' },
        { x: '$-1$', y: '$5$' },
        { x: '$0$', y: '$0$' },
        { x: '$1$', y: '$-5$' },
        { x: '$2$', y: '$-4$' },
      ];
      return (
        <div className="overflow-x-auto flex justify-center">
          <table className="border-collapse border border-[#B7B09E] bg-white text-sm tabular-nums">
            <tbody>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-4 py-2 font-semibold text-left">
                  <MathText text="$x$" />
                </th>
                {cols.map((c) => (
                  <td key={c.x} className="border border-[#B7B09E] px-4 py-2 text-center">
                    <MathText text={c.x} />
                  </td>
                ))}
              </tr>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-4 py-2 font-semibold text-left">
                  <MathText text="$y$" />
                </th>
                {cols.map((c) => (
                  <td
                    key={c.x}
                    className={`border border-[#B7B09E] px-4 py-2 text-center ${
                      c.y === '$?$' ? 'font-bold text-[#174942] bg-[#FAF4EB]' : ''
                    }`}
                  >
                    <MathText text={c.y} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }

    case 'q8_tangent_gradient': {
      const W = 380;
      const H = 310;
      const pad = { l: 42, r: 24, t: 20, b: 28 };
      const xMin = -2, xMax = 4, yMin = -1, yMax = 10;
      const mapX = (x: number) => pad.l + ((x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
      const mapY = (y: number) => H - pad.b - ((y - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
      const curve = sampleFunctionPath((x) => x * x + 1, -2, 3.05, 0.05, mapX, mapY, yMin, yMax);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[380px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 7 }, (_, i) => xMin + i).map((xv) => (
            <g key={`tx-${xv}`}>
              <line x1={mapX(xv)} y1={pad.t} x2={mapX(xv)} y2={H - pad.b} stroke={xv === 0 ? INK : GRID} strokeWidth={xv === 0 ? 1.5 : 1} />
              {xv !== 0 && (
                <text x={mapX(xv)} y={mapY(0) + 14} fontSize="10" textAnchor="middle" fill={INK} fontFamily="IBM Plex Mono">
                  {xv}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => yMin + i).map((yv) => (
            <g key={`ty-${yv}`}>
              <line x1={pad.l} y1={mapY(yv)} x2={W - pad.r} y2={mapY(yv)} stroke={yv === 0 ? INK : GRID} strokeWidth={yv === 0 ? 1.5 : 1} />
              {yv >= 0 && (
                <text x={mapX(0) - 8} y={mapY(yv) + 3} fontSize="10" textAnchor="end" fill={INK} fontFamily="IBM Plex Mono">
                  {yv}
                </text>
              )}
            </g>
          ))}
          <text x={W - pad.r + 6} y={mapY(0) + 4} fontSize="11" fontStyle="italic" fill={INK}>x</text>
          <text x={mapX(0) + 6} y={pad.t + 8} fontSize="11" fontStyle="italic" fill={INK}>y</text>
          <path d={curve} fill="none" stroke={PRIMARY} strokeWidth="2.4" />
          <line x1={mapX(0.6)} y1={mapY(-0.6)} x2={mapX(3.2)} y2={mapY(9.8)} stroke={AMBER} strokeWidth="2" />
          <circle cx={mapX(1)} cy={mapY(1)} r="3.5" fill={INK} />
          <text x={mapX(1) + 7} y={mapY(1) + 4} fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>(1, 1)</text>
          <circle cx={mapX(2)} cy={mapY(5)} r="4" fill="#FFFFFF" stroke={PRIMARY} strokeWidth="2" />
          <text x={mapX(2) - 14} y={mapY(5) - 6} fontSize="11" fontWeight="700" fontStyle="italic" fill={PRIMARY}>P</text>
          <circle cx={mapX(3)} cy={mapY(9)} r="3.5" fill={INK} />
          <text x={mapX(3) - 36} y={mapY(9) - 5} fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>(3, 9)</text>
        </svg>
      );
    }

    case 'q11_symmetry_letters': {
      return (
        <svg viewBox="0 0 360 94" className="w-full max-w-[360px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {/* T */}
          <g transform="translate(22, 12)">
            <path d="M5,10 H55 V20 H35 V70 H25 V20 H5 Z" fill={PRIMARY} />
          </g>
          {/* Z */}
          <g transform="translate(108, 12)">
            <path d="M5,10 H55 V20 L20,60 H55 V70 H5 V60 L40,20 H5 Z" fill={PRIMARY} />
          </g>
          {/* L */}
          <g transform="translate(194, 12)">
            <path d="M12,10 H24 V60 H52 V70 H12 Z" fill={PRIMARY} />
          </g>
          {/* I (serif block with 2 exact lines of symmetry) */}
          <g transform="translate(280, 12)">
            <path d="M10,10 H50 V20 H36 V60 H50 V70 H10 V60 H24 V20 H10 Z" fill={PRIMARY} />
          </g>
        </svg>
      );
    }

    case 'q12_rotational_pinwheel': {
      const blades = [0, 60, 120, 180, 240, 300];
      return (
        <svg viewBox="0 0 240 200" className="w-full max-w-[240px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <g transform="translate(120, 100)">
            {blades.map((deg) => (
              <path
                key={deg}
                d="M 0,0 L 66,-18 L 66,10 Z"
                fill="#EFE8DC"
                stroke={PRIMARY}
                strokeWidth="1.6"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="3" fill={INK} />
          </g>
        </svg>
      );
    }

    case 'q13_cuboid': {
      return (
        <svg viewBox="0 0 280 185" className="w-full max-w-[280px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <g stroke={INK} strokeWidth="1.5" fill="none">
            <rect x="45" y="48" width="135" height="90" fill="#FAF8F3" />
            <polygon points="45,48 92,20 227,20 180,48" fill="#F3F0EA" />
            <polygon points="180,48 227,20 227,110 180,138" fill="#EAE4D8" />
            <line x1="92" y1="20" x2="92" y2="110" strokeDasharray="4,3" stroke={STONE} />
            <line x1="92" y1="110" x2="45" y2="138" strokeDasharray="4,3" stroke={STONE} />
            <line x1="92" y1="110" x2="227" y2="110" strokeDasharray="4,3" stroke={STONE} />
          </g>
          <text x="112" y="156" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>11 cm</text>
          <text x="218" y="135" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>4 cm</text>
          <text x="22" y="96" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>7 cm</text>
        </svg>
      );
    }

    case 'q14_square_cuboid': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <g stroke={INK} strokeWidth="1.5" fill="none">
            <rect x="65" y="52" width="84" height="122" fill="#FAF8F3" />
            <polygon points="65,52 102,24 186,24 149,52" fill="#F3F0EA" />
            <polygon points="149,52 186,24 186,146 149,174" fill="#EAE4D8" />
            <line x1="102" y1="24" x2="102" y2="146" strokeDasharray="4,3" stroke={STONE} />
            <line x1="102" y1="146" x2="65" y2="174" strokeDasharray="4,3" stroke={STONE} />
            <line x1="102" y1="146" x2="186" y2="146" strokeDasharray="4,3" stroke={STONE} />
          </g>
          <text x="107" y="193" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>6 cm</text>
          <text x="180" y="170" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>6 cm</text>
          <text x="38" y="116" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>14 cm</text>
        </svg>
      );
    }

    case 'q15_pentagonal_prism': {
      return (
        <svg viewBox="0 0 300 190" className="w-full max-w-[300px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {/* Back pentagon */}
          <polygon points="180,28 228,60 210,115 150,115 132,60" fill="#F3F0EA" stroke={STONE} strokeWidth="1.3" strokeDasharray="4,3" />
          {/* Front pentagon */}
          <polygon points="95,58 143,90 125,145 65,145 47,90" fill="#FAF8F3" stroke={INK} strokeWidth="1.6" />
          {/* Connecting edges */}
          <line x1="95" y1="58" x2="180" y2="28" stroke={INK} strokeWidth="1.5" />
          <line x1="143" y1="90" x2="228" y2="60" stroke={INK} strokeWidth="1.5" />
          <line x1="125" y1="145" x2="210" y2="115" stroke={INK} strokeWidth="1.5" />
          <line x1="65" y1="145" x2="150" y2="115" stroke={STONE} strokeWidth="1.2" strokeDasharray="4,3" />
          <line x1="47" y1="90" x2="132" y2="60" stroke={INK} strokeWidth="1.5" />
          {/* Axis through centres */}
          <line x1="30" y1="126" x2="248" y2="50" stroke={AMBER} strokeWidth="2" strokeDasharray="6,3,2,3" />
          <circle cx="95" cy="103" r="3" fill={PRIMARY} />
          <circle cx="180" cy="73" r="3" fill={PRIMARY} />
          <text x="252" y="48" fontSize="11" fontWeight="600" fill="#A66A2B">axis</text>
        </svg>
      );
    }

    case 'q16_chord_radius': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="100" r="76" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="72" y1="149" x2="188" y2="149" stroke={INK} strokeWidth="1.6" />
          <line x1="130" y1="100" x2="130" y2="149" stroke={PRIMARY} strokeWidth="1.5" />
          <line x1="130" y1="100" x2="72" y2="149" stroke={PRIMARY} strokeWidth="1.6" />
          <polyline points="130,140 139,140 139,149" fill="none" stroke={INK} strokeWidth="1.2" />
          <circle cx="130" cy="100" r="2.8" fill={INK} />
          <text x="135" y="96" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="60" y="156" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="193" y="156" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="125" y="164" fontSize="11" fontStyle="italic" fill={INK}>M</text>
          <text x="136" y="128" fontSize="11" fontFamily="IBM Plex Mono" fill={PRIMARY}>8 cm</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q17_chord_distance': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="100" r="76" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="70" y1="146" x2="190" y2="146" stroke={INK} strokeWidth="1.6" />
          <line x1="130" y1="100" x2="130" y2="146" stroke={STONE} strokeWidth="1.5" strokeDasharray="4,3" />
          <line x1="130" y1="100" x2="70" y2="146" stroke={PRIMARY} strokeWidth="1.7" />
          <polyline points="130,137 139,137 139,146" fill="none" stroke={INK} strokeWidth="1.2" />
          <circle cx="130" cy="100" r="2.8" fill={INK} />
          <text x="136" y="97" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="58" y="154" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="195" y="154" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="125" y="162" fontSize="11" fontStyle="italic" fill={INK}>M</text>
          <text x="82" y="118" fontSize="11" fontFamily="IBM Plex Mono" fill={PRIMARY}>17 cm</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q18_equal_chords': {
      return (
        <svg viewBox="0 0 260 220" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="106" r="76" fill="none" stroke={INK} strokeWidth="1.8" />
          {/* Chord AB */}
          <line x1="69" y1="151" x2="191" y2="151" stroke={INK} strokeWidth="1.6" />
          <line x1="106" y1="147" x2="106" y2="155" stroke={INK} strokeWidth="1.4" />
          {/* Chord CD */}
          <line x1="95" y1="38" x2="201" y2="79" stroke={INK} strokeWidth="1.6" />
          <line x1="150" y1="54" x2="146" y2="62" stroke={INK} strokeWidth="1.4" />
          {/* Distance & radius */}
          <line x1="130" y1="106" x2="130" y2="151" stroke={STONE} strokeWidth="1.4" strokeDasharray="4,3" />
          <line x1="130" y1="106" x2="191" y2="151" stroke={PRIMARY} strokeWidth="1.6" />
          <polyline points="130,142 138,142 138,151" fill="none" stroke={INK} strokeWidth="1.2" />
          <circle cx="130" cy="106" r="2.6" fill={INK} />
          <text x="134" y="102" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="58" y="158" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="195" y="158" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="86" y="34" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="206" y="84" fontSize="11" fontStyle="italic" fill={INK}>D</text>
          <text x="98" y="132" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>5 cm</text>
          <text x="166" y="124" fontSize="10" fontFamily="IBM Plex Mono" fill={PRIMARY}>13 cm</text>
          <text x="245" y="209" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q19_equidistant_chords': {
      return (
        <svg viewBox="0 0 260 220" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="106" r="76" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="69" y1="151" x2="191" y2="151" stroke={INK} strokeWidth="1.6" />
          <line x1="112" y1="32" x2="203" y2="124" stroke={INK} strokeWidth="1.6" />
          <line x1="130" y1="106" x2="130" y2="151" stroke={STONE} strokeWidth="1.4" strokeDasharray="4,3" />
          <line x1="130" y1="106" x2="158" y2="78" stroke={STONE} strokeWidth="1.4" strokeDasharray="4,3" />
          <polyline points="130,142 138,142 138,151" fill="none" stroke={INK} strokeWidth="1.2" />
          <polyline points="152,84 146,78 152,72" fill="none" stroke={INK} strokeWidth="1.2" />
          <circle cx="130" cy="106" r="2.6" fill={INK} />
          <text x="135" y="108" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="58" y="158" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="195" y="158" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="105" y="26" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="208" y="130" fontSize="11" fontStyle="italic" fill={INK}>D</text>
          <text x="98" y="133" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>12 cm</text>
          <text x="116" y="79" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>12 cm</text>
          <text x="130" y="166" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={PRIMARY}>10 cm</text>
          <text x="245" y="209" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q20_two_tangents': {
      return (
        <svg viewBox="0 0 300 185" className="w-full max-w-[300px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="105" cy="92" r="56" fill="none" stroke={INK} strokeWidth="1.8" />
          <circle cx="105" cy="92" r="2.5" fill={INK} />
          <text x="111" y="96" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <line x1="127" y1="40" x2="255" y2="92" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="127" y1="144" x2="255" y2="92" stroke={PRIMARY} strokeWidth="1.7" />
          <text x="125" y="34" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="125" y="158" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="260" y="96" fontSize="11" fontStyle="italic" fill={INK}>P</text>
          <text x="195" y="56" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>(3x + 5) cm</text>
          <text x="195" y="136" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>23 cm</text>
          <text x="285" y="175" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q21_semicircle_angle': {
      return (
        <svg viewBox="0 0 260 205" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="100" r="70" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="60" y1="100" x2="200" y2="100" stroke={INK} strokeWidth="1.6" />
          <line x1="60" y1="100" x2="106" y2="34" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="106" y1="34" x2="200" y2="100" stroke={PRIMARY} strokeWidth="1.7" />
          <circle cx="130" cy="100" r="2.5" fill={INK} />
          <text x="48" y="104" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="205" y="104" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="103" y="26" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="127" y="114" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="82" y="92" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>28°</text>
          <text x="245" y="194" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q22_semicircle_sides': {
      return (
        <svg viewBox="0 0 260 205" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="100" r="70" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="60" y1="100" x2="200" y2="100" stroke={INK} strokeWidth="1.6" />
          <line x1="60" y1="100" x2="106" y2="34" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="106" y1="34" x2="200" y2="100" stroke={PRIMARY} strokeWidth="1.7" />
          <circle cx="130" cy="100" r="2.5" fill={INK} />
          <text x="48" y="104" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="205" y="104" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="103" y="26" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="127" y="114" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="60" y="64" fontSize="11" fontFamily="IBM Plex Mono" fill={PRIMARY}>10 cm</text>
          <text x="160" y="64" fontSize="11" fontFamily="IBM Plex Mono" fill={PRIMARY}>24 cm</text>
          <text x="245" y="194" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q23_semicircle_algebra': {
      return (
        <svg viewBox="0 0 260 205" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="100" r="70" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="60" y1="100" x2="200" y2="100" stroke={INK} strokeWidth="1.6" />
          <line x1="60" y1="100" x2="148" y2="32" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="148" y1="32" x2="200" y2="100" stroke={PRIMARY} strokeWidth="1.7" />
          <circle cx="130" cy="100" r="2.5" fill={INK} />
          <text x="48" y="104" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="205" y="104" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="148" y="24" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="127" y="114" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="84" y="92" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>4x°</text>
          <text x="168" y="92" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>5x°</text>
          <text x="245" y="194" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q24_tangent_radius': {
      return (
        <svg viewBox="0 0 280 180" className="w-full max-w-[280px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="96" cy="96" r="56" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="96" y1="40" x2="235" y2="40" stroke={PRIMARY} strokeWidth="1.8" />
          <line x1="96" y1="96" x2="96" y2="40" stroke={INK} strokeWidth="1.5" />
          <line x1="96" y1="96" x2="235" y2="40" stroke={INK} strokeWidth="1.5" />
          <polyline points="96,49 105,49 105,40" fill="none" stroke={INK} strokeWidth="1.2" />
          <circle cx="96" cy="96" r="2.5" fill={INK} />
          <text x="92" y="32" fontSize="11" fontStyle="italic" fill={INK}>T</text>
          <text x="240" y="42" fontSize="11" fontStyle="italic" fill={INK}>P</text>
          <text x="99" y="110" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="64" y="72" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>7 cm</text>
          <text x="172" y="84" fontSize="11" fontFamily="IBM Plex Mono" fill={PRIMARY}>25 cm</text>
          <text x="268" y="170" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q25_tangents_quad': {
      return (
        <svg viewBox="0 0 280 190" className="w-full max-w-[280px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="98" cy="95" r="58" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="120" y1="41" x2="245" y2="95" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="120" y1="149" x2="245" y2="95" stroke={PRIMARY} strokeWidth="1.7" />
          <line x1="98" y1="95" x2="120" y2="41" stroke={INK} strokeWidth="1.4" />
          <line x1="98" y1="95" x2="120" y2="149" stroke={INK} strokeWidth="1.4" />
          <circle cx="98" cy="95" r="2.5" fill={INK} />
          <text x="86" y="100" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="118" y="34" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="118" y="163" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="250" y="99" fontSize="11" fontStyle="italic" fill={INK}>P</text>
          <text x="200" y="99" fontSize="11" fontFamily="IBM Plex Mono" fill={INK}>64°</text>
          <text x="268" y="180" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q26_angle_centre': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="105" r="72" fill="none" stroke={INK} strokeWidth="1.8" />
          <polygon points="130,33 65,137 195,137" fill="none" stroke={PRIMARY} strokeWidth="1.6" />
          <polyline points="65,137 130,105 195,137" fill="none" stroke={INK} strokeWidth="1.6" />
          <circle cx="130" cy="105" r="2.5" fill={INK} />
          <text x="126" y="25" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="53" y="145" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="200" y="145" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="132" y="100" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="130" y="126" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>148°</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q27_reflex_centre': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="105" r="72" fill="none" stroke={INK} strokeWidth="1.8" />
          <polyline points="68,141 118,34 192,141" fill="none" stroke={PRIMARY} strokeWidth="1.6" />
          <polyline points="68,141 130,105 192,141" fill="none" stroke={INK} strokeWidth="1.6" />
          <path d="M 116,113 A 16,16 0 1 1 144,113" fill="none" stroke={AMBER} strokeWidth="1.8" />
          <circle cx="130" cy="105" r="2.5" fill={INK} />
          <text x="115" y="26" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="56" y="148" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="197" y="148" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="135" y="114" fontSize="11" fontStyle="italic" fill={INK}>O</text>
          <text x="119" y="57" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>55°</text>
          <text x="130" y="84" fontSize="11" fontStyle="italic" textAnchor="middle" fontWeight="600" fill="#A66A2B">x</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q28_same_segment': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="105" r="72" fill="none" stroke={INK} strokeWidth="1.8" />
          {/* A(70, 146), B(190, 146), C(166, 42), D(90, 45) */}
          <line x1="70" y1="146" x2="190" y2="146" stroke={INK} strokeWidth="1.6" />
          <polyline points="70,146 166,42 190,146" fill="none" stroke={PRIMARY} strokeWidth="1.6" />
          <polyline points="70,146 90,45 190,146" fill="none" stroke={INK} strokeWidth="1.6" />
          <text x="58" y="152" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="194" y="152" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="169" y="34" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="82" y="38" fontSize="11" fontStyle="italic" fill={INK}>D</text>
          <text x="155" y="64" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>53°</text>
          <text x="95" y="67" fontSize="11" fontStyle="italic" fontWeight="600" fill={PRIMARY}>y</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q29_intersecting_chords': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="105" r="72" fill="none" stroke={INK} strokeWidth="1.8" />
          {/* A(114, 35), B(199, 86), C(158, 171), D(64, 134) */}
          <polygon points="114,35 199,86 158,171 64,134" fill="none" stroke={INK} strokeWidth="1.5" />
          <line x1="114" y1="35" x2="158" y2="171" stroke={PRIMARY} strokeWidth="1.6" />
          <line x1="64" y1="134" x2="199" y2="86" stroke={PRIMARY} strokeWidth="1.6" />
          <text x="110" y="27" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="205" y="88" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="159" y="185" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="52" y="138" fontSize="11" fontStyle="italic" fill={INK}>D</text>
          <text x="134" y="102" fontSize="11" fontStyle="italic" fill={INK}>X</text>
          <text x="128" y="58" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>38°</text>
          <text x="133" y="152" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>54°</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q30_cyclic_quad': {
      return (
        <svg viewBox="0 0 260 215" className="w-full max-w-[260px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="130" cy="105" r="72" fill="none" stroke={INK} strokeWidth="1.8" />
          <polygon points="84,50 184,59 175,159 74,149" fill="none" stroke={PRIMARY} strokeWidth="1.7" />
          <text x="74" y="44" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="189" y="54" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="180" y="168" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="63" y="156" fontSize="11" fontStyle="italic" fill={INK}>D</text>
          <text x="90" y="68" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>68°</text>
          <text x="152" y="75" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>104°</text>
          <text x="245" y="204" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q31_alternate_segment': {
      return (
        <svg viewBox="0 0 270 210" className="w-full max-w-[270px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="135" cy="95" r="66" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="45" y1="161" x2="225" y2="161" stroke={INK} strokeWidth="1.7" />
          <polygon points="135,161 190,59 86,51" fill="none" stroke={PRIMARY} strokeWidth="1.6" />
          <text x="131" y="176" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="229" y="164" fontSize="11" fontStyle="italic" fill={INK}>T</text>
          <text x="195" y="56" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="75" y="48" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="151" y="154" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>72°</text>
          <text x="97" y="72" fontSize="11" fontStyle="italic" fontWeight="600" fill={PRIMARY}>x</text>
          <text x="255" y="199" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q32_alternate_segment_triangle': {
      return (
        <svg viewBox="0 0 270 210" className="w-full max-w-[270px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          <circle cx="135" cy="95" r="66" fill="none" stroke={INK} strokeWidth="1.8" />
          <line x1="45" y1="161" x2="225" y2="161" stroke={INK} strokeWidth="1.7" />
          <polygon points="135,161 72,77 190,59" fill="none" stroke={PRIMARY} strokeWidth="1.6" />
          <text x="36" y="164" fontSize="11" fontStyle="italic" fill={INK}>S</text>
          <text x="131" y="176" fontSize="11" fontStyle="italic" fill={INK}>A</text>
          <text x="229" y="164" fontSize="11" fontStyle="italic" fill={INK}>T</text>
          <text x="60" y="78" fontSize="11" fontStyle="italic" fill={INK}>B</text>
          <text x="194" y="56" fontSize="11" fontStyle="italic" fill={INK}>C</text>
          <text x="150" y="154" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>62°</text>
          <text x="163" y="76" fontSize="10" fontFamily="IBM Plex Mono" fill={INK}>51°</text>
          <text x="255" y="199" fontSize="9" textAnchor="end" fill="#64748B">NOT TO SCALE</text>
        </svg>
      );
    }

    case 'q33_height_histogram': {
      const W = 400;
      const H = 260;
      const pad = { l: 50, r: 22, t: 20, b: 46 };
      const bars = [
        { x0: 140, x1: 150, f: 6 },
        { x0: 150, x1: 160, f: 11 },
        { x0: 160, x1: 170, f: 16 },
        { x0: 170, x1: 180, f: 9 },
        { x0: 180, x1: 190, f: 7 },
      ];
      const mapX = (h: number) => pad.l + ((h - 140) / 50) * (W - pad.l - pad.r);
      const mapY = (f: number) => H - pad.b - (f / 18) * (H - pad.t - pad.b);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[400px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 19 }, (_, i) => i).map((fv) => (
            <g key={`hf-${fv}`}>
              <line x1={pad.l} y1={mapY(fv)} x2={W - pad.r} y2={mapY(fv)} stroke={fv === 0 ? INK : fv % 2 === 0 ? GRID : GRID_MINOR} strokeWidth={fv === 0 ? 1.5 : 1} />
              {fv % 2 === 0 && (
                <text x={pad.l - 7} y={mapY(fv) + 3} fontSize="10" textAnchor="end" fontFamily="IBM Plex Mono" fill={INK}>
                  {fv}
                </text>
              )}
            </g>
          ))}
          {bars.map((b) => (
            <rect
              key={b.x0}
              x={mapX(b.x0)}
              y={mapY(b.f)}
              width={mapX(b.x1) - mapX(b.x0)}
              height={mapY(0) - mapY(b.f)}
              fill="#DCE6E3"
              stroke={PRIMARY}
              strokeWidth="1.5"
            />
          ))}
          <line x1={pad.l} y1={pad.t} x2={pad.l} y2={H - pad.b} stroke={INK} strokeWidth="1.5" />
          {[140, 150, 160, 170, 180, 190].map((hv) => (
            <text key={hv} x={mapX(hv)} y={H - pad.b + 15} fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>
              {hv}
            </text>
          ))}
          <text x={(W + pad.l - pad.r) / 2} y={H - 8} fontSize="11" textAnchor="middle" fill={INK}>Height, h (cm)</text>
          <text x="14" y={(H - pad.b + pad.t) / 2} fontSize="11" textAnchor="middle" transform={`rotate(-90 14 ${(H - pad.b + pad.t) / 2})`} fill={INK}>
            Frequency
          </text>
        </svg>
      );
    }

    case 'q35_fd_histogram': {
      const W = 420;
      const H = 265;
      const pad = { l: 54, r: 22, t: 18, b: 46 };
      const bars = [
        { x0: 0, x1: 10, fd: 2.0 },
        { x0: 10, x1: 15, fd: 4.0 },
        { x0: 15, x1: 20, fd: 6.0 },
        { x0: 20, x1: 30, fd: 2.0 },
        { x0: 30, x1: 50, fd: 0.5 },
      ];
      const mapX = (t: number) => pad.l + (t / 50) * (W - pad.l - pad.r);
      const mapY = (fd: number) => H - pad.b - (fd / 6.5) * (H - pad.t - pad.b);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[420px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 14 }, (_, i) => i * 0.5).map((fd) => (
            <g key={`fd-${fd}`}>
              <line x1={pad.l} y1={mapY(fd)} x2={W - pad.r} y2={mapY(fd)} stroke={fd === 0 ? INK : Number.isInteger(fd) ? GRID : GRID_MINOR} strokeWidth={fd === 0 ? 1.5 : 1} />
              {Number.isInteger(fd) && (
                <text x={pad.l - 7} y={mapY(fd) + 3} fontSize="10" textAnchor="end" fontFamily="IBM Plex Mono" fill={INK}>
                  {fd.toFixed(1)}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 11 }, (_, i) => i * 5).map((tv) => (
            <g key={`tv-${tv}`}>
              <line x1={mapX(tv)} y1={pad.t} x2={mapX(tv)} y2={H - pad.b} stroke={tv === 0 ? INK : GRID_MINOR} strokeWidth={tv === 0 ? 1.5 : 1} />
              <text x={mapX(tv)} y={H - pad.b + 15} fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>
                {tv}
              </text>
            </g>
          ))}
          {bars.map((b) => (
            <rect
              key={b.x0}
              x={mapX(b.x0)}
              y={mapY(b.fd)}
              width={mapX(b.x1) - mapX(b.x0)}
              height={mapY(0) - mapY(b.fd)}
              fill="#EFE7DA"
              fillOpacity="0.85"
              stroke={PRIMARY}
              strokeWidth="1.5"
            />
          ))}
          <text x={(W + pad.l - pad.r) / 2} y={H - 8} fontSize="11" textAnchor="middle" fill={INK}>Time, t (minutes)</text>
          <text x="15" y={(H - pad.b + pad.t) / 2} fontSize="11" textAnchor="middle" transform={`rotate(-90 15 ${(H - pad.b + pad.t) / 2})`} fill={INK}>
            Frequency density
          </text>
        </svg>
      );
    }

    case 'q36_mass_table': {
      const classes = [
        { label: '$40 < m \\le 50$', f: '$7$' },
        { label: '$50 < m \\le 60$', f: '$14$' },
        { label: '$60 < m \\le 70$', f: '$21$' },
        { label: '$70 < m \\le 80$', f: '$11$' },
        { label: '$80 < m \\le 90$', f: '$7$' },
      ];
      return (
        <div className="overflow-x-auto flex justify-center">
          <table className="border-collapse border border-[#B7B09E] bg-white text-xs sm:text-sm tabular-nums">
            <tbody>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-3 py-2 text-left font-sans font-semibold">
                  Mass, <MathText text="$m$" /> (kg)
                </th>
                {classes.map((c) => (
                  <td key={c.label} className="border border-[#B7B09E] px-3 py-2 text-center whitespace-nowrap">
                    <MathText text={c.label} />
                  </td>
                ))}
              </tr>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-3 py-2 text-left font-sans font-semibold">Frequency</th>
                {classes.map((c) => (
                  <td key={c.label} className="border border-[#B7B09E] px-3 py-2 text-center">
                    <MathText text={c.f} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }

    case 'q37_cf_table': {
      const cols = [
        { label: '$t \\le 10$', cf: 8 },
        { label: '$t \\le 20$', cf: 24 },
        { label: '$t \\le 30$', cf: 52 },
        { label: '$t \\le 40$', cf: 68 },
        { label: '$t \\le 50$', cf: 80 },
      ];
      return (
        <div className="overflow-x-auto flex justify-center">
          <table className="border-collapse border border-[#B7B09E] bg-white text-xs sm:text-sm tabular-nums">
            <tbody>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-3 py-2 text-left font-sans font-semibold">
                  Time, <MathText text="$t$" /> (s)
                </th>
                {cols.map((c) => (
                  <td key={c.label} className="border border-[#B7B09E] px-3 py-2 text-center whitespace-nowrap">
                    <MathText text={c.label} />
                  </td>
                ))}
              </tr>
              <tr>
                <th className="border border-[#B7B09E] bg-[#F3F0EA] px-3 py-2 text-left font-sans font-semibold">Cumulative frequency</th>
                {cols.map((c) => (
                  <td key={c.label} className="border border-[#B7B09E] px-3 py-2 text-center">{c.cf}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }

    case 'q38_marks_ogive': {
      const W = 420;
      const H = 285;
      const pad = { l: 50, r: 20, t: 18, b: 46 };
      const pts: Array<[number, number]> = [
        [0, 0],
        [10, 4],
        [20, 12],
        [30, 25],
        [40, 40],
        [50, 60],
        [60, 75],
        [70, 86],
        [80, 94],
        [90, 98],
        [100, 100],
      ];
      const mapX = (m: number) => pad.l + (m / 100) * (W - pad.l - pad.r);
      const mapY = (cf: number) => H - pad.b - (cf / 100) * (H - pad.t - pad.b);
      const path = monotoneSplinePath(pts, mapX, mapY);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[420px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 21 }, (_, i) => i * 5).map((v) => (
            <g key={`og1-x-${v}`}>
              <line x1={mapX(v)} y1={pad.t} x2={mapX(v)} y2={H - pad.b} stroke={v === 0 ? INK : v % 10 === 0 ? GRID : GRID_MINOR} strokeWidth={v === 0 ? 1.5 : 1} />
              {v % 10 === 0 && (
                <text x={mapX(v)} y={H - pad.b + 14} fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>
                  {v}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 21 }, (_, i) => i * 5).map((v) => (
            <g key={`og1-y-${v}`}>
              <line x1={pad.l} y1={mapY(v)} x2={W - pad.r} y2={mapY(v)} stroke={v === 0 ? INK : v % 10 === 0 ? GRID : GRID_MINOR} strokeWidth={v === 0 ? 1.5 : 1} />
              {v % 10 === 0 && (
                <text x={pad.l - 7} y={mapY(v) + 3} fontSize="10" textAnchor="end" fontFamily="IBM Plex Mono" fill={INK}>
                  {v}
                </text>
              )}
            </g>
          ))}
          <path d={path} fill="none" stroke={PRIMARY} strokeWidth="2.4" />
          <text x={(W + pad.l - pad.r) / 2} y={H - 8} fontSize="11" textAnchor="middle" fill={INK}>Mark, m</text>
          <text x="15" y={(H - pad.b + pad.t) / 2} fontSize="11" textAnchor="middle" transform={`rotate(-90 15 ${(H - pad.b + pad.t) / 2})`} fill={INK}>
            Cumulative frequency
          </text>
        </svg>
      );
    }

    case 'q43_plants_ogive': {
      const W = 420;
      const H = 285;
      const pad = { l: 52, r: 20, t: 18, b: 46 };
      const pts: Array<[number, number]> = [
        [0, 0],
        [5, 6],
        [10, 18],
        [15, 36],
        [18, 50],
        [20, 66],
        [25, 110],
        [30, 150],
        [35, 180],
        [40, 192],
        [45, 198],
        [50, 200],
      ];
      const mapX = (h: number) => pad.l + (h / 50) * (W - pad.l - pad.r);
      const mapY = (cf: number) => H - pad.b - (cf / 200) * (H - pad.t - pad.b);
      const path = monotoneSplinePath(pts, mapX, mapY);

      return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[420px] mx-auto bg-white rounded-lg border border-[#E5E0D5]">
          {Array.from({ length: 26 }, (_, i) => i * 2).map((hv) => (
            <g key={`og2-x-${hv}`}>
              <line x1={mapX(hv)} y1={pad.t} x2={mapX(hv)} y2={H - pad.b} stroke={hv === 0 ? INK : hv % 5 === 0 ? GRID : GRID_MINOR} strokeWidth={hv === 0 ? 1.5 : 1} />
              {hv % 5 === 0 && (
                <text x={mapX(hv)} y={H - pad.b + 14} fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono" fill={INK}>
                  {hv}
                </text>
              )}
            </g>
          ))}
          {Array.from({ length: 21 }, (_, i) => i * 10).map((cf) => (
            <g key={`og2-y-${cf}`}>
              <line x1={pad.l} y1={mapY(cf)} x2={W - pad.r} y2={mapY(cf)} stroke={cf === 0 ? INK : cf % 20 === 0 ? GRID : GRID_MINOR} strokeWidth={cf === 0 ? 1.5 : 1} />
              {cf % 20 === 0 && (
                <text x={pad.l - 7} y={mapY(cf) + 3} fontSize="10" textAnchor="end" fontFamily="IBM Plex Mono" fill={INK}>
                  {cf}
                </text>
              )}
            </g>
          ))}
          <path d={path} fill="none" stroke={PRIMARY} strokeWidth="2.4" />
          <text x={(W + pad.l - pad.r) / 2} y={H - 8} fontSize="11" textAnchor="middle" fill={INK}>Height, h (cm)</text>
          <text x="15" y={(H - pad.b + pad.t) / 2} fontSize="11" textAnchor="middle" transform={`rotate(-90 15 ${(H - pad.b + pad.t) / 2})`} fill={INK}>
            Cumulative frequency
          </text>
        </svg>
      );
    }
  }
};
