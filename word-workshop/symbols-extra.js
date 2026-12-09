/* ============================================================
   Word Workshop — original PECS-style symbol set, part 2:
   actions, school, story scenes, extras.

   Same rules as symbols.js: hand-drawn flat SVG on a 100x100
   card, one clear subject, bold outlines via the shared
   symSvg() wrapper. Nothing traced from the PCS library.
   ============================================================ */

const SYMBOLS_EXTRA = {

/* ---------- Actions ---------- */

'act-run': `
<circle cx="58" cy="22" r="9" fill="#f2c9a0"/>
<path d="M52 34 l-8 20 14 8 6 -18" fill="#5fb7e8"/>
<path d="M44 54 l-14 16 M58 62 l4 22" fill="none" stroke="#3d94c9" stroke-width="7" stroke-linecap="round"/>
<path d="M46 40 l-16 6 M60 42 l14 10" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<g stroke="#9ca3af" stroke-width="4" stroke-linecap="round" fill="none">
<path d="M14 40 h14 M10 54 h12 M14 68 h14"/></g>`,

'act-jump': `
<circle cx="50" cy="18" r="9" fill="#f2c9a0"/>
<path d="M50 30 v22 M50 52 l-12 14 M50 52 l12 14" fill="none" stroke="#5fb7e8" stroke-width="7" stroke-linecap="round"/>
<path d="M42 36 l-14 -8 M58 36 l14 -8" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<path d="M26 84 q24 8 48 0" fill="none" stroke="#9ca3af" stroke-width="4"/>
<g stroke="#f7d354" stroke-width="4" stroke-linecap="round" fill="none">
<path d="M20 62 l-8 4 M80 62 l8 4"/></g>`,

'act-eat': `
<circle cx="34" cy="34" r="14" fill="#f2c9a0"/>
<path d="M22 52 q12 -8 24 0 v14 h-24 Z" fill="#5fb7e8"/>
<ellipse cx="66" cy="72" rx="26" ry="8" fill="#ffffff"/>
<path d="M40 72 q6 -20 26 -20 q20 0 26 20" fill="none"/>
<circle cx="66" cy="60" r="7" fill="#f2913d"/>
<path d="M56 44 q0 -12 10 -14" fill="none" stroke="#9ca3af" stroke-width="4"/>
<path d="M76 44 q6 -8 4 -16 M84 48 q8 -4 10 -12" fill="none" stroke="#9ca3af" stroke-width="4"/>`,

'act-sleep': `
<circle cx="38" cy="44" r="16" fill="#f2c9a0"/>
<path d="M30 44 q8 6 16 0" fill="none" stroke-width="4"/>
<path d="M22 66 h48 a6 6 0 0 1 6 6 v10 h-60 v-10 a6 6 0 0 1 6 -6 Z" fill="#c9d8e8"/>
<path d="M22 66 q0 -12 16 -12 q16 0 16 12" fill="#f2c9a0"/>
<g fill="none" stroke="#5fb7e8" stroke-width="5" stroke-linecap="round" font-weight="800">
<path d="M64 34 h14 l-14 14 h14"/></g>`,

'act-read': `
<circle cx="30" cy="26" r="9" fill="#f2c9a0"/>
<path d="M24 38 l-4 22 16 4 4 -20" fill="#e879a0"/>
<path d="M36 44 l14 8" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<path d="M44 50 h44 v30 h-44 Z" fill="#ffffff"/>
<path d="M44 50 q10 -6 22 -2 q12 -4 22 2" fill="none"/>
<path d="M66 48 v32" fill="none"/>
<path d="M50 58 h10 M50 66 h10 M72 58 h10 M72 66 h10" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M20 60 l-6 24" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>`,

'act-write': `
<circle cx="32" cy="28" r="9" fill="#f2c9a0"/>
<path d="M26 40 l-4 20 16 4 4 -18" fill="#68c25a"/>
<path d="M38 48 l16 10" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<rect x="44" y="52" width="44" height="34" rx="4" fill="#ffffff"/>
<path d="M50 64 h32 M50 74 h20" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M60 56 l14 -16 8 6 -14 16 -10 2 Z" fill="#f7d354"/>`,

'act-swim': `
<circle cx="66" cy="34" r="9" fill="#f2c9a0"/>
<path d="M58 44 q-16 6 -30 2" fill="none" stroke="#5fb7e8" stroke-width="8" stroke-linecap="round"/>
<path d="M56 46 l14 14 M40 50 l-16 12" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<g fill="none" stroke="#5fb7e8" stroke-width="4" stroke-linecap="round">
<path d="M10 66 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 20 0"/>
<path d="M10 80 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 20 0"/></g>`,

'act-sing': `
<circle cx="40" cy="30" r="12" fill="#f2c9a0"/>
<path d="M34 44 q-6 18 4 30 l16 -4 q-6 -18 -2 -28 Z" fill="#e879a0"/>
<path d="M46 42 l14 -6" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="44" cy="46" rx="7" ry="9" fill="var(--text)" stroke="none"/>
<g fill="#f7d354" stroke="var(--text)" stroke-width="3">
<circle cx="70" cy="52" r="8"/><path d="M78 52 v-26 l14 -4 v26"/></g>`,

'act-dance': `
<circle cx="48" cy="20" r="9" fill="#f2c9a0"/>
<path d="M48 30 v22 M48 52 l-14 22 M48 52 l16 18" fill="none" stroke="#e879a0" stroke-width="7" stroke-linecap="round"/>
<path d="M42 38 l-16 -4 M54 38 l16 -10" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<g fill="#f7d354" stroke="var(--text)" stroke-width="3">
<path d="M16 66 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 Z"/>
<path d="M84 30 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 Z"/></g>`,

'act-climb': `
<path d="M76 10 v80" fill="none" stroke="#a16207" stroke-width="6"/>
<g stroke="#a16207" stroke-width="5" stroke-linecap="round">
<path d="M76 26 h-20 M76 48 h-20 M76 70 h-20"/></g>
<circle cx="46" cy="30" r="8" fill="#f2c9a0"/>
<path d="M46 38 v18 M46 56 l-8 14 M46 56 l10 12" fill="none" stroke="#68c25a" stroke-width="6" stroke-linecap="round"/>
<path d="M44 44 l14 -8 M44 50 l14 6" fill="none" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`,

'act-cook': `
<path d="M34 44 h32 v30 a8 8 0 0 1 -8 8 h-16 a8 8 0 0 1 -8 -8 Z" fill="#9aa3b2"/>
<path d="M30 44 h40" fill="none" stroke-width="5"/>
<path d="M42 44 v-6 h16 v6" fill="none"/>
<g fill="none" stroke="#9ca3af" stroke-width="4" stroke-linecap="round">
<path d="M42 30 q-4 -8 2 -14 M54 30 q-4 -8 2 -14 M66 32 q-4 -8 2 -14"/></g>
<circle cx="78" cy="62" r="10" fill="#f2913d"/>`,

'act-throw': `
<circle cx="34" cy="26" r="9" fill="#f2c9a0"/>
<path d="M34 36 v20 M34 56 l-10 20 M34 56 l12 18" fill="none" stroke="#5fb7e8" stroke-width="7" stroke-linecap="round"/>
<path d="M36 42 l18 -10 M36 48 l14 8" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<circle cx="72" cy="26" r="12" fill="#f2913d"/>
<path d="M62 26 q10 -6 20 0" fill="none" stroke="#c96f1e"/>
<g stroke="#9ca3af" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="6 6">
<path d="M54 40 q14 -8 16 -14"/></g>`,

'act-measure': `
<rect x="14" y="42" width="72" height="22" rx="4" fill="#f7d354"/>
<path d="M24 42 v10 M34 42 v14 M44 42 v10 M54 42 v14 M64 42 v10 M74 42 v14" fill="none" stroke="#a8842f" stroke-width="3"/>
<path d="M14 74 h72" fill="none" stroke="#e05252" stroke-width="4"/>
<path d="M14 68 v12 M86 68 v12" fill="none" stroke="#e05252" stroke-width="4"/>
<circle cx="66" cy="26" r="9" fill="#f2c9a0"/>
<path d="M60 34 l-8 8 M72 34 l6 8" fill="none" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>`,

'act-carry': `
<circle cx="30" cy="26" r="9" fill="#f2c9a0"/>
<path d="M30 36 v22 M30 58 l-8 22 M30 58 l10 22" fill="none" stroke="#68c25a" stroke-width="7" stroke-linecap="round"/>
<path d="M32 44 l14 8" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<rect x="44" y="44" width="38" height="30" rx="4" fill="#d9a35f"/>
<path d="M44 56 h38" fill="none" stroke="#a16207"/>
<path d="M56 44 v-6 h14 v6" fill="none" stroke="#a16207"/>
<path d="M44 74 h38" fill="none"/>`,

'act-whisper': `
<circle cx="36" cy="44" r="16" fill="#f2c9a0"/>
<path d="M28 44 q8 6 16 0" fill="none" stroke-width="4"/>
<path d="M50 52 l16 8" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<g fill="#ffffff" stroke="var(--text)" stroke-width="4">
<path d="M60 34 h26 a6 6 0 0 1 6 6 v14 a6 6 0 0 1 -6 6 h-16 l-10 10 v-10 a6 6 0 0 1 -6 -6 v-14 a6 6 0 0 1 6 -6 Z"/></g>
<g fill="none" stroke="#9ca3af" stroke-width="3" stroke-linecap="round">
<path d="M66 44 h12 M66 52 h8"/></g>`,

'act-analyze': `
<circle cx="40" cy="30" r="10" fill="#f2c9a0"/>
<path d="M34 42 l-4 22 16 4 4 -20" fill="#5fb7e8"/>
<path d="M44 52 l12 6" fill="none" stroke="#f2c9a0" stroke-width="5" stroke-linecap="round"/>
<g fill="none" stroke="#9ca3af" stroke-width="3">
<path d="M62 78 v-14 M72 78 v-24 M82 78 v-10"/></g>
<circle cx="72" cy="40" r="16" fill="none" stroke="#5fb7e8" stroke-width="5"/>
<path d="M84 52 l10 10" fill="none" stroke="#5fb7e8" stroke-width="6" stroke-linecap="round"/>`,

'act-compare': `
<circle cx="22" cy="24" r="8" fill="#f2c9a0"/>
<circle cx="78" cy="24" r="8" fill="#f2c9a0"/>
<rect x="10" y="36" width="30" height="40" rx="4" fill="#5fb7e8"/>
<rect x="60" y="36" width="30" height="40" rx="4" fill="#e879a0"/>
<path d="M44 56 h12" fill="none" stroke="#9ca3af" stroke-width="4"/>
<path d="M44 56 l6 -5 v10 Z M56 56 l-6 -5 v10 Z" fill="#9ca3af" stroke="none"/>
<path d="M16 46 h18 M16 56 h12 M66 46 h18 M66 56 h12" fill="none" stroke="#ffffff" stroke-width="3"/>`,

'act-predict': `
<circle cx="30" cy="30" r="9" fill="#f2c9a0"/>
<path d="M30 40 v20 M30 60 l-8 20 M30 60 l10 20" fill="none" stroke="#a879d0" stroke-width="7" stroke-linecap="round"/>
<path d="M32 46 l14 4" fill="none" stroke="#f2c9a0" stroke-width="6" stroke-linecap="round"/>
<path d="M50 62 q14 -34 36 -34" fill="none" stroke="#9ca3af" stroke-width="4" stroke-dasharray="7 6"/>
<path d="M86 28 l-4 -12 M86 28 l-12 4" fill="none" stroke="#9ca3af" stroke-width="4"/>
<g fill="none" stroke="#f7d354" stroke-width="4" stroke-linecap="round">
<path d="M56 30 l4 -8 M70 24 l2 -8"/></g>`,

'act-summarize': `
<rect x="24" y="16" width="52" height="68" rx="5" fill="#ffffff"/>
<path d="M32 30 h36 M32 42 h36 M32 54 h24" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M32 70 h36 M32 80 h20" fill="none" stroke="#5fb7e8" stroke-width="5"/>
<path d="M74 66 l10 -6 v12 Z" fill="#f7d354"/>`,

/* ---------- School ---------- */

'school-book': `
<path d="M50 30 q-12 -10 -30 -8 v50 q18 -2 30 8 Z" fill="#e879a0"/>
<path d="M50 30 q12 -10 30 -8 v50 q-18 -2 -30 8 Z" fill="#5fb7e8"/>
<path d="M50 30 v50" fill="none" stroke="var(--text)"/>
<path d="M28 38 q12 -2 20 4 M28 50 q12 -2 20 4 M72 38 q-12 -2 -20 4 M72 50 q-12 -2 -20 4" fill="none" stroke="#ffffff" stroke-width="3"/>`,

'school-pencil': `
<path d="M64 18 l16 16 -44 44 -20 4 4 -20 Z" fill="#f7d354"/>
<path d="M64 18 l16 16 -8 8 -16 -16 Z" fill="#e879a0"/>
<path d="M20 78 l12 -4 -8 -8 Z" fill="var(--text)" stroke="none"/>
<path d="M34 66 l10 10" fill="none" stroke="#a8842f"/>`,

'school-chair': `
<path d="M30 20 h40 v34 h-40 Z" fill="#5fb7e8"/>
<path d="M26 54 h48 v10 h-48 Z" fill="#3d94c9"/>
<path d="M32 64 v20 M68 64 v20" fill="none" stroke-width="6"/>
<path d="M30 34 h40" fill="none" stroke="#ffffff" stroke-width="3"/>`,

'school-clock': `
<circle cx="50" cy="52" r="34" fill="#ffffff"/>
<circle cx="50" cy="52" r="28" fill="none" stroke="#e8eef4" stroke-width="4"/>
<path d="M50 52 v-16 M50 52 l14 8" fill="none" stroke="var(--text)" stroke-width="5" stroke-linecap="round"/>
<circle cx="50" cy="52" r="4" fill="#e05252" stroke="none"/>
<g fill="var(--text)" stroke="none">
<circle cx="50" cy="26" r="3"/><circle cx="76" cy="52" r="3"/>
<circle cx="50" cy="78" r="3"/><circle cx="24" cy="52" r="3"/></g>`,

'school-bag': `
<path d="M24 42 h52 a6 6 0 0 1 6 6 v30 a6 6 0 0 1 -6 6 h-52 a6 6 0 0 1 -6 -6 v-30 a6 6 0 0 1 6 -6 Z" fill="#e05252"/>
<path d="M36 42 q0 -16 14 -16 q14 0 14 16" fill="none" stroke-width="5"/>
<path d="M18 58 h64" fill="none" stroke="#a83232"/>
<rect x="42" y="54" width="16" height="12" rx="3" fill="#f7d354"/>`,

'school-teacher': `
<circle cx="50" cy="26" r="13" fill="#f2c9a0"/>
<path d="M37 24 q13 -16 26 0 q-4 -10 -13 -10 q-9 0 -13 10" fill="#7c4a12"/>
<path d="M34 84 v-26 a16 16 0 0 1 32 0 v26" fill="#68c25a"/>
<path d="M44 44 l6 8 6 -8" fill="none" stroke="#ffffff" stroke-width="3"/>
<rect x="66" y="52" width="24" height="18" rx="3" fill="#ffffff"/>
<path d="M70 58 h16 M70 64 h10" fill="none" stroke="#9ca3af" stroke-width="3"/>`,

'school-ruler': `
<rect x="12" y="40" width="76" height="22" rx="3" fill="#f7d354" transform="rotate(-8 50 51)"/>
<g stroke="#a8842f" stroke-width="3" fill="none" transform="rotate(-8 50 51)">
<path d="M24 40 v10 M36 40 v14 M48 40 v10 M60 40 v14 M72 40 v10 M84 40 v14"/></g>`,

'school-eraser': `
<path d="M26 58 q0 -16 18 -16 h30 q10 0 10 10 v20 q0 10 -10 10 h-30 q-18 0 -18 -16 Z" fill="#f6c6d4"/>
<path d="M62 42 h12 q10 0 10 10 v20 q0 10 -10 10 h-12 Z" fill="#ffffff"/>
<path d="M40 76 h40" fill="none" stroke="#e8a5b8"/>
<path d="M34 52 h20" fill="none" stroke="#e8a5b8"/>`,

'school-notebook': `
<rect x="26" y="16" width="48" height="70" rx="4" fill="#ffffff"/>
<rect x="26" y="16" width="10" height="70" fill="#5fb7e8" stroke="none"/>
<g stroke="#9ca3af" stroke-width="3" fill="none">
<path d="M44 34 h24 M44 46 h24 M44 58 h24 M44 70 h16"/></g>
<g stroke="#3d94c9" stroke-width="3" fill="none">
<path d="M31 28 h-8 M31 42 h-8 M31 56 h-8 M31 70 h-8"/></g>`,

'school-scissors': `
<g fill="none" stroke="#9ca3af" stroke-width="6" stroke-linecap="round">
<path d="M32 20 L66 64 M68 20 L34 64"/></g>
<circle cx="30" cy="74" r="11" fill="none" stroke="#e879a0" stroke-width="6"/>
<circle cx="70" cy="74" r="11" fill="none" stroke="#5fb7e8" stroke-width="6"/>
<circle cx="50" cy="46" r="5" fill="var(--text)" stroke="none"/>`,

'school-library': `
<path d="M18 84 v-46 q14 -14 32 -14 q18 0 32 14 v46" fill="#a879d0"/>
<path d="M18 84 h64" fill="none"/>
<path d="M44 84 v-24 h12 v24" fill="#5b3a21"/>
<g fill="#ffffff" stroke="none">
<rect x="26" y="52" width="8" height="14"/><rect x="66" y="52" width="8" height="14"/></g>
<path d="M26 52 h8 M66 52 h8" fill="none" stroke="var(--text)" stroke-width="3"/>
<path d="M50 24 v-8" fill="none"/>`,

'school-homework': `
<rect x="22" y="20" width="46" height="60" rx="4" fill="#ffffff"/>
<path d="M30 36 h30 M30 48 h30 M30 60 h18" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M56 66 l10 10 20 -26" fill="none" stroke="#68c25a" stroke-width="6" stroke-linecap="round"/>
<path d="M60 16 l6 -8 6 8" fill="none" stroke="#f7d354" stroke-width="4"/>`,

'school-paint': `
<path d="M50 18 q26 0 26 24 q0 14 -14 14 h-8 q-6 0 -6 6 q0 6 -8 6 q-16 0 -16 -24 q0 -26 26 -26 Z" fill="#ffffff"/>
<g stroke="none">
<circle cx="34" cy="34" r="6" fill="#e05252"/><circle cx="50" cy="28" r="6" fill="#f7d354"/>
<circle cx="64" cy="36" r="6" fill="#5fb7e8"/><circle cx="30" cy="52" r="6" fill="#68c25a"/></g>
<path d="M62 66 l18 18" fill="none" stroke="#a16207" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="84" cy="86" rx="7" ry="5" fill="#e879a0"/>`,

'school-globe': `
<circle cx="50" cy="50" r="34" fill="#5fb7e8"/>
<path d="M50 16 q14 18 14 34 q0 16 -14 34 q-14 -18 -14 -34 q0 -16 14 -34" fill="none" stroke="#ffffff" stroke-width="4"/>
<path d="M18 42 h64 M18 60 h64" fill="none" stroke="#ffffff" stroke-width="4"/>
<path d="M34 78 l-8 8 M66 78 l8 8 M30 86 h40" fill="none" stroke="#a16207" stroke-width="5"/>`,

'school-dictionary': `
<rect x="24" y="16" width="52" height="70" rx="5" fill="#e879a0"/>
<rect x="32" y="24" width="36" height="18" rx="3" fill="#ffffff" stroke="none"/>
<path d="M38 33 h24" fill="none" stroke="#e879a0" stroke-width="4"/>
<g stroke="#ffffff" stroke-width="3" fill="none">
<path d="M32 52 h36 M32 62 h36 M32 72 h24"/></g>`,

'school-grammar': `
<rect x="20" y="22" width="60" height="56" rx="5" fill="#ffffff"/>
<path d="M30 40 h14 M30 54 h20 M54 54 h16 M30 68 h10" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M56 34 q8 -6 14 2" fill="none" stroke="#a879d0" stroke-width="4"/>
<path d="M50 46 a5 5 0 1 1 -4 8" fill="none" stroke="#a879d0" stroke-width="4"/>
<circle cx="46" cy="62" r="2.5" fill="#a879d0" stroke="none"/>`,

'school-essay': `
<rect x="26" y="14" width="48" height="72" rx="4" fill="#ffffff"/>
<path d="M34 30 h32 M34 42 h32 M34 54 h32 M34 66 h20" fill="none" stroke="#9ca3af" stroke-width="3"/>
<path d="M56 74 l24 -30 8 6 -24 30 -12 3 Z" fill="#f7d354"/>`,

'school-thesis': `
<rect x="22" y="24" width="56" height="62" rx="5" fill="#ffffff"/>
<rect x="30" y="14" width="40" height="14" rx="4" fill="#a879d0" stroke="none"/>
<path d="M22 24 h56" fill="none"/>
<path d="M32 44 h36 M32 56 h36 M32 68 h24" fill="none" stroke="#9ca3af" stroke-width="3"/>
<circle cx="66" cy="76" r="10" fill="#f7d354"/>
<path d="M66 70 v12 M61 76 h10" fill="none" stroke="#a8842f" stroke-width="3"/>`,

/* ---------- Story scenes & objects ---------- */

'sc-park': `
<path d="M12 84 h76" fill="none" stroke="#68c25a" stroke-width="5"/>
<path d="M30 84 v-14 M30 70 q-14 -4 -14 -18 q0 -16 14 -16 q14 0 14 16 q0 14 -14 18" fill="#4f9d69"/>
<path d="M70 84 v-24" fill="none" stroke="#a16207" stroke-width="5"/>
<rect x="58" y="52" width="24" height="6" rx="2" fill="#a16207"/>
<rect x="58" y="64" width="24" height="6" rx="2" fill="#a16207"/>
<circle cx="76" cy="26" r="12" fill="#f7d354"/>`,

'sc-school': `
<path d="M16 84 v-34 l34 -22 l34 22 v34 Z" fill="#e05252"/>
<path d="M10 52 L50 24 l40 28" fill="none" stroke-width="5"/>
<rect x="42" y="60" width="16" height="24" fill="#5b3a21"/>
<rect x="24" y="58" width="12" height="12" fill="#f7d354"/>
<rect x="64" y="58" width="12" height="12" fill="#f7d354"/>
<path d="M50 24 v-14" fill="none"/>
<path d="M50 10 h14 v10 h-14" fill="#5fb7e8"/>`,

'sc-beach': `
<path d="M12 62 q20 -8 38 0 q18 8 38 0 v24 h-76 Z" fill="#5fb7e8"/>
<path d="M12 76 q20 -6 38 0 q18 6 38 0" fill="none" stroke="#3d94c9"/>
<path d="M64 60 q-4 -22 14 -30 q18 8 14 30 Z" fill="#f2a65a"/>
<path d="M78 30 v-10" fill="none" stroke="#a16207" stroke-width="4"/>
<circle cx="26" cy="30" r="12" fill="#f7d354"/>`,

'sc-farm': `
<path d="M18 84 v-36 h44 v36" fill="#e05252"/>
<path d="M12 50 L40 28 l28 22" fill="none" stroke-width="5"/>
<rect x="32" y="60" width="16" height="24" fill="#5b3a21"/>
<path d="M70 84 v-24 h16 v24" fill="#ffffff"/>
<path d="M70 64 l8 -8 l8 8" fill="none"/>
<circle cx="78" cy="74" r="4" fill="var(--text)" stroke="none"/>`,

'sc-store': `
<rect x="20" y="44" width="60" height="40" rx="3" fill="#ffffff"/>
<path d="M14 44 h72 l-6 -16 h-60 Z" fill="#5fb7e8"/>
<path d="M24 28 l4 16 M40 28 l2 16 M60 28 l-2 16 M76 28 l-4 16" fill="none" stroke="#ffffff" stroke-width="4"/>
<rect x="30" y="56" width="14" height="14" fill="#f7d354"/>
<rect x="56" y="58" width="16" height="26" fill="#9aa3b2"/>`,

'sc-kitchen': `
<rect x="16" y="54" width="68" height="30" rx="4" fill="#c9d8e8"/>
<path d="M16 66 h68" fill="none" stroke="#9ca3af"/>
<rect x="44" y="70" width="14" height="14" fill="#ffffff"/>
<rect x="24" y="34" width="52" height="18" rx="3" fill="#a879d0"/>
<ellipse cx="50" cy="48" rx="14" ry="5" fill="#ffffff"/>
<g fill="none" stroke="#9ca3af" stroke-width="3" stroke-linecap="round">
<path d="M42 30 q-3 -6 1 -10 M52 30 q-3 -6 1 -10 M62 30 q-3 -6 1 -10"/></g>`,

'sc-ball': `
<circle cx="50" cy="54" r="32" fill="#ffffff"/>
<path d="M18 54 q32 -20 64 0" fill="none" stroke="#e05252" stroke-width="6"/>
<path d="M50 22 v64" fill="none" stroke="#5fb7e8" stroke-width="6"/>
<circle cx="50" cy="54" r="10" fill="#f7d354"/>`,

'sc-kite': `
<path d="M50 12 L76 46 L50 84 L24 46 Z" fill="#e879a0"/>
<path d="M50 12 L50 84 M24 46 h52" fill="none" stroke="#ffffff" stroke-width="3"/>
<path d="M50 84 q-12 10 0 14 q12 4 0 12" fill="none" stroke="#9ca3af" stroke-width="4"/>
<path d="M50 46 l-14 -8 M50 46 l14 -8" fill="none" stroke="#ffffff" stroke-width="3"/>`,

'sc-mail': `
<rect x="16" y="30" width="68" height="46" rx="5" fill="#ffffff"/>
<path d="M16 34 L50 58 L84 34" fill="none" stroke="#5fb7e8" stroke-width="5"/>
<rect x="58" y="52" width="22" height="16" rx="2" fill="#e05252" stroke="none"/>
<path d="M62 56 h14 M62 62 h10" fill="none" stroke="#ffffff" stroke-width="3"/>`,

whale: `
<path d="M18 60 q10 -26 38 -26 q22 0 30 16 q4 12 -6 20 q-24 12 -46 4 q-16 -4 -16 -14 Z" fill="#5fb7e8"/>
<path d="M86 50 q10 -12 8 -22 q-12 6 -14 18" fill="#3d94c9"/>
<circle cx="40" cy="48" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M34 62 q14 8 30 2" fill="none" stroke="#3d94c9"/>
<path d="M30 36 q0 -12 10 -14 q2 10 -8 14" fill="#bfe4f7"/>
<g fill="none" stroke="#5fb7e8" stroke-width="4" stroke-linecap="round">
<path d="M28 30 q-4 -12 4 -18"/></g>`

};
