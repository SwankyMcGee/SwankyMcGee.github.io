/* ============================================================
   Word Workshop — original PECS-style symbol set, part 1:
   animals, food, feelings, nature.

   Every symbol is hand-drawn flat SVG on a 100x100 card in the
   Boardmaker tradition (bold dark outlines, white/flat fills,
   one clear subject) — but these are drawn from scratch: the
   PCS symbol library is copyrighted, so nothing here is traced
   or copied. word-banks.js's symSvg() wraps each body with the
   shared stroke attributes.

   Conventions: fill colors are flat mid-tones that read on both
   light and dark palettes; the inherited stroke (var(--text))
   outlines everything; stroke-width 4, round joins.
   ============================================================ */

const SYMBOLS = {

/* ---------- Animals ---------- */

cat: `
<circle cx="50" cy="56" r="26" fill="#f6c68a"/>
<path d="M28 40 L24 20 L44 30 Z" fill="#f6c68a"/>
<path d="M72 40 L76 20 L56 30 Z" fill="#f6c68a"/>
<circle cx="41" cy="52" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="59" cy="52" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M50 60 l-4 4 h8 z" fill="#e879a0" stroke="none"/>
<path d="M50 64 v4 M50 68 q-6 5 -12 1 M50 68 q6 5 12 1"/>
<path d="M24 58 H8 M24 64 H8 M76 58 H92 M76 64 H92"/>`,

dog: `
<ellipse cx="50" cy="58" rx="24" ry="22" fill="#c9956a"/>
<path d="M28 44 q-12 -6 -12 12 q0 12 12 8 Z" fill="#a8764e"/>
<path d="M72 44 q12 -6 12 12 q0 12 -12 8 Z" fill="#a8764e"/>
<circle cx="42" cy="54" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="58" cy="54" r="3.5" fill="var(--text)" stroke="none"/>
<ellipse cx="50" cy="66" rx="7" ry="5" fill="var(--text)" stroke="none"/>
<path d="M50 71 v4 M50 75 q-7 5 -13 0 M50 75 q7 5 13 0"/>`,

fish: `
<path d="M14 50 q18 -22 44 -18 q16 2 24 18 q-8 16 -24 18 q-26 4 -44 -18 Z" fill="#5fb7e8"/>
<path d="M82 50 L96 34 v32 Z" fill="#3d94c9"/>
<circle cx="34" cy="45" r="4" fill="var(--text)" stroke="none"/>
<path d="M52 34 q6 16 0 32"/>
<path d="M40 58 q8 6 16 0"/>`,

bird: `
<circle cx="46" cy="44" r="18" fill="#f2a65a"/>
<ellipse cx="54" cy="62" rx="20" ry="16" fill="#f2a65a"/>
<path d="M70 46 L86 52 L70 58 Z" fill="#e08b2f"/>
<circle cx="40" cy="40" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M24 46 L10 50 L24 54 Z" fill="#e08b2f"/>
<path d="M48 78 v8 M60 76 v8"/>
<path d="M54 56 q10 4 14 14 q-12 -2 -16 -8"/>`,

cow: `
<ellipse cx="50" cy="58" rx="28" ry="22" fill="#ffffff"/>
<path d="M30 40 q-4 -14 8 -16 q6 8 2 16" fill="#4a4a4a" stroke="var(--text)"/>
<path d="M70 40 q4 -14 -8 -16 q-6 8 -2 16" fill="#4a4a4a" stroke="var(--text)"/>
<ellipse cx="38" cy="62" rx="9" ry="7" fill="#f2b8c6"/>
<ellipse cx="64" cy="52" rx="8" ry="6" fill="#4a4a4a"/>
<circle cx="42" cy="52" r="3" fill="var(--text)" stroke="none"/>
<circle cx="58" cy="52" r="3" fill="var(--text)" stroke="none"/>
<ellipse cx="38" cy="62" rx="2.5" ry="2" fill="var(--text)" stroke="none"/>
<ellipse cx="43" cy="63" rx="2.5" ry="2" fill="var(--text)" stroke="none"/>
<path d="M32 78 v8 M44 80 v8 M56 80 v8 M68 78 v8"/>`,

pig: `
<ellipse cx="50" cy="56" rx="28" ry="24" fill="#f6a8c0"/>
<path d="M28 38 q-4 -12 8 -12 q4 6 0 12" fill="#f6a8c0"/>
<path d="M72 38 q4 -12 -8 -12 q-4 6 0 12" fill="#f6a8c0"/>
<ellipse cx="50" cy="62" rx="14" ry="10" fill="#ef86a6"/>
<circle cx="45" cy="62" r="3" fill="var(--text)" stroke="none"/>
<circle cx="55" cy="62" r="3" fill="var(--text)" stroke="none"/>
<circle cx="40" cy="48" r="3" fill="var(--text)" stroke="none"/>
<circle cx="60" cy="48" r="3" fill="var(--text)" stroke="none"/>`,

horse: `
<ellipse cx="44" cy="66" rx="26" ry="16" fill="#b07a48"/>
<path d="M62 58 q10 -18 18 -26 q10 -4 8 8 q-4 12 -14 24 Z" fill="#b07a48"/>
<path d="M80 30 q-8 -4 -12 2" fill="none"/>
<path d="M76 34 q10 -2 10 6 q-6 4 -12 0" fill="#8a5a30"/>
<circle cx="76" cy="34" r="2.5" fill="var(--text)" stroke="none"/>
<path d="M56 54 q-6 -14 -2 -26 q10 8 8 26" fill="#3d3d3d" stroke="var(--text)"/>
<path d="M24 78 v-12 M36 80 v-14 M52 80 v-14 M64 78 v-12"/>`,

duck: `
<path d="M30 66 q-4 -22 16 -26 q18 -4 24 12 q4 12 -4 18 q-16 10 -36 -4 Z" fill="#f7d354"/>
<circle cx="56" cy="38" r="14" fill="#f7d354"/>
<path d="M68 36 L86 40 L68 46 Z" fill="#ef8b3d"/>
<circle cx="54" cy="34" r="3" fill="var(--text)" stroke="none"/>
<path d="M34 60 q14 6 26 0" fill="none"/>
<path d="M40 76 q6 6 14 2"/>`,

sheep: `
<path d="M26 58 q-8 -6 -2 -14 q-6 -10 4 -16 q4 -10 14 -8 q8 -8 16 -2 q12 -4 14 8 q10 4 6 14 q4 10 -6 14 q-8 12 -22 10 q-16 4 -24 -6 Z" fill="#ffffff"/>
<ellipse cx="66" cy="60" rx="14" ry="13" fill="#3d3d3d" stroke="var(--text)"/>
<circle cx="62" cy="56" r="3" fill="#ffffff" stroke="none"/>
<circle cx="72" cy="58" r="3" fill="#ffffff" stroke="none"/>
<path d="M34 80 v-8 M46 82 v-8 M58 82 v-8 M68 80 v-8"/>`,

rabbit: `
<ellipse cx="50" cy="64" rx="22" ry="20" fill="#d8d3cd"/>
<path d="M40 46 q-8 -26 2 -28 q8 4 4 28" fill="#d8d3cd"/>
<path d="M60 46 q8 -26 -2 -28 q-8 4 -4 28" fill="#d8d3cd"/>
<circle cx="43" cy="60" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="57" cy="60" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M50 66 l-3 3 h6 z" fill="#ef8ba4" stroke="none"/>
<path d="M50 69 v4 M50 73 q-5 4 -10 1 M50 73 q5 4 10 1"/>
<path d="M28 66 H14 M28 71 H14 M72 66 H86 M72 71 H86"/>`,

frog: `
<ellipse cx="50" cy="64" rx="30" ry="20" fill="#68c25a"/>
<circle cx="36" cy="40" r="12" fill="#68c25a"/>
<circle cx="64" cy="40" r="12" fill="#68c25a"/>
<circle cx="36" cy="40" r="6" fill="#ffffff"/>
<circle cx="64" cy="40" r="6" fill="#ffffff"/>
<circle cx="36" cy="41" r="3" fill="var(--text)" stroke="none"/>
<circle cx="64" cy="41" r="3" fill="var(--text)" stroke="none"/>
<path d="M34 64 q16 12 32 0"/>
<path d="M22 78 q-8 6 -12 0 M78 78 q8 6 12 0"/>`,

turtle: `
<path d="M24 66 q0 -26 26 -26 q26 0 26 26 Z" fill="#4f9d69"/>
<path d="M50 40 v26 M32 48 q18 -6 36 0 M30 60 q20 -6 40 0" fill="none"/>
<ellipse cx="84" cy="64" rx="10" ry="8" fill="#8fd0a2"/>
<circle cx="88" cy="62" r="2.5" fill="var(--text)" stroke="none"/>
<path d="M30 70 v8 M44 72 v8 M58 72 v8 M70 70 v8"/>`,

lion: `
<circle cx="50" cy="52" r="30" fill="#e2a13f" stroke="var(--text)"/>
<path d="M50 22 l6 -8 4 9 M50 22 l-6 -8 -4 9" fill="none"/>
<circle cx="50" cy="54" r="20" fill="#f6cd8a"/>
<circle cx="43" cy="50" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="57" cy="50" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M50 58 l-4 4 h8 z" fill="var(--text)" stroke="none"/>
<path d="M50 62 v3 M50 65 q-6 5 -11 1 M50 65 q6 5 11 1"/>`,

bee: `
<ellipse cx="52" cy="56" rx="24" ry="18" fill="#f7d354"/>
<path d="M40 40 v32 M56 40 v34" fill="none" stroke-width="6"/>
<path d="M30 44 q-14 -18 -2 -22 q12 0 16 16" fill="#bfe4f7"/>
<path d="M62 42 q10 -20 22 -12 q4 12 -12 18" fill="#bfe4f7"/>
<circle cx="74" cy="50" r="3" fill="var(--text)" stroke="none"/>
<path d="M76 44 q6 -6 10 -4 M74 40 q4 -8 10 -8"/>`,

elephant: `
<path d="M22 44 q0 -20 26 -20 q24 0 24 24 v10" fill="#9aa3b2"/>
<path d="M72 44 q14 0 14 16 q0 12 -10 14 q6 -14 -4 -16" fill="#9aa3b2"/>
<path d="M24 44 q-10 4 -8 20 q2 14 12 14 q-6 -16 4 -24" fill="#8792a3"/>
<circle cx="58" cy="44" r="3.5" fill="var(--text)" stroke="none"/>
<path d="M30 64 q-2 16 8 20" fill="none"/>
<path d="M32 84 q10 4 14 -4" fill="none"/>`,

penguin: `
<path d="M34 40 q0 -22 16 -22 q16 0 16 22 v26 q0 18 -16 18 q-16 0 -16 -18 Z" fill="#33383f"/>
<ellipse cx="50" cy="58" rx="12" ry="20" fill="#ffffff"/>
<circle cx="50" cy="30" r="14" fill="#33383f" stroke="var(--text)"/>
<circle cx="44" cy="28" r="3" fill="#ffffff" stroke="none"/>
<circle cx="56" cy="28" r="3" fill="#ffffff" stroke="none"/>
<path d="M50 34 l-4 4 h8 z" fill="#f2a65a" stroke="none"/>
<path d="M36 84 q-6 6 -12 2 M64 84 q6 6 12 2" fill="#f2a65a" stroke="var(--text)"/>
<path d="M34 52 q-10 6 -8 16 M66 52 q10 6 8 16" fill="none"/>`,

giraffe: `
<path d="M44 88 v-34 q0 -14 10 -20 l6 -4" fill="#eec36a"/>
<path d="M60 34 q10 -4 14 4 q-8 8 -16 4" fill="#eec36a"/>
<path d="M44 88 h16 v-34 q-16 0 -16 34" fill="#eec36a"/>
<path d="M64 30 v-8 M70 32 v-8" fill="none"/>
<circle cx="64" cy="22" r="2.5" fill="var(--text)" stroke="none"/>
<circle cx="70" cy="24" r="2.5" fill="var(--text)" stroke="none"/>
<circle cx="52" cy="60" r="3" fill="#c9a24a" stroke="none"/>
<circle cx="56" cy="74" r="3" fill="#c9a24a" stroke="none"/>
<circle cx="48" cy="78" r="3" fill="#c9a24a" stroke="none"/>
<path d="M44 88 v8 M58 88 v8"/>`,

mammal: `
<path d="M18 74 q2 -22 22 -22 q6 -14 22 -14 q18 0 20 18 q8 4 6 18" fill="#c9956a"/>
<circle cx="76" cy="42" r="12" fill="#c9956a"/>
<path d="M84 34 q6 -8 2 -12 q-8 0 -8 10" fill="#a8764e"/>
<circle cx="80" cy="42" r="2.5" fill="var(--text)" stroke="none"/>
<path d="M28 74 v10 M42 76 v8 M58 76 v8 M72 74 v10"/>
<path d="M40 56 q10 -8 22 -4" fill="none"/>`,

habitat: `
<path d="M14 82 h72" fill="none"/>
<path d="M20 82 v-14 q14 -14 30 -14 q16 0 30 14 v14" fill="#8fd0a2"/>
<circle cx="42" cy="34" r="10" fill="#f7d354"/>
<path d="M64 82 v-20 M64 62 q-12 -4 -14 -14 q14 0 14 10" fill="#68c25a"/>
<path d="M34 82 q4 -10 12 -12" fill="none"/>`,

ecosystem: `
<circle cx="50" cy="50" r="34" fill="#bfe4f7"/>
<path d="M50 16 a34 34 0 0 1 28 52 a34 34 0 0 0 -44 -46 a34 34 0 0 1 16 -6 Z" fill="#8fd0a2" stroke="var(--text)"/>
<path d="M36 66 q-4 -14 8 -20 q12 -4 16 8" fill="none"/>
<path d="M62 36 q8 -4 10 4 q-6 6 -12 2" fill="#68c25a"/>
<circle cx="40" cy="44" r="4" fill="#f7d354"/>`,

migration: `
<path d="M14 78 q20 -30 44 -30 q14 0 26 8" fill="none" stroke-dasharray="6 6"/>
<path d="M78 50 l12 4 -10 8 z" fill="#f2a65a"/>
<path d="M28 40 q6 -8 14 -6 M30 34 q6 -6 12 -4 M46 30 q6 -6 12 -4" fill="none"/>
<path d="M16 78 h68" fill="none"/>`,

/* ---------- Food ---------- */

apple: `
<path d="M50 34 q-14 -14 -26 -4 q-12 12 -6 32 q6 20 20 24 q6 2 12 0 q14 -4 20 -24 q6 -20 -6 -32 q-12 -10 -14 4 Z" fill="#e05252"/>
<path d="M50 34 v-12" fill="none"/>
<path d="M50 26 q10 -12 22 -8 q-4 14 -22 12 Z" fill="#68c25a"/>`,

milk: `
<path d="M34 40 h32 v42 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 Z" fill="#ffffff"/>
<path d="M34 40 l6 -14 h20 l6 14" fill="#e8eef4"/>
<path d="M42 26 v14 M58 26 v14" fill="none"/>
<path d="M40 56 h20 M40 66 h20" fill="none" stroke="#8fb8dd"/>
<path d="M44 50 q6 -6 12 0 q-6 8 -12 0" fill="#5fb7e8" stroke="none"/>`,

bread: `
<path d="M20 56 q0 -24 30 -24 q30 0 30 24 v22 a4 4 0 0 1 -4 4 h-52 a4 4 0 0 1 -4 -4 Z" fill="#d9a35f"/>
<path d="M20 56 q0 -24 30 -24 q30 0 30 24 q-30 12 -60 0" fill="#eec36a"/>
<path d="M36 46 q6 -6 12 0 M52 46 q6 -6 12 0" fill="none"/>`,

egg: `
<path d="M50 16 q22 22 22 44 a22 26 0 0 1 -44 0 q0 -22 22 -44 Z" fill="#fdf6ec"/>
<ellipse cx="50" cy="62" rx="12" ry="13" fill="#f7d354"/>`,

banana: `
<path d="M22 36 q4 34 34 42 q18 4 24 -8 q-6 4 -16 0 q-26 -10 -32 -34 q-6 -6 -10 0 Z" fill="#f7d354"/>
<path d="M22 36 q4 2 8 -2" fill="none"/>
<path d="M80 70 q6 -2 4 -8" fill="none" stroke="#a8842f"/>`,

juice: `
<path d="M32 34 h36 l-5 48 a4 4 0 0 1 -4 4 h-18 a4 4 0 0 1 -4 -4 Z" fill="#ffffff"/>
<path d="M34 48 h32 l-3 34 a4 4 0 0 1 -4 4 h-18 a4 4 0 0 1 -4 -4 Z" fill="#f2913d" stroke="none"/>
<path d="M34 48 h32" fill="none"/>
<path d="M56 34 l12 -14" fill="none" stroke="#e05252" stroke-width="6"/>
<circle cx="50" cy="58" r="4" fill="#f7b267" stroke="none"/>`,

cookie: `
<circle cx="50" cy="52" r="32" fill="#d9a35f"/>
<circle cx="38" cy="42" r="5" fill="#5b3a21" stroke="none"/>
<circle cx="60" cy="38" r="5" fill="#5b3a21" stroke="none"/>
<circle cx="66" cy="58" r="5" fill="#5b3a21" stroke="none"/>
<circle cx="44" cy="64" r="5" fill="#5b3a21" stroke="none"/>
<circle cx="52" cy="52" r="4" fill="#5b3a21" stroke="none"/>`,

carrot: `
<path d="M42 34 h18 l-4 46 q-6 8 -10 0 Z" fill="#f2913d"/>
<path d="M42 34 q9 -8 18 0" fill="none"/>
<path d="M50 30 q-4 -14 -14 -16 q2 12 10 16 M52 30 q4 -16 16 -16 q-4 14 -14 16" fill="#68c25a"/>
<path d="M45 46 h8 M44 58 h9" fill="none" stroke="#c96f1e"/>`,

cheese: `
<path d="M16 66 L50 30 L84 66 Z" fill="#f7d354"/>
<path d="M16 66 h68 v10 a4 4 0 0 1 -4 4 h-60 a4 4 0 0 1 -4 -4 Z" fill="#eec36a"/>
<circle cx="46" cy="58" r="5" fill="#e2a13f" stroke="none"/>
<circle cx="62" cy="64" r="4" fill="#e2a13f" stroke="none"/>
<circle cx="34" cy="68" r="3.5" fill="#e2a13f" stroke="none"/>`,

sandwich: `
<path d="M20 44 q30 -22 60 0 v6 h-60 Z" fill="#eec36a"/>
<path d="M20 50 h60 v8 h-60 Z" fill="#68c25a"/>
<path d="M20 58 h60 v6 a6 6 0 0 1 -6 6 h-48 a6 6 0 0 1 -6 -6 Z" fill="#d9a35f"/>
<path d="M26 44 q24 -16 48 0" fill="none" stroke="#c98b3f"/>`,

soup: `
<path d="M18 48 h64 v10 a32 22 0 0 1 -64 0 Z" fill="#ffffff"/>
<path d="M22 52 h56" fill="none"/>
<path d="M34 44 q4 -8 0 -14 M50 44 q4 -8 0 -14 M66 44 q4 -8 0 -14" fill="none" stroke="#9ca3af"/>
<path d="M40 60 q10 8 22 2" fill="none" stroke="#f2913d"/>`,

orange: `
<circle cx="50" cy="56" r="30" fill="#f2913d"/>
<circle cx="50" cy="56" r="22" fill="#f7b267" stroke="none"/>
<path d="M50 34 v44 M32 46 l36 20 M68 46 l-36 20" fill="none" stroke="#f2913d"/>
<path d="M50 26 q10 -10 20 -6 q-4 12 -20 10 Z" fill="#68c25a"/>`,

broccoli: `
<path d="M42 58 h16 v24 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 Z" fill="#8fd0a2"/>
<circle cx="34" cy="44" r="14" fill="#4f9d69"/>
<circle cx="66" cy="44" r="14" fill="#4f9d69"/>
<circle cx="50" cy="32" r="16" fill="#4f9d69"/>
<circle cx="42" cy="40" r="4" fill="#68c25a" stroke="none"/>
<circle cx="58" cy="36" r="4" fill="#68c25a" stroke="none"/>`,

spaghetti: `
<path d="M24 44 h52 a4 4 0 0 1 4 6 v6 a26 22 0 0 1 -60 0 v-6 a4 4 0 0 1 4 -6 Z" fill="#ffffff"/>
<path d="M30 56 q6 -10 14 -2 q6 -10 14 -2 q6 -8 12 0" fill="none" stroke="#f2c94c" stroke-width="5"/>
<path d="M34 48 q4 -8 10 -4 M56 46 q6 -6 10 0" fill="none" stroke="#f2c94c" stroke-width="5"/>
<circle cx="50" cy="46" r="7" fill="#e05252"/>
<path d="M30 74 q20 8 40 0" fill="none" stroke="#e05252" stroke-width="5"/>`,

strawberry: `
<path d="M28 40 q22 -18 44 0 q6 26 -22 44 q-28 -18 -22 -44 Z" fill="#e05252"/>
<path d="M32 36 q18 -12 36 0 q-18 8 -36 0" fill="#68c25a"/>
<path d="M50 36 v-10" fill="none"/>
<g fill="#f7d354" stroke="none">
<circle cx="42" cy="50" r="2.5"/><circle cx="58" cy="50" r="2.5"/>
<circle cx="50" cy="60" r="2.5"/><circle cx="40" cy="64" r="2.5"/>
<circle cx="60" cy="62" r="2.5"/></g>`,

grain: `
<path d="M50 84 v-58" fill="none"/>
<path d="M50 34 q-14 -4 -16 -18 q16 2 16 18 Z" fill="#eec36a"/>
<path d="M50 34 q14 -4 16 -18 q-16 2 -16 18 Z" fill="#eec36a"/>
<path d="M50 52 q-14 -4 -16 -18 q16 2 16 18 Z" fill="#eec36a"/>
<path d="M50 52 q14 -4 16 -18 q-16 2 -16 18 Z" fill="#eec36a"/>
<path d="M50 70 q-14 -4 -16 -18 q16 2 16 18 Z" fill="#eec36a"/>
<path d="M50 70 q14 -4 16 -18 q-16 2 -16 18 Z" fill="#eec36a"/>`,

protein: `
<path d="M30 40 q20 -14 40 0 q10 10 4 26 q-6 16 -24 18 q-18 -2 -24 -18 q-6 -16 4 -26 Z" fill="#f2a65a"/>
<path d="M40 50 q10 -8 20 0" fill="none"/>
<path d="M46 44 a6 6 0 1 1 8 6" fill="none"/>
<path d="M34 70 q16 8 32 0" fill="none" stroke="#d97f3a"/>`,

nutrition: `
<path d="M50 20 a30 30 0 1 0 0 60 a30 30 0 1 0 0 -60" fill="#ffffff"/>
<path d="M50 50 q-16 -6 -18 -22 q18 2 18 18 q0 -18 18 -20 q2 18 -18 24" fill="#68c25a" stroke="var(--text)"/>
<path d="M50 50 q14 8 12 26 q-14 -4 -12 -20" fill="#4f9d69" stroke="var(--text)"/>
<path d="M50 50 v24" fill="none"/>
<circle cx="70" cy="34" r="8" fill="#e05252"/>`,

carbohydrate: `
<path d="M20 62 q0 -20 30 -20 q30 0 30 20 v10 a6 6 0 0 1 -6 6 h-48 a6 6 0 0 1 -6 -6 Z" fill="#eec36a"/>
<path d="M20 62 q0 -20 30 -20 q30 0 30 20 q-30 12 -60 0" fill="#d9a35f"/>
<path d="M36 52 h28 M40 66 h22" fill="none" stroke="#c98b3f"/>
<circle cx="76" cy="34" r="12" fill="#f7d354"/>
<path d="M76 22 v24 M64 34 h24" fill="none" stroke="#e2a13f"/>`,

recipe: `
<rect x="24" y="16" width="52" height="70" rx="6" fill="#ffffff"/>
<rect x="24" y="16" width="52" height="14" rx="6" fill="#5fb7e8"/>
<path d="M34 42 h32 M34 54 h32 M34 66 h22" fill="none" stroke="#9ca3af"/>
<circle cx="66" cy="70" r="9" fill="#f7d354"/>
<path d="M66 61 v18 M57 70 h18" fill="none" stroke="#e2a13f"/>`,

/* ---------- Feelings (one face per emotion) ---------- */

'face-happy': `
<circle cx="50" cy="52" r="34" fill="#f7d354"/>
<circle cx="39" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M34 60 q16 16 32 0" fill="none" stroke-width="5"/>
<circle cx="30" cy="56" r="5" fill="#f2a65a" stroke="none" opacity=".7"/>
<circle cx="70" cy="56" r="5" fill="#f2a65a" stroke="none" opacity=".7"/>`,

'face-sad': `
<circle cx="50" cy="52" r="34" fill="#9fc7e8"/>
<circle cx="39" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M34 68 q16 -14 32 0" fill="none" stroke-width="5"/>
<path d="M34 40 q5 -5 10 -2 M56 38 q5 -3 10 2" fill="none"/>
<path d="M64 56 q6 8 0 12 q-6 -4 0 -12" fill="#5fb7e8" stroke="var(--text)"/>`,

'face-angry': `
<circle cx="50" cy="52" r="34" fill="#f2913d"/>
<path d="M30 36 l14 8 M70 36 l-14 8" fill="none" stroke-width="5"/>
<circle cx="40" cy="50" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="60" cy="50" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M34 70 q16 -14 32 0" fill="none" stroke-width="5"/>`,

'face-scared': `
<circle cx="50" cy="52" r="34" fill="#c9c9d6"/>
<circle cx="39" cy="46" r="7" fill="#ffffff"/>
<circle cx="61" cy="46" r="7" fill="#ffffff"/>
<circle cx="39" cy="47" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="47" r="3.5" fill="var(--text)" stroke="none"/>
<ellipse cx="50" cy="68" rx="7" ry="9" fill="var(--text)" stroke="none"/>
<path d="M30 34 q6 -8 12 -6 M58 28 q6 -2 12 6" fill="none"/>`,

'face-tired': `
<circle cx="50" cy="52" r="34" fill="#e8d9b8"/>
<path d="M32 46 q7 6 14 0 M54 46 q7 6 14 0" fill="none" stroke-width="5"/>
<path d="M30 36 q6 -4 12 -2 M58 34 q6 -2 12 2" fill="none"/>
<ellipse cx="50" cy="68" rx="8" ry="6" fill="var(--text)" stroke="none"/>
<path d="M74 60 q8 -2 8 -10 q0 -8 -8 -8" fill="none" stroke="#5fb7e8" stroke-width="4"/>`,

'face-excited': `
<circle cx="50" cy="52" r="34" fill="#f7d354"/>
<path d="M31 44 l8 -8 8 8 M53 44 l8 -8 8 8" fill="none" stroke-width="5"/>
<path d="M34 62 q16 18 32 0 q-16 6 -32 0" fill="var(--text)" stroke="none"/>
<path d="M84 30 l4 -10 M90 40 l10 -4 M80 46 l8 4" fill="none" stroke="#e05252" stroke-width="4"/>`,

'face-proud': `
<circle cx="50" cy="52" r="34" fill="#a8d8b0"/>
<circle cx="39" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M36 62 q14 12 28 0" fill="none" stroke-width="5"/>
<path d="M50 18 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 Z" fill="#f7d354"/>`,

'face-worried': `
<circle cx="50" cy="52" r="34" fill="#c9d8e8"/>
<circle cx="39" cy="48" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="48" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M30 36 q9 -4 16 0 M54 36 q7 -4 16 0" fill="none"/>
<path d="M36 68 q14 -8 28 0" fill="none" stroke-width="5"/>
<circle cx="70" cy="62" r="5" fill="#5fb7e8"/>`,

'face-surprised': `
<circle cx="50" cy="52" r="34" fill="#f7d354"/>
<circle cx="39" cy="44" r="7" fill="#ffffff"/>
<circle cx="61" cy="44" r="7" fill="#ffffff"/>
<circle cx="39" cy="45" r="3.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="45" r="3.5" fill="var(--text)" stroke="none"/>
<ellipse cx="50" cy="68" rx="8" ry="10" fill="var(--text)" stroke="none"/>
<path d="M30 32 q6 -6 12 -4 M58 28 q6 -2 12 4" fill="none"/>`,

'face-shy': `
<circle cx="50" cy="52" r="34" fill="#f6c6d4"/>
<path d="M32 46 q7 6 14 0 M54 46 q7 6 14 0" fill="none" stroke-width="5"/>
<path d="M36 64 q14 8 28 0" fill="none" stroke-width="5"/>
<circle cx="28" cy="58" r="7" fill="#f2a65a" stroke="none" opacity=".65"/>
<circle cx="72" cy="58" r="7" fill="#f2a65a" stroke="none" opacity=".65"/>
<path d="M28 34 q4 -10 14 -12" fill="none"/>`,

'face-confused': `
<circle cx="50" cy="52" r="34" fill="#d8d3cd"/>
<circle cx="39" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M30 36 q9 -3 16 2 M54 38 q7 -5 16 -2" fill="none"/>
<path d="M36 68 q8 -8 16 0 q6 6 12 -2" fill="none" stroke-width="5"/>
<path d="M78 26 q0 -10 10 -10 q10 0 10 10 q0 8 -8 8 v4" fill="none" stroke-width="4"/>`,

'face-curious': `
<circle cx="50" cy="52" r="34" fill="#c9e8d8"/>
<circle cx="39" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="46" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M30 36 q9 -5 16 -1 M54 35 q7 -4 16 1" fill="none"/>
<path d="M40 66 q10 8 20 0" fill="none" stroke-width="5"/>
<circle cx="76" cy="30" r="9" fill="none" stroke-width="4"/>
<path d="M83 37 l8 8" fill="none" stroke-width="5"/>`,

'face-frustrated': `
<circle cx="50" cy="52" r="34" fill="#f2a65a"/>
<path d="M30 36 l14 7 M70 36 l-14 7" fill="none" stroke-width="5"/>
<circle cx="40" cy="50" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="60" cy="50" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M34 70 q16 -12 32 0" fill="none" stroke-width="5"/>
<path d="M74 24 l6 -8 M84 32 l9 -3 M66 18 l1 -9" fill="none" stroke="#e05252" stroke-width="4"/>`,

'face-grateful': `
<circle cx="50" cy="52" r="34" fill="#f6d4c6"/>
<path d="M32 46 q7 7 14 0 M54 46 q7 7 14 0" fill="none" stroke-width="5"/>
<path d="M36 62 q14 12 28 0" fill="none" stroke-width="5"/>
<path d="M50 76 q-12 -8 -12 -16 q0 -8 8 -8 q4 0 4 4 q0 -4 4 -4 q8 0 8 8 q0 8 -12 16 Z" fill="#e05252" stroke="var(--text)"/>`,

'face-anxious': `
<circle cx="50" cy="52" r="34" fill="#d8d3cd"/>
<circle cx="39" cy="48" r="5" fill="#ffffff"/>
<circle cx="61" cy="48" r="5" fill="#ffffff"/>
<circle cx="39" cy="49" r="3" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="49" r="3" fill="var(--text)" stroke="none"/>
<path d="M30 38 q9 -6 16 -1 M54 37 q7 -5 16 1" fill="none"/>
<path d="M38 68 q6 -6 12 0 q6 6 12 0" fill="none" stroke-width="5"/>
<path d="M22 60 q-6 4 -4 10" fill="none" stroke="#9ca3af" stroke-width="4"/>`,

'face-confident': `
<circle cx="50" cy="52" r="34" fill="#a8d8b0"/>
<circle cx="39" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="45" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M34 60 q16 14 32 0" fill="none" stroke-width="5"/>
<path d="M30 36 q9 -6 16 -3 M54 33 q7 -3 16 3" fill="none"/>
<path d="M50 18 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 Z" fill="#f7d354"/>`,

'face-overwhelmed': `
<circle cx="50" cy="54" r="32" fill="#c9c9d6"/>
<circle cx="39" cy="50" r="6" fill="#ffffff"/>
<circle cx="61" cy="50" r="6" fill="#ffffff"/>
<circle cx="39" cy="51" r="3" fill="var(--text)" stroke="none"/>
<circle cx="61" cy="51" r="3" fill="var(--text)" stroke="none"/>
<path d="M34 70 q16 -10 32 0" fill="none" stroke-width="5"/>
<path d="M30 34 q-8 -10 0 -18 M50 30 q-8 -12 0 -20 M70 34 q8 -10 0 -18" fill="none" stroke="#9ca3af" stroke-width="4"/>`,

'face-reluctant': `
<circle cx="50" cy="52" r="34" fill="#e8d9b8"/>
<path d="M32 44 q7 5 14 1 M54 45 q7 -6 14 -1" fill="none" stroke-width="5"/>
<circle cx="40" cy="52" r="4.5" fill="var(--text)" stroke="none"/>
<circle cx="62" cy="52" r="4.5" fill="var(--text)" stroke="none"/>
<path d="M36 70 q14 -10 28 -2" fill="none" stroke-width="5"/>
<path d="M28 36 q10 -6 18 -2" fill="none"/>`,

/* ---------- Nature ---------- */

'nat-sun': `
<circle cx="50" cy="50" r="20" fill="#f7d354"/>
<g stroke="#f2a65a" stroke-width="5" stroke-linecap="round">
<path d="M50 14 v-8 M50 94 v-8 M14 50 h-8 M94 50 h-8"/>
<path d="M25 25 l-6 -6 M81 81 l-6 -6 M75 25 l6 -6 M19 81 l6 -6"/>
</g>`,

'nat-moon': `
<path d="M64 16 a36 36 0 1 0 14 60 a30 30 0 0 1 -14 -60 Z" fill="#f7e6a8"/>
<circle cx="46" cy="40" r="5" fill="#e2c878" stroke="none"/>
<circle cx="40" cy="62" r="7" fill="#e2c878" stroke="none"/>
<circle cx="78" cy="24" r="3" fill="#f7d354" stroke="none"/>`,

'nat-star': `
<path d="M50 12 l10 28 30 2 -24 18 8 30 -24 -18 -24 18 8 -30 -24 -18 30 -2 Z" fill="#f7d354"/>`,

'nat-tree': `
<path d="M44 88 v-26 h12 v26" fill="#a16207"/>
<path d="M50 16 q22 8 22 28 q0 16 -14 20 h-16 q-14 -4 -14 -20 q0 -20 22 -28 Z" fill="#4f9d69"/>
<path d="M50 64 v-16 M50 54 l-8 -8 M50 58 l9 -9" fill="none" stroke="#3d7a52"/>
<path d="M34 88 h32" fill="none"/>`,

'nat-flower': `
<circle cx="50" cy="36" r="9" fill="#f7d354"/>
<g fill="#e879a0">
<ellipse cx="50" cy="18" rx="9" ry="11"/>
<ellipse cx="68" cy="30" rx="11" ry="9"/>
<ellipse cx="61" cy="50" rx="9" ry="11"/>
<ellipse cx="39" cy="50" rx="9" ry="11"/>
<ellipse cx="32" cy="30" rx="11" ry="9"/>
</g>
<path d="M50 58 v30" fill="none"/>
<path d="M50 72 q14 -4 18 -16 q-16 0 -18 12" fill="#68c25a"/>`,

'nat-rain': `
<circle cx="50" cy="40" r="24" fill="#c9d8e8"/>
<circle cx="36" cy="34" r="12" fill="#ffffff" stroke="none"/>
<circle cx="56" cy="30" r="14" fill="#ffffff" stroke="none"/>
<circle cx="66" cy="40" r="10" fill="#ffffff" stroke="none"/>
<g stroke="#5fb7e8" stroke-width="5" stroke-linecap="round">
<path d="M34 66 l-5 14 M50 66 l-5 14 M66 66 l-5 14"/></g>`,

'nat-leaf': `
<path d="M26 74 q0 -44 46 -52 q8 44 -38 56 q-4 -8 -8 -4 Z" fill="#68c25a"/>
<path d="M30 74 q20 -24 42 -46" fill="none"/>
<path d="M40 62 q-6 -8 -4 -18 M52 50 q-4 -8 -2 -16 M44 44 q8 2 14 -4" fill="none" stroke="#4f9d69"/>`,

'nat-cloud': `
<path d="M28 66 q-14 0 -14 -14 q0 -12 12 -14 q2 -16 18 -16 q14 0 20 10 q6 -4 14 -2 q14 4 14 18 q0 18 -18 18 Z" fill="#dfeaf4"/>`,

'nat-snow': `
<circle cx="50" cy="50" r="16" fill="#ffffff"/>
<g stroke="#5fb7e8" stroke-width="4" stroke-linecap="round">
<path d="M50 26 v-14 M50 88 v-14 M26 50 h-14 M88 50 h-14"/>
<path d="M33 33 l-9 -9 M67 67 l9 9 M67 33 l9 -9 M33 67 l-9 9"/></g>`,

'nat-river': `
<path d="M14 20 q18 12 10 30 q-8 18 12 30" fill="none" stroke="#5fb7e8" stroke-width="14" stroke-linecap="round"/>
<path d="M86 20 q-18 12 -10 30 q8 18 -12 30" fill="none" stroke="#5fb7e8" stroke-width="14" stroke-linecap="round"/>
<path d="M14 20 q18 12 10 30 q-8 18 12 30 M86 20 q-18 12 -10 30 q8 18 -12 30" fill="none" stroke="#3d94c9" stroke-width="4"/>
<g fill="#9ca3af"><circle cx="34" cy="82" r="7"/><circle cx="66" cy="82" r="7"/></g>`,

'nat-mountain': `
<path d="M8 84 L38 30 L56 60 L68 42 L92 84 Z" fill="#9aa3b2"/>
<path d="M38 30 L50 52 L38 48 L28 54 Z" fill="#ffffff" stroke="var(--text)"/>
<path d="M68 42 L76 58 L68 56 L61 60 Z" fill="#ffffff" stroke="var(--text)"/>
<path d="M8 84 h84" fill="none"/>`,

'nat-wind': `
<g fill="none" stroke="#9ca3af" stroke-width="5" stroke-linecap="round">
<path d="M16 38 h48 q10 0 10 -9 q0 -9 -10 -9 q-8 0 -8 8"/>
<path d="M16 54 h58 q10 0 10 9 q0 9 -10 9 q-8 0 -8 -8"/>
<path d="M16 70 h36"/></g>`,

'nat-ocean': `
<path d="M10 56 q10 -10 20 0 q10 10 20 0 q10 -10 20 0 q10 10 20 0 v28 h-80 Z" fill="#5fb7e8"/>
<path d="M10 56 q10 -10 20 0 q10 10 20 0 q10 -10 20 0 q10 10 20 0" fill="none" stroke="#3d94c9"/>
<circle cx="70" cy="30" r="12" fill="#f7d354"/>
<path d="M30 74 q10 -8 20 0 q10 8 20 0" fill="none" stroke="#3d94c9"/>`,

'nat-forest': `
<path d="M24 84 L36 50 L48 84 Z" fill="#4f9d69"/>
<path d="M28 66 L36 44 L44 66 Z" fill="#68c25a"/>
<path d="M52 84 L64 44 L76 84 Z" fill="#4f9d69"/>
<path d="M56 62 L64 36 L72 62 Z" fill="#68c25a"/>
<path d="M34 84 v-8 M62 84 v-8" fill="none" stroke="#a16207" stroke-width="5"/>
<path d="M12 84 h76" fill="none"/>`,

'nat-seed': `
<path d="M50 20 q22 18 22 44 a22 22 0 0 1 -44 0 q0 -26 22 -44 Z" fill="#c9956a"/>
<path d="M50 30 v46" fill="none" stroke="#a16207"/>
<path d="M50 44 q-12 -4 -14 -16 q14 2 14 14 M50 56 q12 -4 14 -16 q-14 2 -14 14" fill="#68c25a"/>
<path d="M34 88 h32" fill="none"/>`,

'nat-erosion': `
<path d="M12 70 q20 -14 40 -6 q18 8 36 -2 v22 h-76 Z" fill="#a16207"/>
<path d="M12 70 q20 -14 40 -6 q18 8 36 -2" fill="none" stroke="#7c4a12"/>
<g fill="#c9a24a"><circle cx="30" cy="82" r="5"/><circle cx="52" cy="86" r="4"/><circle cx="72" cy="82" r="5"/></g>
<g stroke="#5fb7e8" stroke-width="4" stroke-linecap="round" fill="none">
<path d="M24 56 q-6 -10 2 -18 M46 52 q-6 -10 2 -18"/></g>`,

'nat-climate': `
<circle cx="40" cy="44" r="18" fill="#f7d354"/>
<path d="M46 58 q-10 2 -12 14 q0 12 12 14 q14 2 18 -8 q16 4 24 -4 q-26 -6 -42 -16 Z" fill="#c9d8e8"/>
<g stroke="#5fb7e8" stroke-width="4" stroke-linecap="round" fill="none">
<path d="M64 76 l-4 10 M76 74 l-4 10"/></g>`,

'nat-atmosphere': `
<circle cx="50" cy="56" r="26" fill="#5fb7e8"/>
<path d="M36 46 q10 -6 20 0 q8 6 16 2" fill="none" stroke="#ffffff" stroke-width="4"/>
<path d="M40 66 q10 6 20 0" fill="none" stroke="#ffffff" stroke-width="4"/>
<g fill="none" stroke="#c9d8e8" stroke-width="4" stroke-dasharray="7 6">
<ellipse cx="50" cy="56" rx="40" ry="40"/>
<ellipse cx="50" cy="56" rx="47" ry="47"/></g>`,

'nat-glacier': `
<path d="M14 84 L34 34 L54 54 L66 30 L88 84 Z" fill="#bfe4f7"/>
<path d="M34 34 L46 58 L34 54 L24 60 Z" fill="#ffffff" stroke="var(--text)"/>
<path d="M66 30 L76 52 L66 50 L58 56 Z" fill="#ffffff" stroke="var(--text)"/>
<path d="M14 84 q36 8 74 0" fill="none" stroke="#5fb7e8" stroke-width="5"/>`

};
