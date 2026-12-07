import {
  Activity,
  Bandage,
  Citrus,
  Flower2,
  HeartPulse,
  Pill,
  ShieldPlus,
  Snowflake,
  Stethoscope,
  Syringe,
  Thermometer,
  Utensils,
} from 'lucide-react'

const CATEGORY_META = {
  'Знеболювальні та жарознижувальні': { color: '#528a9a', icon: Pill },
  'Застуда та грип': { color: '#5b8fc7', icon: Snowflake },
  Антибіотики: { color: '#b8654f', icon: ShieldPlus },
  'Серцево-судинні': { color: '#c95f78', icon: HeartPulse },
  'Шлунково-кишкові': { color: '#6f9c62', icon: Utensils },
  Протиалергічні: { color: '#8c72b8', icon: Flower2 },
  'Вітаміни та добавки': { color: '#d99a3e', icon: Citrus },
  'Медичні вироби': { color: '#3b4a52', icon: Stethoscope },
}

const DEVICE_ICONS = [
  ['Тонометр', Activity],
  ['Термометр', Thermometer],
  ['Шприц', Syringe],
  ['Бинт', Bandage],
  ['Пластир', Bandage],
  ['Маска', ShieldPlus],
]

export const categoryMeta = (name) => CATEGORY_META[name] || { color: '#528a9a', icon: Pill }

const darker = (color, percent = 72) => `color-mix(in oklab, ${color} ${percent}%, black)`
const lighter = (color, percent = 70) => `color-mix(in oklab, ${color} ${percent}%, white)`
const fit = (text, width, max) => Math.min(max, (width / Math.max(text.length, 1)) * 1.5)

function splitName(name) {
  const words = name.split(' ')
  const keep = words[1] && words[1].length >= 3 && !/^[\d№]|спрей|краплі|порошок/.test(words[1]) ? 2 : 1
  return [words.slice(0, keep).join(' '), words.slice(keep).join(' ')]
}

function packageShape(name) {
  if (/спрей/i.test(name)) return 'spray'
  if (/краплі/i.test(name)) return 'drops'
  if (/флакон/i.test(name)) return 'vial'
  if (/порошок|Колдрекс/i.test(name)) return 'sachet'
  return 'box'
}

function Box({ color, title, detail, maker, Icon }) {
  return (
    <>
      <polygon points="40,40 62,26 162,26 140,40" style={{ fill: lighter(color, 55) }} />
      <polygon points="140,40 162,26 162,122 140,136" style={{ fill: darker(color) }} />
      <rect x="40" y="40" width="100" height="96" fill="#fff" />
      <rect x="40" y="40" width="100" height="30" fill={color} />
      <text x="90" y="60" textAnchor="middle" fill="#fff" fontWeight="800" fontSize={fit(title, 92, 14)}>
        {title}
      </text>
      {Icon ? (
        <Icon x="74" y="78" width="32" height="32" color={color} strokeWidth={1.6} />
      ) : (
        <>
          <text x="90" y="90" textAnchor="middle" fill="#25252b" fontWeight="600" fontSize={fit(detail, 90, 12)}>
            {detail}
          </text>
          <g style={{ fill: lighter(color, 35) }}>
            <circle cx="62" cy="108" r="5" />
            <circle cx="76" cy="108" r="5" />
            <circle cx="90" cy="108" r="5" />
          </g>
        </>
      )}
      <rect x="40" y="124" width="100" height="12" style={{ fill: lighter(color, 25) }} />
      <text x="90" y="133" textAnchor="middle" fill="#5f6b70" fontSize="7" fontWeight="600">
        {maker}
      </text>
    </>
  )
}

function Bottle({ color, title, detail, maker, shape }) {
  const vial = shape === 'vial'
  const top = vial ? 58 : 50
  const half = vial ? 22 : 30
  const neck = vial ? 10 : 14
  const label = half * 2 - 8
  const body = `M${94 - neck} ${top - 12} H${94 + neck} V${top - 6} Q${94 + half} ${top - 2} ${94 + half} ${top + 10} V132
    Q${94 + half} 138 ${94 + half - 6} 138 H${94 - half + 6} Q${94 - half} 138 ${94 - half} 132 V${top + 10}
    Q${94 - half} ${top - 2} ${94 - neck} ${top - 6} Z`
  return (
    <g transform="translate(94 140) scale(1.15) translate(-94 -140)">
      {shape === 'spray' && (
        <>
          <rect x="83" y="14" width="22" height="12" rx="3" fill="#25252b" />
          <rect x="102" y="17" width="16" height="5" rx="2" fill="#25252b" />
          <rect x="86" y="26" width="16" height="12" fill="#e8eef0" />
        </>
      )}
      {shape === 'drops' && (
        <>
          <path d="M88 10 h12 l3 24 h-18 Z" fill="#25252b" />
          <rect x="84" y="32" width="20" height="8" rx="2" fill="#3b4a52" />
        </>
      )}
      {vial && <rect x="82" y="36" width="24" height="12" rx="3" fill="#a7b3b8" />}
      <path d={body} style={{ fill: color }} />
      <rect x={94 - label / 2} y={top + 22} width={label} height="46" rx="4" fill="#fff" />
      <text x="94" y={top + 38} textAnchor="middle" fill="#25252b" fontWeight="800" fontSize={fit(title, label - 4, 11)}>
        {title}
      </text>
      <text x="94" y={top + 52} textAnchor="middle" style={{ fill: darker(color, 80) }} fontWeight="600" fontSize={fit(detail, label - 4, 9)}>
        {detail}
      </text>
      <text x="94" y={top + 63} textAnchor="middle" fill="#5f6b70" fontSize="6">
        {maker}
      </text>
      <rect x={94 - half + 5} y={top + 12} width="5" height="60" rx="2.5" fill="#fff" opacity="0.3" />
    </g>
  )
}

function Sachet({ color, title, detail, maker }) {
  const zigzag = (y) => Array.from({ length: 11 }, (_, i) => `${46 + i * 10},${y + (i % 2 ? 4 : 0)}`).join(' ')
  return (
    <>
      <rect x="46" y="28" width="100" height="108" rx="4" style={{ fill: color }} />
      <polyline points={zigzag(30)} stroke="#fff" strokeOpacity="0.5" fill="none" />
      <polyline points={zigzag(130)} stroke="#fff" strokeOpacity="0.5" fill="none" />
      <circle cx="96" cy="68" r="24" fill="#fff" opacity="0.18" />
      <text x="96" y="74" textAnchor="middle" fill="#fff" fontWeight="800" fontSize={fit(title, 92, 15)}>
        {title}
      </text>
      <rect x="58" y="96" width="76" height="22" rx="11" fill="#fff" />
      <text x="96" y="111" textAnchor="middle" style={{ fill: darker(color, 80) }} fontWeight="700" fontSize={fit(detail, 70, 10)}>
        {detail}
      </text>
      <text x="96" y="127" textAnchor="middle" fill="#fff" fontSize="7" opacity="0.85">
        {maker}
      </text>
    </>
  )
}

export default function ProductArt({ product }) {
  const { color } = categoryMeta(product.category_name)
  const [title, detail] = splitName(product.name)
  const shape = packageShape(product.name)
  const deviceIcon = DEVICE_ICONS.find(([word]) => product.name.startsWith(word))?.[1]
  const props = { color, title, detail, maker: product.manufacturer_name, shape }

  return (
    <svg viewBox="0 0 200 160" className="h-full w-full" role="img" aria-label={product.name}>
      <ellipse cx="100" cy="146" rx="62" ry="7" fill="#25252b" opacity="0.12" />
      {shape === 'box' && <Box {...props} Icon={deviceIcon} />}
      {['spray', 'drops', 'vial'].includes(shape) && <Bottle {...props} />}
      {shape === 'sachet' && <Sachet {...props} />}
    </svg>
  )
}
