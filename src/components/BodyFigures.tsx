import type { Measurements } from '../types'
import { SILHOUETTES } from './silhouettes'

const STROKE = '#8C837B'
const MARK = '#B98A66'
const MUTED = '#8C837B'

// Все координаты — в системе исходного SVG (490×589).
// Уровни по высоте (y) и границы тела (x) для каждого вида.
const Y = { top: 2, neck: 90, shoulder: 105, bust: 156, waist: 217, hip: 300, crotch: 288, floor: 588 }
const FRONT = { cx: 70, neck: [59, 82], shoulder: [9, 128], bust: [31, 110], waist: [38, 102], hip: [17, 122], armX: -8, armY: [105, 331] }
const BACK_DX = 200
const SIDE = { bust: [401, 466], waist: [418, 452], hip: [410, 470], legX: 484 }

const dash = { stroke: MARK, strokeWidth: 0.7, strokeDasharray: '3 2', fill: 'none' } as const
const FONT = 'Manrope, sans-serif'

function HLine({ y, x1, x2 }: { y: number; x1: number; x2: number }) {
  return (
    <g>
      <line x1={x1} x2={x2} y1={y} y2={y} {...dash} />
      <line x1={x1} x2={x1} y1={y - 3} y2={y + 3} stroke={MARK} strokeWidth={0.7} />
      <line x1={x2} x2={x2} y1={y - 3} y2={y + 3} stroke={MARK} strokeWidth={0.7} />
    </g>
  )
}
function VLine({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return (
    <g>
      <line x1={x} x2={x} y1={y1} y2={y2} {...dash} />
      <line x1={x - 3} x2={x + 3} y1={y1} y2={y1} stroke={MARK} strokeWidth={0.7} />
      <line x1={x - 3} x2={x + 3} y1={y2} y2={y2} stroke={MARK} strokeWidth={0.7} />
    </g>
  )
}
function Label({ x, y, anchor = 'start', title, value }: { x: number; y: number; anchor?: 'start' | 'end' | 'middle'; title: string; value: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontFamily={FONT}>
      <tspan x={x} fontSize="7" fill={MUTED}>{title}</tspan>
      <tspan x={x} dy="10" fontSize="10" fontWeight="800" fill={MARK}>{value}<tspan fontSize="6.5" fontWeight="500" dx="1.5">см</tspan></tspan>
    </text>
  )
}
const Caption = ({ x, text }: { x: number; text: string }) => (
  <text x={x} y={Y.floor + 18} textAnchor="middle" fontSize="8" fill={MUTED} fontFamily={FONT}>{text}</text>
)

export function BodyFigures({ m }: { m: Measurements }) {
  const has = (v: string) => v.trim() !== '' && !Number.isNaN(Number(v))
  const F = FRONT
  const [fillShoulder1, fillShoulder2] = F.shoulder

  return (
    <svg viewBox="-66 -4 600 622" className="w-full h-auto" role="img" aria-label="Силуэты с мерками">
      {SILHOUETTES.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={STROKE} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" />
      ))}

      {/* рост */}
      {has(m.height) && (
        <g>
          <VLine x={-52} y1={Y.top} y2={Y.floor} />
          <rect x={-66} y={290} width={30} height={26} fill="white" />
          <Label x={-52} y={298} anchor="middle" title="рост" value={m.height} />
        </g>
      )}

      {/* ---------- спереди ---------- */}
      {has(m.neck) && <><HLine y={Y.neck} x1={F.neck[0]} x2={F.neck[1]} /><line x1={F.neck[1]} x2={150} y1={Y.neck} y2={Y.neck} {...dash} /><Label x={154} y={Y.neck - 11} title="шея" value={m.neck} /></>}
      {has(m.shoulder) && <><HLine y={Y.shoulder} x1={fillShoulder1} x2={fillShoulder2} /><line x1={fillShoulder2} x2={150} y1={Y.shoulder} y2={Y.shoulder} {...dash} /><Label x={154} y={Y.shoulder - 1} title="плечи" value={m.shoulder} /></>}
      {has(m.bust) && <><HLine y={Y.bust} x1={F.bust[0]} x2={F.bust[1]} /><line x1={F.bust[1]} x2={150} y1={Y.bust} y2={Y.bust} {...dash} /><Label x={154} y={Y.bust - 9} title="ОГ" value={m.bust} /></>}
      {has(m.waist) && <><HLine y={Y.waist} x1={F.waist[0]} x2={F.waist[1]} /><line x1={F.waist[1]} x2={150} y1={Y.waist} y2={Y.waist} {...dash} /><Label x={154} y={Y.waist - 9} title="ОТ" value={m.waist} /></>}
      {has(m.hip) && <><HLine y={Y.hip} x1={F.hip[0]} x2={F.hip[1]} /><line x1={F.hip[1]} x2={150} y1={Y.hip} y2={Y.hip} {...dash} /><Label x={154} y={Y.hip - 9} title="ОБ" value={m.hip} /></>}
      {has(m.arm) && <><VLine x={F.armX} y1={F.armY[0]} y2={F.armY[1]} /><Label x={F.armX - 6} y={215} anchor="end" title="рука" value={m.arm} /></>}
      {has(m.legInner) && <><VLine x={F.cx} y1={Y.crotch} y2={Y.floor} /><line x1={F.cx} x2={150} y1={430} y2={430} {...dash} /><Label x={154} y={421} title="нога вн." value={m.legInner} /></>}
      <Caption x={F.cx} text="Спереди" />

      {/* ---------- сзади ---------- */}
      {has(m.shoulder) && <HLine y={Y.shoulder} x1={F.shoulder[0] + BACK_DX} x2={F.shoulder[1] + BACK_DX} />}
      {has(m.bust) && <HLine y={Y.bust} x1={F.bust[0] + BACK_DX} x2={F.bust[1] + BACK_DX} />}
      {has(m.waist) && <HLine y={Y.waist} x1={F.waist[0] + BACK_DX} x2={F.waist[1] + BACK_DX} />}
      {has(m.hip) && <HLine y={Y.hip} x1={F.hip[0] + BACK_DX} x2={F.hip[1] + BACK_DX} />}
      <Caption x={F.cx + BACK_DX} text="Сзади" />

      {/* ---------- сбоку ---------- */}
      {has(m.bust) && <HLine y={Y.bust} x1={SIDE.bust[0]} x2={SIDE.bust[1]} />}
      {has(m.waist) && <HLine y={Y.waist} x1={SIDE.waist[0]} x2={SIDE.waist[1]} />}
      {has(m.hip) && <HLine y={Y.hip} x1={SIDE.hip[0]} x2={SIDE.hip[1]} />}
      {has(m.legOuter) && <><VLine x={SIDE.legX} y1={Y.waist} y2={Y.floor} /><Label x={SIDE.legX + 6} y={430} title="нога внеш." value={m.legOuter} /></>}
      <Caption x={465} text="Сбоку" />
    </svg>
  )
}
