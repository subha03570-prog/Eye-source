import { useId, useState, type ReactNode } from 'react'

// One SVG unit is a layout coordinate. Actual dimensions are written on the plates.
type Point = [number, number]
type RecordLine = [string, string]
type Plate = {
  name: string
  height: number
  description: string
  drawing: ReactNode
  steps: string[]
  record?: RecordLine[]
  control?: ReactNode
}

const accent = 'var(--accent, currentColor)'
const point = (x: number, y: number) => <circle cx={x} cy={y} r={3} fill={accent} stroke="none" />
const label = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'middle') =>
  <text x={x} y={y} textAnchor={anchor} style={{ fontSize: 15, fontWeight: 600 }}>{text}</text>
const rule = (d: string, style: 'axis' | 'guide' | 'hidden' = 'guide') =>
  <path d={d} strokeWidth={style === 'hidden' ? 1.5 : 1} strokeDasharray={style === 'axis' ? '12 4 2 4' : style === 'hidden' ? '5 4' : '2 3'} opacity={style === 'guide' ? 0.65 : 1} />
const tint = { fill: accent, fillOpacity: 0.1 }
const panel = (x: number, y: number, w: number, h: number) =>
  <rect x={x} y={y} width={w} height={h} {...tint} />
const at = (pts: Point[]) => pts.map(p => p.join(',')).join(' ')
const sequence = (n: number, pointAt: (fraction: number) => Point) =>
  at(Array.from({ length: n + 1 }, (_, k) => pointAt(k / n)))
const dim = (left: number, right: number, y: number, title: string) =>
  <g strokeWidth={1}>
    <path d={`M${left} ${y}H${right} M${left} ${y - 5}v10 M${right} ${y - 5}v10`} />
    <path fill="currentColor" d={`M${left} ${y}l7 -2v4z M${right} ${y}l-7 -2v4z`} />
    {label((left + right) / 2, y - 7, title)}
  </g>

function Selector({ names, selected, change }: { names: string[], selected: number, change: (n: number) => void }) {
  return <div className="row wrap no-print" role="group" aria-label="Choose an illustration">
    {names.map((name, index) => <button type="button" key={name}
      style={{ minHeight: 44, padding: '6px 11px' }} aria-pressed={index === selected}
      className={index === selected ? 'primary' : 'secondary'} onClick={() => change(index)}>{name}</button>)}
  </div>
}

function curves(selected: number, change: (n: number) => void): Plate {
  const names = ['Ellipse', 'Parabola', 'Hyperbola', 'Cycloid', 'Involute']
  const control = <Selector names={names} selected={selected} change={change} />
  if (selected < 3) {
    // Local origin at the directrix. Focus at (48, 0), with y measured upwards.
    const e = [0.6, 1, 1.5][selected]
    const start = 48 / (1 + e)
    const end = [120, 120, 70][selected]
    const height = (x: number) => Math.sqrt(Math.max(0, (e * x) ** 2 - (x - 48) ** 2))
    const y = 137 - height(64)
    const upper = (t: number): Point => {
      const x = start + (end - start) * (1 - Math.cos(Math.PI * t)) / 2
      return [46 + x, 137 - height(x)]
    }
    return {
      name: names[selected] + ' from a focus and a line', control, height: 286,
      description: 'A vertical directrix lies 48 grid units left of focus F. At P the horizontal distance PD is 64. The sloping distance PF is ' + (64 * e) + '.',
      drawing: <>
        {label(9, 20, 'Directrix', 'start')}{label(224, 20, 'e = ' + e, 'end')}
        <path d="M46 29V248" strokeWidth={1.25} />
        {rule('M12 137H222', 'axis')}
        <polyline points={sequence(140, upper)} stroke={accent} />
        <polyline points={sequence(140, upper)} transform="translate(0 274) scale(1 -1)" stroke={accent} />
        <path d={`M46 ${y}H110L94 137 M46 ${y + 7}h7v-7`} strokeWidth={1.4} />
        {point(94, 137)}{point(110, y)}{point(46, y)}
        {label(35, y + 5, 'D')}{label(119, y - 7, 'P')}{label(90, 158, 'F')}
        {dim(46, 110, 275, '64')}
        {rule('M110 245V268')}
      </>,
      steps: [
        'A directrix is a fixed line. The focus F is a fixed point. Eccentricity e compares the distance to F with the shortest distance to the line.',
        'Draw a parallel 64 units to the right of the directrix. A point P on it has perpendicular distance PD = 64. Draw an arc about F with radius ' + e + ' × 64 = ' + (64 * e) + ' units. Each crossing supplies a point of the curve.',
        'Reflect the upper point across the horizontal axis. Repeat at other distances. The first point on the axis is 48 ÷ (1 + e) = ' + start.toFixed(1) + ' units from the directrix.',
        ['The second axis crossing is 120 units from the line. The two arcs close into an ellipse.', 'The equal distances give a parabola. The two arms continue to the right.', 'The drawing shows part of the right branch. Using perpendicular distances on the other side of the directrix traces the second branch.'][selected]
      ]
    }
  }
  if (selected === 3) {
    const r = 30, left = 26, bottom = 128
    const rolling = (t: number): Point => [left + r * (t - Math.sin(t)), bottom - r * (1 - Math.cos(t))]
    return {
      name: 'Cycloid from a rolling point', control, height: 188,
      description: 'A circle rolls to the right along a straight line. Its marked rim point starts and ends on the line and reaches twice the radius halfway along.',
      drawing: <>
        {label(120, 19, 'One turn to the right')}
        {rule('M20 98H221', 'axis')}<path d="M9 128H231" />
        {[Math.PI / 2, Math.PI].map(t => {
          const x = left + r * t
          const [px, py] = rolling(t)
          return <g key={t}>
            <circle cx={x} cy={98} r={r} strokeWidth={1} />
            <path d={`M${x} 128V98L${px} ${py}`} strokeWidth={1} />
            {point(px, py)}{point(x, 98)}
          </g>
        })}
        <polyline points={sequence(100, t => rolling(2 * Math.PI * t))} stroke={accent} strokeWidth={2.6} />
        {label(33, 90, 'P')}{label(120, 57, 'Top')}
        {dim(left, left + 2 * Math.PI * r, 171, '2πr')}
      </>,
      steps: [
        'Mark the bottom point on a circle of radius r. When the circle rolls without slipping, its centre travels as far as the arc rolled out.',
        'At a quarter turn the centre has moved πr/2. Rotate the original downward radius clockwise by 90°. Its tip P is now level with the centre and one radius to its left.',
        'At half a turn the radius points up. The tip is 2r above the line. After a full turn it returns to ground level, 2πr along. A smooth trace through the moving tips gives one arch.'
      ]
    }
  }
  const r = 38, cx = 84, cy = 128
  const loose = (a: number): Point => [cx + r * (Math.cos(a) + a * Math.sin(a)), cy - r * (Math.sin(a) - a * Math.cos(a))]
  return {
    name: 'Involute of a circle', control, height: 208,
    description: 'The free end P of a taut thread traces a curve. At a quarter turn the thread is a horizontal tangent at T and its length equals the released arc.',
    drawing: <>
      {label(120, 21, 'Quarter-turn check')}
      <circle cx={cx} cy={cy} r={r} />
      {rule('M84 128V90 M84 128H122')}
      <path d="M84 90h59.69 M84 97h7v-7" strokeWidth={1.4} />
      <polyline points={sequence(95, t => loose(t * 2.25))} stroke={accent} strokeWidth={2.7} />
      {point(84, 90)}{point(143.69, 90)}{point(122, 128)}{point(cx, cy)}
      {label(73, 84, 'T')}{label(163, 92, 'P')}{label(159, 150, 'Start')}{label(120, 194, 'TP = πr / 2')}
    </>,
    steps: [
      'Imagine a thread wound tightly around the circle. Mark the starting point at the right edge. As the thread unwinds, the last point of contact moves around the circle.',
      'At contact T draw a line perpendicular to the radius. This tangent gives the direction of the loose thread. At a quarter turn the released arc is one fourth of 2πr, so mark P at distance πr/2 along the tangent.',
      'Repeat for more contacts. For angle θ in radians the length is rθ. Join the free ends smoothly. The thread stays tangent while the circle stays fixed.'
    ]
  }
}

function solids(selected: number, change: (n: number) => void): Plate {
  const names = ['Prism', 'Pyramid', 'Cylinder', 'Cone']
  const round = selected > 1, apex = selected % 2 === 1
  return {
    control: <Selector names={names} selected={selected} change={change} />,
    name: names[selected] + ' on its base', height: 262,
    description: names[selected] + ' viewed from the front has a ' + (apex?'triangular':'rectangular') + ' outline, 40 mm high and 32 mm wide. The top view below shows the ' + (round ? 'circular base.' : 'square base.'),
    drawing: <>
      {label(120, 17, 'Front')}
      {rule('M80 131V169 M160 131V169 M120 24V252', 'axis')}
      {apex ? <path d="M80 129L120 29L160 129Z" {...tint} /> : panel(80, 29, 80, 100)}
      {apex && point(120, 29)}
      {round && apex && rule('M120 29L101 129')}
      {label(174, 84, '40', 'start')}
      {label(12, 156, 'Plan', 'start')}
      {round ? <circle cx={120} cy={209} r={40} {...tint} /> : panel(80, 169, 80, 80)}
      {apex && !round && <path d="M80 169L160 249 M160 169L80 249" />}
      {round && rule('M70 209H170', 'axis')}
      {apex && point(120, 209)}{label(176, 213, round ? 'Ø32' : '32', 'start')}
    </>,
    steps: [
      'The base rests on the horizontal plane. Look straight down for its true shape, a ' + (round ? 'circle of diameter 32 mm.' : 'square of side 32 mm with a side facing you.'),
      'Project the extreme left and right positions to the front view. The height is 40 mm at the same scale. ' + (apex ? 'Place the apex over the centre and connect it to the outside limits.' : 'The two ends of the solid are the same size. Join corresponding extremes vertically.'),
      round ? (apex ? 'A generator is a straight line from the tip to the rim. The dotted sloping line is one sample generator on the surface. The outer two bound the view.' : 'The straight sides mark the limits of a curved surface. A rectangular front view alone cannot tell this cylinder from a prism.') :
        (apex ? 'The four base corners join the apex in plan. Each rear edge projects onto a front edge here. Show the visible line once.' : 'The rear vertical edges coincide with the front ones. A visible outline takes priority when a hidden edge projects to exactly the same place.')
    ]
  }
}


// The projected axes have equal length and meet at 120°. A circular
// horizontal cross-section therefore has image semiaxes r√(3/2) and r/√2.
function pictorial(): ReactNode {
  const x = 108, y = 132, k = 2.8
  const iso = (u: number, v: number, h: number): Point =>
    [x + (u - v) * k * Math.sqrt(3) / 2, y + (u + v) * k / 2 - h * k]
  const a = iso(0, 0, 20), b = iso(40, 0, 20), c = iso(40, 28, 20), d = iso(0, 28, 20)
  const [cx, cy] = iso(20, 14, 20)
  const rx = 9 * k * Math.sqrt(1.5), ry = 9 * k / Math.sqrt(2), rise = 12 * k
  return <>
    <polygon points={at([d, c, iso(40,28,0), iso(0,28,0)])} {...tint} />
    <polygon points={at([b, c, iso(40,28,0), iso(40,0,0)])} fill={accent} fillOpacity={0.2} />
    <polygon points={at([a,b,c,d])} />
    <path d={`M${cx-rx} ${cy-rise}v${rise}a${rx} ${ry} 0 0 0 ${2*rx} 0v${-rise}`} stroke={accent} fill="var(--soft)" />
    <ellipse cx={cx} cy={cy-rise} rx={rx} ry={ry} stroke={accent} fill="var(--soft)" />
    {rule(`M${cx} ${cy-rise-ry-6}v${rise+2*ry+12}`, 'axis')}
    {label(122, 21, 'Ø18 boss')}{label(21, 151, '20')}{label(74, 228, '40')}{label(187, 234, '28')}
    {rule('M40 115H72')}<path d="M60 115a20 20 0 0 1 -2.68 10" strokeWidth={1} />
    {label(43, 102, '30°')}
  </>
}

function design(id: string, selected: number, select: (n: number) => void, pattern: string): Plate | null {
  const hatch = {fill: 'url(#' + pattern + ')'}
  const slider = (name: string, value: number, min: number, max: number, step: number, base: number) =>
    <label className="stack no-print" style={{ gap: 2 }}>
      <span>{name} · <strong>{value} mm</strong></span>
      <input style={{ width:'100%', minHeight: 40, accentColor: accent }} type="range"
        min={min} max={max} step={step} value={value} aria-valuetext={value + ' millimetres'}
        onChange={event => select(Number(event.currentTarget.value) - base)} />
    </label>
  switch (id) {
    case 'G1': return {
      name: 'Read the sheet before the shape', height: 249,
      description: 'A plate 80 by 40 mm has a central hole of diameter 20 mm. A dimension line spans the top. The key compares visible, hidden and centre lines.',
      drawing: <>
        {dim(40, 200, 33, '80')}
        <path strokeWidth={1} d="M40 25V48 M200 25V48" />
        {panel(40, 53, 160, 80)}
        <circle cx={120} cy={93} r={20} />
        {rule('M120 45V141 M89 93H151','axis')}
        <path d="M134 79L155 65H191" strokeWidth={1.2}/>
        {label(174, 48, 'Ø20')}{label(20, 99, '40')}
        <path d="M16 158H82" />{label(95, 163, 'Visible', 'start')}
        {rule('M16 180H82','hidden')}{label(95,185,'Hidden','start')}
        {rule('M16 202H82','axis')}{label(95,207,'Centre','start')}
        <rect x="10" y="216" width="220" height="27" strokeWidth="1"/>
        {label(120,235,'Plate A  ·  mm  ·  1:2')}
      </>,
      steps: [
        'Read the title block first. A scale of 1:2 gives one paper millimetre for two actual millimetres. On a paper copy at that scale the plate would be 40 mm wide. The figure on screen resizes with your device.',
        'The thin extension lines carry the end positions up to the arrows. Write the actual width 80 above the line. A light pair of lettering guides helps keep the digits level.',
        'The long and short strokes cross at the centre. Ø means diameter. A 20 mm hole needs a 10 mm paper diameter at this scale. Each narrow margin is (40 − 20) ÷ 2 = 10 mm on the object.',
        'The dashed sample shows a hidden edge. This view needs no hidden outline for the hole, because you are looking straight into it. Follow the sheet layout assigned by your college.'
      ]
    }
    case 'G2': return curves(selected, select)
    case 'G3': return {
      name: 'Recover the length of an inclined edge', height: 280,
      description: 'Above XY the front view rises 40 mm over a 24 mm horizontal run. Below XY the plan has 24 and 18 mm components. A separate right triangle combines the 30 mm plan with the rise.',
      drawing: <>
        {rule('M62 31V172 M110 14V180 M193 20V170')}
        <path d="M18 117H222" strokeWidth={1.2}/>
        {label(10,122,'X')}{label(230,122,'Y')}
        <path d="M62 101L110 21 M62 136L110 172" stroke={accent} />
        {point(62,101)}{point(110,21)}{point(62,136)}{point(110,172)}
        {label(45,104,'A′')}{label(126,26,'B′')}{label(45,141,'A')}{label(125,177,'B')}
        {point(193,42)}{point(193,82)}{label(207,47,'C′')}{label(207,87,'C')}
        {rule('M62 101H110V21 M62 136H110V172')}
        {label(85,92,'24')}{label(131,70,'40')}{label(131,148,'18')}
        <path d="M89 251H134V191Z M128 251v-6h6" {...tint} />
        {label(113,271,'30')}{label(155,226,'40')}{label(91,217,'50')}
      </>,
      steps: [
        'XY is the fold between the vertical and horizontal planes. In first angle the front views A′ and B′ sit above XY for points above the horizontal plane. Their plans lie below XY because both points are in front of the vertical plane.',
        'Each projector links a point to its own plan. C is a separate point above the horizontal plane but behind the vertical plane. Its two marks are both above XY.',
        'The plan shows 24 mm across and 18 mm in depth. Treat them as perpendicular legs. The plan length is √(24² + 18²) = 30 mm.',
        'On a fresh baseline lay out that 30 mm. Raise a 40 mm perpendicular for the height difference, then join the free ends. The true length is √(30² + 40²) = 50 mm. The triangle is drawn smaller here.'
      ]
    }
    case 'G4': return {
      name: 'Track one hinge through a tilt', height: 292,
      description: 'A 40 mm edge rises 60 degrees from its flat position. The original 60 by 40 mm plan is shown dotted, with a solid 60 by 20 mm projection sharing the left hinge.',
      drawing: <>
        {label(120,19,'Front · edge view')}
        <path d="M38 111H210" strokeWidth={1}/>
        <path d="M50 111L90 41.718" stroke={accent} strokeWidth={3}/>
        <path d="M130 111A80 80 0 0 0 90 41.718" strokeDasharray="4 4" strokeWidth={1.3}/>
        {point(50,111)}{point(90,41.718)}{point(130,111)}
        {label(42,95,'H')}{label(102,84,'60°')}{label(149,101,'Flat','start')}
        {rule('M50 113V142 M90 42V142 M130 113V262 M90 142H130 M90 262H130')}
        {panel(50,142,40,120)}<path d="M50 142V262" stroke={accent} strokeWidth={4}/>
        {label(30,205,'60')}{label(68,203,'20')}{label(145,170,'Initial','start')}{label(145,195,'width','start')}{label(145,220,'40','start')}
        {label(51,281,'Hinge')}{label(157,265,'Plan','start')}
      </>,
      steps: [
        'Begin with a rectangular sheet 60 mm deep and 40 mm wide resting flat. The dotted outline completes its original plan. The left 60 mm edge is the hinge H, seen end-on from the front.',
        'Keep H fixed. In the front view rotate the 40 mm segment through 60°. Its endpoint moves on a circular arc. Its height becomes 40 sin 60° ≈ 34.6 mm.',
        'Drop a projector from that endpoint into the plan. Keep the near and far edges on their old depth lines. The new width is 40 cos 60° = 20 mm, while the hinge is still 60 mm long.',
        'The projected area is now 1,200 mm². Folding back to zero degrees recovers the full 2,400 mm² face.'
      ]
    }
    case 'G5': return solids(selected, select)
    case 'G6': return {
      name: 'See the true shape of a sloping cut', height: 291,
      description: 'A cutting plane crosses a 40 by 20 mm rectangular prism. The near edge rises 30 mm over a run of 40 mm. Looking straight at the cut gives a hatched 50 by 20 mm rectangle.',
      drawing: <>
        {label(120,18,'Front')}
        <rect x="60" y="33" width="120" height="114"/>
        <path d="M60 130L180 40" stroke={accent} strokeWidth={3}/>
        {rule('M60 130H180V40')}{label(116,123,'40')}{label(201,90,'30')}
        {label(35,133,'1,4')}{label(203,44,'2,3')}
        {label(120,175,'Face-on cut')}
        <rect x="45" y="203" width="150" height="60" {...hatch}/>
        {label(37,198,'4')}{label(202,198,'3')}{label(37,279,'1')}{label(202,279,'2')}
        {label(120,197,'50')}{label(216,238,'20')}
      </>,
      steps: [
        'The prism is 40 mm wide and 20 mm deep. The cut is level from front to back. Number its corners in order, starting at the near left corner. Corners 1 and 4 coincide in the front view, as do 2 and 3.',
        'The slope rises 30 mm over 40 mm, so the true edge 1–2 has length √(40² + 30²) = 50 mm. Keep the cutting line as the baseline of an auxiliary view.',
        'From the two ends project perpendicular to that baseline. Transfer the near depth 0 and far depth 20 mm onto each projector. Rotate this finished auxiliary view on the page so that 1–2 reads horizontally, as shown.',
        'Join 1–2–3–4 and hatch the solid area with equally spaced strokes. Its area is 50 × 20 = 1,000 mm². A top view alone would show only 800 mm².'
      ]
    }
    case 'G7': return {
      name: 'Open a sloping rectangular sleeve', height: 270,
      description: 'A 30 by 20 mm open sleeve has a top rising from 20 to 32 mm across its width. The lateral net has four panels with seam copies at the two ends.',
      drawing: <>
        {label(120,17,'Folded · front')}
        <path d="M75 123V63L165 27V123Z" {...tint}/>
        {label(52,96,'20')}{label(187,82,'32')}{label(120,143,'30')}
        {label(120,169,'Flat · outside')}
        <path d="M20 247V207L80 183H120L180 207H220V247Z" {...tint}/>
        {rule('M80 183V247 M120 183V247 M180 207V247','hidden')}
        <path d="M20 207V247 M220 207V247" stroke={accent} strokeWidth={3.5}/>
        {label(50,232,'30')}{label(100,232,'20')}{label(150,232,'30')}{label(200,232,'20')}
        {[20,80,120,180,220].map((x,i) => <g key={x}>{label(x,265,['A','B','C','D','A'][i])}</g>)}
      </>,
      steps: [
        'The front is 30 mm wide. Each side is 20 mm deep and the top is level through the depth. Open a paper copy along corner A. The two heavy lines represent that single seam.',
        'Stretch out the base perimeter in order. The distances to A, B, C, D and the second A are 0, 30, 50, 80 and 100 mm. The dashed lines become folds.',
        'Transfer the true vertical heights in that same order, 20, 32, 32, 20 and 20 mm. Join neighbouring marks. The two end heights must agree when the sleeve closes.',
        'Check the sloping top edge of the front panel. It measures √(30² + 12²) ≈ 32.3 mm. The net covers the sides only and ignores material thickness, tabs and seam overlap.'
      ]
    }
    case 'G8': return {
      name: 'Build a block with a round boss', height: 248, drawing: pictorial(),
      description: 'A block 40 mm wide, 28 mm deep and 20 mm high has a central raised cylinder of diameter 18 mm and height 12 mm. Its top circle appears elliptical.',
      steps: [
        'A boss is a raised feature. Start with a vertical axis and two receding axes at 30° to the horizontal. Their three outward directions are 120° apart. Along them construct the enclosing block 40 × 28 × 20 mm.',
        'Locate the centre on top, 20 mm across and 14 mm back. Mark a square 18 mm on each side around that point, following the two sloping axes. The square looks like a rhombus.',
        'The projected circle touches all four side midpoints of that rhombus. Draw its ellipse, then repeat it 12 mm vertically higher. Join the outermost sides. Only the near half of the lower ellipse is visible.',
        'Here all three axes share the full drawing scale. For a true isometric projection each axial paper length is multiplied by √(2/3) ≈ 0.8165. The 32 mm total height would project to 26.1 mm at 1:1.'
      ]
    }

    case 'G9': return {
      name: 'Link a step and a hole across three views', height: 237,
      description: 'First-angle layout. The right view lies left of the front view and the plan lies below it. A raised rear corner has a 20 by 10 mm footprint. A circular hole passes through the lower block.',
      drawing: <>
        {label(54,19,'Right')}{label(164,19,'Front')}
        <path d="M18 102V78H66V42H90V102Z M114 102V42H162V78H210V102Z" {...tint}/>
        <path d="M66 78H90 M114 78H162" />
        {rule('M46.8 78V102 M61.2 78V102 M178.8 78V102 M193.2 78V102','hidden')}
        {rule('M90 42H114 M90 78H114 M90 102H114 M114 102V134 M162 102V106 M162 128V182 M210 102V134')}
        {panel(114,134,96,72)}{panel(114,182,48,24)}
        <circle cx="186" cy="170" r="7.2"/>
        {rule('M186 130V210 M173 170H200','axis')}
        {label(54,122,'30 deep')}{label(162,123,'40 wide')}
        {label(54,161,'Top view')}{label(54,182,'Front ↑')}
        {label(162,227,'Rear edge')}
      </>,
      steps: [
        'In first angle the right view goes on the left and the top view below the front. The plan edge nearest the front view represents the front of the object. The drawing uses one scale throughout.',
        'Start with the plan, 40 mm across and 30 mm deep. The small rectangle at the back left spans 20 mm across and 10 mm in depth. Project its width up to the front and its depth into the right view.',
        'Build the object back up. Give the whole base 10 mm height. Add another 15 mm at that rear corner. The front view alone cannot tell whether this raised part extends the full depth. The right view places it at the back.',
        'The Ø6 hole is centred 30 mm from the left and 15 mm from the front. Carry its rim limits into both vertical views. Dashed lines span just the base, so the hole passes through it.'
      ]
    }
    case 'G10': {
      const shift = selected + 10
      return {
        name: 'Check a coordinate edit', height: 195,
        control: slider('Move right',shift,0,20,5,10),
        description: 'A 40 by 20 mm rectangle moves horizontally from its dotted starting position. The lower left corner is now at (' + (10+shift) + ',10) mm.',
        drawing: <>
          {label(120,20,'Model coordinates · mm')}
          {Array.from({length:8},(_,i)=><g key={i}>{rule(`M${24+i*2.7*10} 33V155`)}</g>)}
          {[47,74,101,128].map(y=><g key={y}>{rule(`M24 ${y}H222`)}</g>)}
          <path d="M24 32V155H226" />
          {label(15,175,'O')}{label(222,175,'x')}{label(11,39,'y')}
          {rule('M51 128V74H159V128Z','hidden')}
          {panel(51+shift*2.7,74,108,54)}
          {point(51+shift*2.7,128)}
          <rect x={75+shift*2.7} y={90} width={60} height={22} fill="var(--soft)" stroke="none"/>{label(105+shift*2.7,107,'40 × 20')}
          {label(120,190,'Corner ('+(10+shift)+', 10)')}
        </>,
        steps: [
          'Use millimetres in a blank 2D drawing, for example in LibreCAD. The origin O is (0,0). Each grid interval here represents 10 mm. Put outlines and dimensions on separate layers.',
          'Place the first corner at (10,10). For a relative second corner add 40 in x and 20 in y. The absolute opposite corner is (50,30). Close the rectangle using horizontal and vertical sides.',
          'Use the control to preview moving the complete outline. Adding ' + shift + ' to every x coordinate now puts the far corner at (' + (50+shift) + ',30). The vertical coordinates stay unchanged.',
          'Check the diagonal by snapping to opposite endpoints. It should be √(40² + 20²) ≈ 44.72 mm after any move. In a 1:2 plot preview the outline would be 20 by 10 mm with dimensions still reporting 40 and 20.'
        ]
      }
    }
    case 'G11': {
      const length = 80+selected, x = 120-length
      return {
        name: 'Let the hole spacing follow the plate', height: 219,
        control: slider('Plate length',length,60,100,5,80),
        description: 'A 50 mm high plate keeps each hole centre 10 mm from the nearest end and 25 mm above the bottom. Both holes have 12 mm diameter. At a plate length of '+length+' mm the centre spacing is '+(length-20)+' mm.',
        drawing: <>
          {dim(x,x+length*2,30,length+' mm')}
          {panel(x,50,length*2,100)}
          {rule(`M${x-6} 100H${246-x}`, 'axis')}
          {[x+20,220-x].map(c=><g key={c}>
            <circle cx={c} cy="100" r="12" />
            {rule(`M${c} 72V157`, 'axis')}{rule(`M${c} 156V188`)}
          </g>)}
          {label(120,72,'2 × Ø12')}
          {dim(x+20,220-x,188,String(length-20))}
          {label(120,212,'Pitch · reference')}
        </>,
        steps: [
          'Choose the lower left corner as the datum, the fixed origin for dimensions. Constrain both Ø12 centres to the mid-height line y = 25 mm. Lock the left centre 10 mm from the left end.',
          'Set the right centre 10 mm from the right end. Its x coordinate is now ' + (length-10) + ' mm. The pitch, or centre spacing, is ' + (length-10) + ' − 10 = ' + (length-20) + ' mm.',
          'Change the length. The holes follow their end offsets. The pitch is a reference value calculated from those dimensions. Fixing the pitch independently as well would prevent this edit.',
          'Check the nearest edge. With radius 6 mm, material remaining at either end is 10 − 6 = 4 mm. A 1:2 plot would show a ' + (length/2) + ' by 25 mm outline.'
        ]
      }
    }
    case 'G12': {
      const d = 12+selected
      return {
        name: 'Rebuild a solid after one edit', height: 234,
        control: slider('Bore diameter',d,6,20,2,12),
        description: 'A 50 by 30 by 10 mm block has a centred circular hole of diameter ' + d + ' mm through the thickness. The section shows material on both sides of an empty slot.',
        drawing: <>
          {label(120,19,'Top · 50 × 30')}
          {panel(45,33,150,90)}
          <circle cx={120} cy={78} r={d*1.5} fill="var(--paper, transparent)"/>
          {rule('M24 78H216 M120 24V131','axis')}
          {label(15,83,'A')}{label(224,83,'A')}
          {rule(`M${120-d*1.5} 78V169 M${120+d*1.5} 78V169`)}
          <rect x={45} y={169} width={75-d*1.5} height={30} {...hatch}/>
          <rect x={120+d*1.5} y={169} width={75-d*1.5} height={30} {...hatch}/>
          {label(56,153,'Ø'+d)}{label(215,190,'10')}{label(120,224,'Section A–A')}
        </>,
        steps: [
          'Sketch the 50 × 30 mm rectangle. Constrain its sides and anchor one corner. Extrude, meaning extend this flat region straight up, by 10 mm. The base volume is 15,000 mm³.',
          'On the top face centre a circle at (25,15) mm and remove it through all 10 mm. The history is rectangle → extrusion → circle → through cut.',
          'Take a vertical section along A–A through the centre. The gap is ' + d + ' mm wide, leaving ' + ((50-d)/2) + ' mm of solid on each side in this section. The nearest outside wall in plan is ' + ((30-d)/2) + ' mm away.',
          'Changing the diameter rebuilds the section and the volume together. The remaining volume is 15,000 − π × ' + (d/2) + '² × 10 ≈ ' + (15000-Math.PI*d*d*2.5).toFixed(1) + ' mm³.'
        ]
      }
    }

    case 'W1': return {
      name: 'Read a fictional workshop plan', height: 208,
      description: 'An example room has an induction desk, a sample display and a marked aisle. A box intrudes into the aisle near the display. The map gives no real route.',
      drawing: <>
        <rect x="14" y="12" width="212" height="160"/>
        {panel(26,24,83,55)}{panel(131,24,83,55)}
        {label(67,43,'Briefing')}{label(67,68,'desk')}{label(172,43,'Sample')}{label(172,68,'display')}
        {rule('M15 97H225 M15 143H225','hidden')}
        <rect x="156" y="87" width="39" height="41" {...hatch}/>
        {label(76,125,'Marked aisle')}
        <path d="M175 128V176" strokeWidth={1}/>
        {label(174,194,'Box')}
      </>,
      steps: [
        'Distinguish the room outline, labelled areas and dashed aisle boundaries. This invented plan is for reading symbols. It gives no information about your own workshop exits or permissions.',
        'The hatched rectangle extends across an aisle line. Record the obstruction and the location. A warning label on a box would leave the route obstructed. An instructor must assess the actual control and clearances.',
        'For a materials card compare equal volumes. In a 10 cm³ sample a mass of 27 g means 2.7 g/cm³, while 78 g gives 7.8 g/cm³. The first is lighter for equal volume. Strength and suitability need separate evidence.'
      ],
      record: [['Location and evidence','Display side of the aisle. The drawn box crosses the boundary.'],['Control and follow-up','Refer the obstruction to the responsible instructor. Confirm the local route during induction.'],['Materials','Card A is 51 g lighter per 10 cm³. Composition is unknown.']]
    }
    case 'W2': return {
      name: 'Inspect a dimensioned plate', height: 215,
      description: 'A rectangular 60 by 32 mm plate has a threaded feature 20 mm from the left edge and 16 mm above the lower edge. The lower left corner marks the origin.',
      drawing: <>
        {dim(35,203,28,'60')}
        {panel(35,54,168,89.6)}
        <circle cx="91" cy="98.8" r="9"/>
        {rule('M91 47V178 M27 98.8H123','axis')}
        <path d="M97 92L119 70H186" strokeWidth={1}/>
        {label(153,87,'M6 × 1')}{label(221,103,'32')}
        <path d="M35 144V180" strokeWidth={1}/>
        {point(35,143.6)}{label(20,158,'O')}{dim(35,91,180,'20')}
        {label(117,123,'16','start')}{label(117,205,'All sizes in mm')}
      </>,
      steps: [
        'Use the left and bottom edges as datums, the reference lines from which positions are stated. Their intersection O is (0,0). The centre is at (20,16) mm.',
        'The label M6 × 1 identifies a metric thread with 6 mm nominal diameter and 1 mm pitch. Pitch is the axial spacing between neighbouring turns. The circle is symbolic. It cannot establish thread quality.',
        'Match each drawing requirement to evidence. A size reading describes overall length, a centre coordinate describes location and a square comparison describes perpendicularity. A length reading cannot verify all three.'
      ],
      record: [['Length','60.04 mm in the interval 59.90–60.10 mm.'],['Centre','Measured (20.08, 15.97) mm. Errors (+0.08, −0.03) mm are each within ±0.10 mm.'],['Squareness','Gap 0.07 mm over 30 mm exceeds the example maximum 0.05 mm. Flag for review.'],['Thread','Designation shown. No thread inspection data supplied.']]
    }
    case 'W3': return {
      name: 'Read a mortise and tenon in section', height: 250,
      description: 'A projecting tenon on the left has a narrow tongue and wider shoulders. A matching recess sits in the piece on the right. In the assembled section the shoulders meet and the recess extends beyond the tongue.',
      drawing: <>
        {label(120,18,'Separated')}
        <path d="M18 49H72V66H110V88H72V105H18Z" {...tint}/>
        <path d="M143 49H218V105H143V89H187V65H143Z" {...hatch}/>
        <path d="M72 49L87 35H109 M96 88L103 114" strokeWidth={1}/>
        {label(118,40,'Shoulder','start')}{label(106,131,'Cheek')}{label(169,83,'Slot')}
        {label(120,157,'Seated')}
        <path d="M28 176H110V193H148V215H110V232H28Z" {...tint}/>
        <path d="M110 176H205V232H110V216H154V192H110Z" {...hatch}/>
        <path d="M30 232H206" stroke={accent} strokeWidth={3.3}/>
      </>,
      steps: [
        'The projection is the tenon and the pocket is the mortise. Its long mating surfaces are cheeks. The shoulders are the ledges where the projection begins. Read the lower heavy edge as the reference face.',
        'In the lower view the shoulders meet the receiving face before the tongue reaches the pocket bottom. The enlarged gaps help show two separate checks, side fit and depth clearance.',
        'A tenon 9.90 mm thick in a 10.10 mm opening leaves 0.20 mm total side clearance. Only a centred tenon splits this equally. Grain direction and moisture still matter to a real fit.'
      ],
      record: [['Side fit','0.20 mm total, within the illustrative 0.10–0.25 mm interval.'],['Seating','Pocket depth 22.0 minus tongue length 20.5 leaves 1.5 mm at the bottom. Shoulder gap 0.08 mm meets a 0.10 mm maximum.'],['Square comparison','0.4 mm departure over 80 mm exceeds the sample 0.3 mm limit. The fit reading alone misses this.']]
    }
    case 'W4': return {
      name: 'Read a folded edge and its flat pattern', height: 231,
      description: 'An L-shaped section has straight tangent lengths 20 and 30 mm, with a separate 5 mm seam strip. The flat pattern marks a 4 mm bend allowance between the straight regions.',
      drawing: <>
        {label(120,18,'Finished profile')}
        <path d="M62 32V92Q62 100 70 100H160" strokeWidth={3}/>
        <path d="M160 100H175" stroke={accent} strokeWidth={4}/>
        <path d="M62 74H88V100" strokeWidth={1.2}/>
        {label(40,65,'20')}{label(116,92,'30')}{label(153,60,'90°')}
        {label(120,129,'Flat pattern')}
        <rect x="17" y="143" width="206.5" height="54"/>
        <rect x="87" y="143" width="14" height="54" {...hatch}/>
        {panel(206,143,17.5,54)}{rule('M94 140V204','hidden')}
        {label(53,176,'20')}{label(153,176,'30')}
        {label(95,221,'Bend 4')}{label(203,221,'Seam 5')}
      </>,
      steps: [
        'Read the outer line of the flat pattern as the boundary. The hatched band is material assigned to the curve. The dashed centre is a bend reference. The narrow shaded strip is a separate seam allowance.',
        'Use the stated tangent lengths, which stop where the curve begins. This sample card supplies 4 mm of bend allowance. The folded profile uses a symbolic radius. The unfolded length is 20 + 4 + 30 + 5 = 59 mm.',
        'A neutral-layer arc supplies material for the bend. A seam serves a different purpose. If dimensions were outside lengths, they would require a different calculation. Keep the dimension convention on the record.'
      ],
      record: [['Flat length','59.0 mm including the separate 5 mm seam.'],['Short straight flange','19.9 mm lies inside 20.0 ± 0.2 mm.'],['Included angle','91.5° differs by 1.5° from 90°. This exceeds the example allowance of 1°.']]
    }
    case 'W5': return {
      name: 'Compare two joint cross-sections', height: 221,
      description: 'Two edges meet in the butt sketch. The darker central zone is fused material with hatched neighbouring regions. The lap sketch shows overlapping plates with a triangular section at the step.',
      drawing: <>
        {label(120,18,'Butt joint')}
        <rect x="19" y="36" width="202" height="30"/>
        <path d="M81 36H96L111 66H96Z M144 36H159L144 66H129Z" {...hatch}/>
        <path d="M96 36Q120 23 144 36L129 66H111Z" {...tint}/>
        <path d="M120 54V81 M93 48L55 81" strokeWidth={1.1}/>
        {label(120,98,'Fusion')}{label(43,98,'HAZ')}
        {label(120,128,'Lap joint')}
        {panel(18,145,124,23)}<rect x="86" y="168" width="136" height="23"/>
        <path d="M142 145L165 168H142Z" {...hatch}/>
        {label(120,214,'Overlap')}
        <path d="M86 194V198 M142 194V198" strokeWidth={1}/>
      </>,
      steps: [
        'In a butt joint the two edges meet. In a lap joint the pieces overlap. These names describe geometry. Neither identifies which heat source was used.',
        'The top schematic separates the fused region from the heat-affected zone, abbreviated HAZ. The latter experienced thermal changes without bulk melting. The drawn boundaries are explanatory and cannot be inferred from surface appearance alone.',
        'Compare the supplied readings with the fictional drawing limits. Record an out-of-range value separately from what remains unknown. A photograph cannot establish internal fusion or load capacity.'
      ],
      record: [['Lap overlap','18.4 mm meets an illustrative minimum of 18.0 mm.'],['Butt alignment','0.8 mm surface offset exceeds the 0.5 mm example limit by 0.3 mm. Refer for qualified review.'],['Limit of evidence','No internal examination or strength result supplied. No acceptance decision.']]
    }
    case 'W6': return {
      name: 'Compare sections of a stepped shaft', height: 183,
      description: 'A finished shaft profile has diameter 24 mm over its first 30 mm and diameter 16 mm over the remaining 40 mm. Two marked sections A and B lie on the smaller step.',
      drawing: <>
        {dim(15,105,31,'30')}{dim(105,225,31,'40')}
        <path d="M15 54H105V66H225V114H105V126H15Z" {...tint}/>
        {rule('M6 90H233','axis')}{rule('M130 50V129 M199 50V129','hidden')}
        {label(54,79,'Ø24')}{label(164,85,'Ø16')}{label(130,146,'A')}{label(199,146,'B')}
        {label(120,176,'Axial profile · mm')}
      </>,
      steps: [
        'The long centre line represents the axis. Lengths run along it, while diameters run across it. The vertical step is called a shoulder. Its radial height is half the diameter change, (24 − 16) ÷ 2 = 4 mm.',
        'Sections A and B lie on the same nominal 16 mm region. The supplied chart gives a diameter in one direction and another at right angles, both at the same section.',
        'Compare each value against 15.95–16.05 mm. A spread at a single section suggests directional variation. A change between sections suggests axial variation. A few readings cannot establish complete roundness or identify the cause.'
      ],
      record: [['Section A · 0° and 90°','16.01 and 16.03 mm. Spread 0.02 mm. Both within the example range.'],['Section B · 0° and 90°','15.94 and 15.98 mm. Spread 0.04 mm. The first is 0.01 mm below the lower limit.'],['Along the axis','In the 0° direction the diameter falls 0.07 mm from A to B. Flag the difference for review.']]
    }
    case 'W7': return {
      name: 'Separate shape formation from inspection', height: 242,
      description: 'A schematic mould cross-section contains a central core, surrounding cavity and connected feeder. Below, two equal-volume rectangular profiles have different lengths and heights at the same depth.',
      drawing: <>
        {label(120,17,'Mould section')}
        <path fillRule="evenodd" d="M20 45H151V78H49V114H195V78H175V45H220V131H20Z" {...hatch}/>
        <path d="M151 45V78H49V114H195V78H175V45" strokeWidth={2.1}/>
        {panel(92,88,56,16)}
        {label(57,40,'Cavity')}{label(164,40,'Feeder')}
        <path d="M61 40V91 M120 96V139" strokeWidth={1.2}/>
        {label(120,155,'Core')}
        {label(120,181,'Equal-volume profiles')}
        {panel(17,194,60,36)}{panel(101,206,120,18)}
        {label(46,218,'A')}{label(162,220,'B')}
      </>,
      steps: [
        'The hatched region is the surrounding mould. The cavity sets the outside shape. The core occupies space intended to remain hollow. A feeder represents material available as the casting contracts. This simple section omits support details.',
        'The lower comparison uses a different route, solid forming. Imagine two rectangular bars with the same 10 mm depth. A measures 20 × 12 mm in profile and B measures 40 × 6 mm.',
        'Both volumes equal 2,400 mm³. When depth stays fixed and loss is neglected, doubling the length requires halving the height. Volume balance alone cannot tell whether either sample has a defect.'
      ],
      record: [['Cast sample','Opposite wall thicknesses 5.0 and 4.4 mm. Difference 0.6 mm exceeds an illustrative 0.4 mm maximum.'],['Interpretation','An offset core is one possible cause. Dimensions alone cannot establish the cause.'],['Formed sample','Reported height 6.1 mm fits the illustrative 6.0 ± 0.2 mm range. Internal condition remains unknown.']]
    }
    case 'W8': return {
      name: 'Compare two records for one shape', height: 207,
      description: 'Two copies of a block contain the same open top recess. One is drawn in layers. The second shows a dotted vertical line of sight into the recess from above.',
      drawing: <>
        {label(61,22,'Layer view')}{label(179,22,'Access')}
        <path d="M10 55H40V90H80V55H110V135H10Z" {...tint} />
        {[65,75,85,95,105,115,125].map(y=><path key={y} strokeWidth={1}
          d={y<90 ? `M10 ${y}H40 M80 ${y}H110` : `M10 ${y}H110`}/>)}
        <path d="M130 55H160V90H200V55H230V135H130Z" />
        {rule('M180 34V90 M160 38V55 M200 38V55')}
        <path d="M174 77L180 85L186 77" />
        {dim(130,230,170,'25 mm')}{label(120,199,'Same nominal profile')}
      </>,
      steps: [
        'The left section suggests layers. The lines are spaced widely for clarity. For a 20 mm high model using equal 0.25 mm layers, the ideal count is 20 ÷ 0.25 = 80 before any extra support or base layers.',
        'In the second drawing a vertical line from above reaches the recess floor. This is a geometric access check only. A real process also depends on clearance and the detailed geometry.',
        'Compare both records with the same 25.00 ± 0.10 mm width limits. Numerical control describes how movement is specified. It can appear in both additive and material-removal processes.',
        'Compare the recorded waste categories separately. A single mass figure says nothing about energy, recyclability or the suitability of either part.'
      ],
      record: [['Printed example','Width 25.08 mm is in range. Recorded support material 2.3 g.'],['Machined example','Width 24.86 mm is 0.04 mm below 24.90 mm. Recorded separated chips 6.1 g.'],['Open evidence','No surface finish measurements or information on reuse of the discarded material.']]
    }

    default: return null
  }
}

function FigureBody({ id }: { id: string }) {
  const [selection, setSelection] = useState(0)
  const uid = useId().replace(/[^a-z0-9_-]/gi, '')
  const pattern = 'hatch-' + uid
  const plate = design(id, selection, setSelection, pattern)
  if (!plate) return null
  const workshop = id.startsWith('W')
  return <div className="demo stack" style={{ padding: '14px 12px', gap: 12, minWidth: 0, overflowWrap: 'anywhere' }}>
    <strong>{plate.name}</strong>
    {workshop && <p>Paper exercise only. All readings and limits are fictional. Follow your college’s induction and instructor for actual work.</p>}
    {plate.control}
    <svg viewBox={`0 0 240 ${plate.height}`} role="img" aria-labelledby={uid+'-title'} aria-describedby={uid+'-desc'}
      fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round"
      style={{ display:'block', width:'100%', maxWidth:360, margin:'0 auto', height:'auto', breakInside:'avoid' }}>
      <title id={uid+'-title'}>{plate.name}</title>
      <desc id={uid+'-desc'}>{plate.description}</desc>
      <defs><pattern id={pattern} width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1 M0 8L8 0 M7 9L9 7" stroke="currentColor" strokeWidth="1" />
      </pattern></defs>
      {plate.drawing}
    </svg>
    {plate.control && <span aria-live="polite" className="text-sm">{plate.description}</span>}
    <ol style={{ listStyleType:'decimal', paddingInlineStart:'1.4em', margin:0 }}>
      {plate.steps.map((step,i) => <li key={i} style={{ marginBottom:7 }}>{step}</li>)}
    </ol>
    {plate.record && <div>
      <strong>Sample record</strong>
      <dl style={{ margin:0 }}>{plate.record.map(([field,value]) => <div key={field}
        style={{ borderTop:'1px solid var(--edge)', paddingBlock:6, marginTop:5 }}>
        <dt style={{fontWeight:650}}>{field}</dt><dd style={{margin:0}}>{value}</dd>
      </div>)}</dl>
      <small>Copy these headings for your own record. Keep unobserved values blank and note where each limit came from.</small>
    </div>}
  </div>
}

export function DesignFigures({id}:{id:string}) {
  if (!/^(G([1-9]|1[0-2])|W[1-8])$/.test(id)) return null
  return <FigureBody key={id} id={id}/>
}
