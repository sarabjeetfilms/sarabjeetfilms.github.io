import { useState } from 'react';
import { cameraGeometry, cameraIntroConfig } from '../../config/cameraIntro';
import { assetUrl } from '../../utils/media';

/** Original rear-view cinema camera artwork. No external assets or logos. */
export default function CinemaCamera() {
  const [imageFailed, setImageFailed] = useState(false);
  if (cameraIntroConfig.cameraImagePath && !imageFailed) return <img className="cinema-camera" src={assetUrl(cameraIntroConfig.cameraImagePath)} alt="" onError={() => setImageFailed(true)}/>;
  return <svg className="cinema-camera" viewBox={`0 0 ${cameraGeometry.width} ${cameraGeometry.height}`} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="camera-metal" x1="140" y1="200" x2="860" y2="580" gradientUnits="userSpaceOnUse"><stop stopColor="#616263"/><stop offset=".08" stopColor="#27292a"/><stop offset=".42" stopColor="#141617"/><stop offset=".82" stopColor="#0c0d0f"/><stop offset="1" stopColor="#37393a"/></linearGradient>
      <linearGradient id="camera-edge" x1="160" y1="240" x2="680" y2="560" gradientUnits="userSpaceOnUse"><stop stopColor="#a1a09b"/><stop offset=".16" stopColor="#404342"/><stop offset=".5" stopColor="#131516"/><stop offset="1" stopColor="#696a66"/></linearGradient>
      <linearGradient id="camera-handle" x1="460" y1="90" x2="460" y2="205" gradientUnits="userSpaceOnUse"><stop stopColor="#666968"/><stop offset=".12" stopColor="#2f3232"/><stop offset=".6" stopColor="#101213"/><stop offset="1" stopColor="#070809"/></linearGradient>
      <radialGradient id="camera-dial"><stop stopColor="#303334"/><stop offset=".65" stopColor="#17191a"/><stop offset=".82" stopColor="#444746"/><stop offset=".9" stopColor="#0c0e0f"/><stop offset="1" stopColor="#555855"/></radialGradient>
      <radialGradient id="camera-eyepiece"><stop stopColor="#0b1014"/><stop offset=".4" stopColor="#122029"/><stop offset=".53" stopColor="#485158"/><stop offset=".58" stopColor="#080a0c"/><stop offset=".82" stopColor="#1b1e20"/><stop offset="1" stopColor="#050607"/></radialGradient>
      <pattern id="camera-rubber" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#151718"/><path d="m0 5 5-5M-1 1 1-1m3 7 2-2" stroke="#292b2c" strokeWidth=".7"/></pattern>
      <pattern id="camera-knurl" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0v7m3-7v7" stroke="#3b3e3f" strokeWidth="1"/></pattern>
    </defs>
    {/* Top cage and machined carrying handle. */}
    <path d="M286 213v-85q0-24 24-24h352q26 0 26 24v85h-42v-67H328v67Z" fill="url(#camera-handle)" stroke="#575b5a" strokeWidth="1.5"/>
    <rect x="305" y="92" width="365" height="49" rx="11" fill="url(#camera-handle)" stroke="#747771"/>
    <rect x="328" y="100" width="318" height="28" rx="5" fill="url(#camera-rubber)"/>
    {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={345 + i * 31} cy="113" r="4" fill="#07090a" stroke="#4c504e"/>)}
    <path d="M267 210h434l-32-35H299Z" fill="#252829" stroke="#515554"/>
    {/* Rear battery and viewfinder assembly. */}
    <path d="M696 177h132l17 45v222l-24 26H696Z" fill="#0a0c0d" stroke="#424746" strokeWidth="2"/>
    <path d="M708 185h105l14 39H708Z" fill="#333738"/><path d="M819 239v185m-9-176v174" stroke="#232728" strokeWidth="4"/>
    <rect x="115" y="163" width="115" height="89" rx="18" fill="#171a1b" stroke="#535957"/>
    <ellipse cx="145" cy="194" rx="65" ry="52" fill="#0a0c0e" stroke="#3f4443" strokeWidth="3"/>
    <ellipse cx="145" cy="194" rx="48" ry="39" fill="url(#camera-eyepiece)"/>
    <path d="M108 169q38-22 73 0" stroke="#5e6768" strokeOpacity=".5"/>
    {/* Main housing, asymmetric grip and bevels. */}
    <path d="M132 214h663l74 39v276l-36 52H138l-32-33V249Z" fill="url(#camera-metal)" stroke="#646a67" strokeWidth="1.5"/>
    <path d="m132 214 17 19h640l61 30M115 551l30 16h681l34-40" stroke="#92958c" strokeOpacity=".22" strokeWidth="2"/>
    <path d="M766 240h52l37 34v248l-31 42h-58Z" fill="url(#camera-rubber)" stroke="#3d4240"/>
    <path d="M815 272v243m12-230v217m12-201v184" stroke="#050708" strokeWidth="4"/>
    <rect x="125" y="259" width="19" height="261" rx="5" fill="url(#camera-rubber)" stroke="#333837"/>
    {/* Monitor bezel and the measured, independently composited LCD aperture. */}
    <rect x="154" y="242" width="514" height="315" rx="13" fill="url(#camera-edge)" stroke="#787c77"/>
    <rect x="161" y="249" width="500" height="301" rx="10" fill="#080b0d" stroke="#020304" strokeWidth="3"/>
    <rect x="174" y="264" width="472" height="271" rx="3" fill="#020304" stroke="#383e3e"/>
    <rect x="180" y="270" width="460" height="258.75" fill="#080808"/>
    <path d="M181 263h456M166 253v290" stroke="#b3b9ab" strokeOpacity=".17"/>
    <text x="410" y="546" textAnchor="middle" fill="#7b807b" fontFamily="monospace" fontSize="7" letterSpacing="3">SUPER 35 · DIGITAL CINEMA</text>
    {/* Recessed control bank, record key and illuminated status LED. */}
    <rect x="686" y="249" width="72" height="272" rx="9" fill="#111415" stroke="#333938"/>
    <circle cx="722" cy="291" r="24" fill="url(#camera-dial)"/><circle cx="722" cy="291" r="12" fill="#642426" stroke="#b25a50" strokeWidth="1.3"/>
    <circle cx="718" cy="287" r="4" fill="#e47b65" opacity=".18"/>
    <text x="722" y="327" textAnchor="middle" fill="#9a9c91" fontFamily="monospace" fontSize="8" letterSpacing="1">REC</text>
    <circle cx="722" cy="379" r="27" fill="url(#camera-dial)"/>
    <circle cx="722" cy="379" r="21" stroke="url(#camera-knurl)" strokeWidth="9"/>
    <circle cx="722" cy="379" r="10" fill="#242829" stroke="#4b5250"/>
    <path d="m722 359-3 5h6Zm0 40-3-5h6Zm-20-20 5-3v6Zm40 0-5-3v6Z" fill="#7b8079"/>
    {['MENU', 'PLAY', 'DISP'].map((label, i) => <g key={label}><rect x="699" y={421 + i * 28} width="46" height="18" rx="4" fill="#25292a" stroke="#515752"/><text x="722" y={433 + i * 28} textAnchor="middle" fill="#b0b3a8" fontFamily="monospace" fontSize="7" letterSpacing="1">{label}</text></g>)}
    <rect x="562" y="222" width="63" height="8" rx="3" fill="#080c0c" stroke="#333d37"/><rect x="567" y="225" width="13" height="2" fill="#a7b09b"/>
    {/* Vents, cage fasteners and port covers. */}
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${268 + i * 24} 220v12`} stroke="#07090a" strokeWidth="9"/>)}
    {[[136, 242], [136, 547], [787, 251], [831, 530], [283, 191], [674, 191], [169, 254], [654, 254], [169, 544], [654, 544]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4.5" fill="#101415" stroke="#626b65"/><path d={`m${x - 2} ${y + 1} 4-2`} stroke="#7e857d"/></g>)}
    <rect x="184" y="574" width="437" height="16" rx="4" fill="#0a0c0d" stroke="#343937"/>
    <path d="M208 589v13h389v-13" fill="#0b0d0e" stroke="#313635"/>
    <rect x="790" y="365" width="31" height="69" rx="4" fill="#0b0e0e" stroke="#3e4541"/>
    <path d="M798 375v48m8-48v48m8-48v48" stroke="#262e2a"/>
    <text x="212" y="230" fill="#a9ada1" fontFamily="monospace" fontSize="7" letterSpacing="2.2">CINEMA CAMERA / 01</text>
  </svg>;
}
