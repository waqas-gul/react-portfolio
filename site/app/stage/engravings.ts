// Schematic line drawings engraved on each layer plate (visible when the stack separates).
// Generic drawings made for this site; they depict no real system. One source for both tiers:
// the CSS tier inlines them, the WebGL tier rasterises them into textures.
// viewBox matches the plate: 206 x 96 units.

const S = `fill="none" stroke="currentColor" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"`;
const F = `fill="currentColor" stroke="none"`;

const interfaceArt = `
<rect x="28" y="14" width="150" height="68" ${S}/>
<line x1="28" y1="24" x2="178" y2="24" ${S}/>
<circle cx="34" cy="19" r="1.4" ${F}/><circle cx="39" cy="19" r="1.4" ${F}/><circle cx="44" cy="19" r="1.4" ${F}/>
${Array.from({ length: 11 }, (_, i) => `<line x1="${40.5 + i * 12.5}" y1="28" x2="${40.5 + i * 12.5}" y2="78" ${S} opacity="0.35"/>`).join("")}
<rect x="36" y="30" width="62" height="8" ${S}/>
<rect x="36" y="44" width="40" height="30" ${S}/><rect x="82" y="44" width="40" height="30" ${S}/><rect x="128" y="44" width="42" height="30" ${S}/>`;

const appsArt = `
<rect x="30" y="16" width="32" height="64" rx="6" ${S}/>
<line x1="41" y1="20.5" x2="51" y2="20.5" ${S}/>
<rect x="34" y="26" width="24" height="10" ${S}/><rect x="34" y="40" width="24" height="6" ${S}/><rect x="34" y="50" width="24" height="6" ${S}/>
<rect x="80" y="18" width="98" height="62" rx="2" ${S}/>
<line x1="80" y1="27" x2="178" y2="27" ${S}/>
<circle cx="85" cy="22.5" r="1.4" ${F}/><circle cx="90" cy="22.5" r="1.4" ${F}/><circle cx="95" cy="22.5" r="1.4" ${F}/>
<rect x="86" y="32" width="22" height="42" ${S}/><rect x="114" y="32" width="58" height="18" ${S}/><rect x="114" y="56" width="58" height="18" ${S}/>`;

const node = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="5" ${S}/><circle cx="${x}" cy="${y}" r="1.5" ${F}/>`;
const servicesArt = `
${node(36, 48)}${node(80, 24)}${node(80, 72)}${node(128, 48)}${node(172, 30)}${node(172, 70)}
<path d="M41 46 L75 26 M41 50 L75 70 M85 25 L123 46 M85 71 L123 50 M133 46 L167 31 M133 50 L167 68" ${S}/>
<path d="M120 44.5 L123 46 L120.6 48.4 M164 31.6 L167 31 L165.2 33.8 M164.4 66.2 L167 68 L163.8 68.6" ${S}/>`;

const dataArt = `
<rect x="34" y="16" width="138" height="64" ${S}/>
${[28, 40, 52, 64].map((y) => `<line x1="34" y1="${y}" x2="172" y2="${y}" ${S} opacity="${y === 28 ? 1 : 0.5}"/>`).join("")}
${[66, 108, 140].map((x) => `<line x1="${x}" y1="16" x2="${x}" y2="80" ${S} opacity="0.6"/>`).join("")}
<circle cx="42" cy="22" r="2.2" ${S}/><line x1="44.2" y1="22" x2="52" y2="22" ${S}/><line x1="49" y1="22" x2="49" y2="24.5" ${S}/>
${[34, 46, 58, 70].map((y) => `<line x1="40" y1="${y}" x2="58" y2="${y}" ${S} opacity="0.7"/><line x1="72" y1="${y}" x2="100" y2="${y}" ${S} opacity="0.5"/>`).join("")}`;

const box = (x: number, label: string) =>
  `<rect x="${x}" y="36" width="42" height="24" ${S}/><text x="${x + 21}" y="51" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7" fill="currentColor">${label}</text>`;
const deliveryArt = `
${box(24, "build")}${box(82, "sign")}${box(140, "release")}
<path d="M66 48 L80 48 M124 48 L138 48 M76.5 45.5 L80 48 L76.5 50.5 M134.5 45.5 L138 48 L134.5 50.5" ${S}/>
<path d="M24 70 L182 70" ${S} opacity="0.4" stroke-dasharray="2 3"/>`;

const devicesArt = `
${[10, 18, 26].map((r) => `<path d="M${103 - r} 48 A${r} ${r} 0 0 1 ${103 + r} 48" ${S} opacity="${1.2 - r / 30}"/>`).join("")}
<circle cx="103" cy="48" r="2.2" ${F}/>
<path d="M48 40 C48 30 62 28 66 36 C69 42 66 50 60 52 L58 66 C57 70 51 70 50 66 L50 52 C48 50 48 46 48 40 Z" ${S}/>
<path d="M158 40 C158 30 144 28 140 36 C137 42 140 50 146 52 L148 66 C149 70 155 70 156 66 L156 52 C158 50 158 46 158 40 Z" ${S}/>`;

export const ENGRAVINGS = [interfaceArt, appsArt, servicesArt, dataArt, deliveryArt, devicesArt];

export function engravingSvg(i: number, colour = "#E9EAED") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 206 96" width="1236" height="576" style="color:${colour}">${ENGRAVINGS[i]}</svg>`;
}
