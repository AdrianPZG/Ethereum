export type SceneId = 'cafe' | 'office' | 'call' | 'airport' | 'park' | 'livingroom';

const INK = '#14163a';
const COBALT = '#2438d6';
const YOLK = '#ffc83d';
const CORAL = '#ff7f6e';
const MINT = '#2f9e78';
const SKY = '#a9c7ff';

const ART: Record<SceneId, React.ReactNode> = {
  cafe: (
    <>
      <rect width="640" height="360" fill="#ffd98a" />
      <rect y="262" width="640" height="98" fill="#a4553a" />
      <rect x="36" y="56" width="150" height="128" rx="6" fill={INK} />
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M58 86h76M58 112h104M58 138h60M58 160h88" opacity=".8" /></g>
      <path d="M430 128h180M430 196h180" stroke="#a4553a" strokeWidth="10" />
      {[446, 486, 526, 566].map((x, i) => <path key={x} d={`M${x} 92h28v26a8 8 0 0 1-8 8h-12a8 8 0 0 1-8-8z`} fill={[COBALT, '#fff', CORAL, MINT][i]} />)}
      {[452, 508, 562].map((x, i) => <rect key={x} x={x} y="150" width="34" height="42" rx="4" fill={[CORAL, MINT, COBALT][i]} />)}
      <path d="M250 0v44M390 0v44" stroke={INK} strokeWidth="4" /><path d="M222 74a28 30 0 0 1 56 0zM362 74a28 30 0 0 1 56 0z" fill={COBALT} />
      <rect y="250" width="640" height="16" fill="#7b3a27" />
      <g><rect x="488" y="206" width="66" height="46" rx="6" fill="#fff" /><path d="M554 216c22-2 22 26 0 24" stroke="#fff" strokeWidth="7" fill="none" /></g>
    </>
  ),
  office: (
    <>
      <rect width="640" height="360" fill="#cfe0ff" />
      <rect x="40" y="36" width="190" height="150" rx="4" fill="#fff" /><rect x="50" y="46" width="170" height="130" fill={SKY} />
      <path d="M50 176v-50h34v-26h30v44h28V86h32v58h24v-20h22v52z" fill={COBALT} />
      <path d="M135 36v150M40 110h190" stroke="#fff" strokeWidth="8" />
      <rect y="276" width="640" height="84" fill="#8fa9e6" />
      <rect x="430" y="70" width="164" height="206" rx="4" fill="#f6f8ff" />
      {[84, 148, 212].map((y) => <rect key={y} x="442" y={y} width="140" height="54" fill="#a9bdf0" />)}
      {[450, 466, 482, 500, 520].map((x, i) => <rect key={x} x={x} y="94" width="12" height="44" fill={[CORAL, YOLK, MINT, INK, COBALT][i]} />)}
      <circle cx="548" cy="188" r="13" fill={YOLK} /><rect x="456" y="226" width="60" height="40" fill={CORAL} />
      <path d="M392 276v-32h34v32z" fill={CORAL} /><path d="M409 244c-30-18-28-50-16-66 8 16 14 30 16 40 2-20 10-40 28-48 4 28-6 60-28 74z" fill={MINT} />
    </>
  ),
  call: (
    <>
      <rect width="640" height="360" fill="#5367e6" />
      <rect x="30" y="34" width="150" height="112" rx="10" fill={YOLK} /><circle cx="105" cy="82" r="22" fill="#b97849" /><path d="M62 146c4-30 24-36 43-36s39 6 43 36z" fill={INK} />
      <rect x="30" y="166" width="150" height="112" rx="10" fill={CORAL} /><circle cx="105" cy="214" r="22" fill="#f3c9a5" /><path d="M62 278c4-30 24-36 43-36s39 6 43 36z" fill="#fff" />
      <rect x="460" y="34" width="150" height="112" rx="10" fill={MINT} /><circle cx="535" cy="82" r="22" fill="#6e432b" /><path d="M492 146c4-30 24-36 43-36s39 6 43 36z" fill={YOLK} />
      <rect x="460" y="166" width="150" height="112" rx="10" fill="#fff" />
      <path d="M482 254v-30M508 254v-52M534 254v-40M560 254v-66M586 254v-54" stroke={COBALT} strokeWidth="14" />
      <rect y="306" width="640" height="54" fill={INK} />
    </>
  ),
  airport: (
    <>
      <rect width="640" height="360" fill={SKY} />
      <path d="M0 220c80-20 150-8 220-14s260-20 420 0v80H0z" fill="#7fc2a8" />
      <g fill="#fff"><path d="M428 128h120c30 0 52 14 62 30-14 12-36 14-62 14H416c-14 0-18-10-14-20l-16-46h22z" /><path d="M480 160l-40 44h26l58-44z" fill={CORAL} /></g>
      <g fill={COBALT}><circle cx="462" cy="146" r="5" /><circle cx="484" cy="146" r="5" /><circle cx="506" cy="146" r="5" /><circle cx="528" cy="146" r="5" /></g>
      <path d="M210 0v270M430 0v270" stroke="#fff" strokeWidth="10" /><path d="M0 266h640" stroke="#fff" strokeWidth="14" />
      <rect y="272" width="640" height="88" fill="#dfe6fb" />
      <rect x="28" y="40" width="166" height="96" rx="6" fill={INK} />
      <g strokeWidth="7" strokeLinecap="round"><path d="M46 64h58M46 88h70M46 112h50" stroke="#fff" /><path d="M146 64h30M146 88h30" stroke={YOLK} /><path d="M146 112h30" stroke={CORAL} /></g>
      <path d="M92 214v-22h34v22" stroke={INK} strokeWidth="7" fill="none" /><rect x="68" y="214" width="82" height="96" rx="10" fill={CORAL} /><path d="M92 226v72M126 226v72" stroke="#fff" strokeWidth="5" opacity=".7" />
    </>
  ),
  park: (
    <>
      <rect width="640" height="360" fill="#bfe0ff" />
      <circle cx="540" cy="74" r="38" fill={YOLK} />
      <path d="M96 84a22 22 0 0 1 42-8 18 18 0 0 1 28 16 14 14 0 0 1-4 26H92a18 18 0 0 1 4-34z" fill="#fff" />
      <path d="M0 230c120-60 260-50 380-20s200 10 260-10v160H0z" fill="#74c69d" /><path d="M0 290c160-40 400-30 640-10v80H0z" fill={MINT} />
      <path d="M78 270V170" stroke="#7b3a27" strokeWidth="16" /><circle cx="78" cy="156" r="54" fill="#23795c" /><circle cx="112" cy="184" r="32" fill="#2f9e78" />
      <path d="M560 262v-76" stroke="#7b3a27" strokeWidth="14" /><circle cx="560" cy="168" r="42" fill="#23795c" />
      <g stroke="#7b3a27" strokeWidth="10" strokeLinecap="round"><path d="M424 246h96M424 264h96M438 268v34M506 268v34" /></g>
    </>
  ),
  livingroom: (
    <>
      <rect width="640" height="360" fill="#ffb7a8" />
      <rect y="284" width="640" height="76" fill="#d9705f" />
      <rect x="40" y="58" width="180" height="112" rx="8" fill={INK} /><rect x="50" y="68" width="160" height="92" rx="3" fill={COBALT} /><path d="M116 92v44l38-22z" fill={YOLK} />
      <rect x="30" y="214" width="200" height="70" rx="4" fill="#fff" /><path d="M130 214v70" stroke="#ffb7a8" strokeWidth="6" />
      <path d="M598 284V120" stroke={INK} strokeWidth="7" /><path d="M566 124l14-48h36l14 48z" fill={YOLK} />
      <rect x="420" y="64" width="76" height="92" fill="#fff" /><circle cx="458" cy="100" r="18" fill={CORAL} /><path d="M428 148l24-26 14 14 10-10 14 22z" fill={MINT} />
      <path d="M396 284v-76a18 18 0 0 1 18-18h122a18 18 0 0 1 18 18v76z" fill={MINT} /><rect x="378" y="232" width="194" height="60" rx="14" fill="#23795c" />
    </>
  ),
};

export function Scene({ id }: { id: SceneId }) {
  return <svg className="scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{ART[id]}</svg>;
}
