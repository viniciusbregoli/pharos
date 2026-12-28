import type { Album } from "./records.ts";

const paper = "#f5edd6";
const ink = "#191a17";
const palettes = [
  ["#fa5624", ink], ["#1d43ad", paper], ["#c1deca", "#152e2c"], ["#ffb4c6", "#a7192c"],
  ["#092f32", "#ff8039"], ["#c4b4ed", "#473594"], ["#f8cf46", "#191713"], ["#21201e", "#f7ecce"],
  ["#e1e5ca", "#234e39"], ["#82b5db", "#182747"], ["#fbebce", "#c02c17"], ["#311c44", "#ff8664"],
];
const repeat = (count: number, draw: (n: number) => React.ReactNode) => Array.from({ length: count }, (_, i) => draw(i));

function print(cover: number, title: string, artist: string) {
  const [, color] = palettes[cover];
  const label = (text: string, x: number, y: number, size: number, width: number) =>
    <text x={x} y={y} fontSize={size} fontWeight="800" letterSpacing="-1.5" textLength={width} lengthAdjust="spacingAndGlyphs">{text}</text>;
  const credit = <text x="15" y="283" fontSize="10" fontWeight="600" letterSpacing="1.5">{artist.toUpperCase().slice(0, 26)}</text>;
  switch (cover) {
    case 0:
      return <>
        {label(title.toUpperCase(), 13, 52, 48, 274)}
        <path d="M15 63H286" stroke={ink} strokeWidth="2"/>
        <text x="15" y="79" fontWeight="bold" fontSize="12">{artist.toUpperCase().slice(0, 22)}</text>
        <text x="283" y="79" fontFamily="monospace" fontSize="10" textAnchor="end">STEREO</text>
        <g transform="rotate(-26 150 195)">
          {repeat(16, i => <circle key={i} cx={150+i*3.8} cy="196" r={96-i*3.9} fill="none" stroke={ink} strokeWidth={1+i*.43}/>)}
          <circle cx="211" cy="196" r="37" fill={ink}/><circle cx="211" cy="196" r="8" fill={paper}/>
        </g>
      </>;
    case 1:
      return <>
        <g transform="translate(169 217) rotate(-19) scale(.91)">
          {repeat(11, i => <ellipse key={i} rx={18+i%3*4} ry={76+i%4*6} cy="-80" transform={`rotate(${i*360/11})`}/>)}
          <circle r="31" fill="#ffc532"/>
        </g>
        <text x="16" y="55" fontFamily="Georgia,serif" fontStyle="italic" fontSize="55" letterSpacing="-2" textLength="260" lengthAdjust="spacingAndGlyphs">{title}</text>
        <text x="20" y="80" fontSize="11" letterSpacing="2.2">{artist.toUpperCase().slice(0, 23)}</text>
      </>;
    case 2:
      return <>
        {label(title, 14, 38, 30, 173)}
        <text x="282" y="35" textAnchor="end" fontSize="10" letterSpacing="1">{artist.toUpperCase().slice(0, 13)}</text>
        {repeat(46, i => <path key={i} d={`M -5 ${110+i*4} C 67 ${-18+i*9} 93 ${230+i*1.5} 163 ${120+i*3} S 254 ${70+i*5.4} 306 ${117+i*3.8}`} stroke={color} strokeWidth="2" fill="none"/>)}
        <circle cx="18" cy="282" r="4"/><circle cx="29" cy="282" r="4"/>
      </>;
    case 3:
      return <>
        <g transform="translate(94 110) rotate(22)">
          {repeat(7, i => <path key={i} d="M0 10 Q-54 -71 -36 -113 Q12 -168 36 -103 Q48 -50 0 10" transform={`rotate(${i*360/7})`}/>)}
          <circle r="21" fill="#37152a"/>
        </g>
        <g transform="translate(276 211) rotate(-12)" fill="#e84227">
          {repeat(8,i=><ellipse key={i} cy="-59" rx="27" ry="69" transform={`rotate(${i*45})`}/>)}
        </g>
        <g fill="#341122">{label(title, 14, 261, 54, 272)}{credit}</g>
      </>;
    case 4:
      return <>
        <circle cx="150" cy="128" r="90"/>
        <rect y="133" width="300" height="166" fill="#092f32"/>
        {repeat(21, i => <path key={i} d={`M${i*3} ${135+i*5}q40 -5 75 0t75 0t75 0t75 0`} fill="none" stroke={i<6?color:"#64ad9f"} strokeWidth={4-i*.12}/>)}
        <text x="150" y="273" textAnchor="middle" fontSize="31" letterSpacing="6" fontFamily="Georgia,serif" fill={paper} textLength="242" lengthAdjust="spacingAndGlyphs">{title.toUpperCase()}</text>
      </>;
    case 5:
      return <>
        <g transform="translate(7 24) rotate(32 150 150) scale(.95)">
          {repeat(22,i=><ellipse key={i} cx="150" cy={103+i*5} rx={112-i*.6} ry={43+i*.6} fill="none" stroke={color} strokeWidth="2"/>)}
        </g>
        {label(title, 12, 48, 47, 225)}{credit}
      </>;
    case 6:
      return <>
        {repeat(8,i=><g key={i} transform={`translate(${i*37.5} ${i%2?-37:0})`}>
          {repeat(5,j=><path key={j} d={`M0 ${j*75} h37.5 v37.5 h-37.5z`} />)}
        </g>)}
        <g transform="rotate(-8 150 150)">
          <rect x="-5" y="94" height="110" width="310" fill="#f8cf46"/>
          {label(title.toUpperCase(), 12, 171, 66, 275)}
        </g>
      </>;
    case 7:
      return <>
        {repeat(8,i=><rect key={i} x={14+i*34} y={26+Math.sin(i*2)*22} width="30" height={130+i*4} rx="15" fill={["#ed4927",paper,"#5679d4",paper][i%4]}/>)}
        {label(title.toUpperCase(), 14, 258, 59, 270)}{credit}
      </>;
    case 8:
      return <>
        {repeat(8, i=><path key={i} d={`M0 ${85+i*23}L${85+i*20} ${34+i*16} L300 ${113+i*24}V300H0Z`} fill={color} opacity=".42"/>)}
        <g fill={paper}>{label(title, 16, 255, 59, 238)}{credit}</g>
      </>;
    case 9:
      return <>
        {repeat(9,i=><circle key={i} cx={55+i*23} cy={79+i*18} r={36+i*4} fill={i%2?color:paper}/>)}
        {label(title, 16, 42, 30, 132)}{credit}
      </>;
    case 10:
      return <>
        {repeat(15,i=><g key={i}>{repeat(12,j=><circle key={j} cx={10+i*20} cy={70+j*20} r={6+4*Math.sin((i+j)*.6)}/>)}</g>)}
        {label(title.toUpperCase(), 12, 46, 50, 270)}
      </>;
    default:
      return <>
        {repeat(15,i=><rect key={i} x={i*6-10} y={i*6+70} width={320-i*12} height="235" rx="16" stroke={color} fill="none" strokeWidth="2"/>)}
        {label(title, 13, 52, 61, 245)}
      </>;
  }
}

export function Sleeve({ album }: { album: Album }) {
  const [base, ink] = palettes[album.cover];
  return (
    <span className="sleeve" aria-hidden="true">
      <span className="vinyl" />
      <svg viewBox="0 0 300 300" fill={ink} overflow="hidden">
        <rect width="300" height="300" fill={base} />
        {print(album.cover, album.title, album.artist)}
        <rect width="300" height="300" filter="url(#grain)" opacity=".21" style={{mixBlendMode:"multiply"}} />
      </svg>
    </span>
  );
}
