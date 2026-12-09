/* ============================================================
   Word Workshop — content banks.

   VOCAB    the shared vocabulary: every word carries a tier
            (difficulty band), a focus group, a kid-friendly
            definition, and a symbol id (PECS-style art lives
            in symbols.js / symbols-extra.js). Word Match draws
            distractors from the same band, so one bank feeds
            every direction of the game.
   STORY    names, settings, objects and past-tense verbs for
            Story Time's generator, plus per-question-kind
            templates (who / where / why / order).
   SENTENCE correct sentences with a rule-tagged mistake ready
            to inject: capital, punctuation, space, spelling,
            verb tense. The displayed text swaps in `bad`; the
            student taps the broken token.
   SPELLING Word Builder lists by pattern (cvc, long vowels,
            blends, digraphs, sight words), each with a clue.

   Design rules: content is deterministic per tap (no surprise
   randomness mid-question), distractors are never the answer,
   and every spoken string is plain enough for TTS.
   ============================================================ */

'use strict';

/* ---------- Symbol helper ----------
   symbols.js defines SYMBOLS = { id: '<svg inner markup>' }.
   The wrapper supplies the shared PECS-style attributes: bold
   dark outline, round joins, 100x100 card. Fills are flat
   mid-tone colors that read on light and dark palettes alike.

   Generated-art migration: ids listed in SYMBOL_PNG render as
   <img src="img/symbols/<id>.png"> (the AI-generated cutouts)
   instead of the hand-drawn SVG. If a PNG ever fails to load,
   symFallback() swaps the inline SVG back in, so the list can
   be filled in gradually, category by category, with no
   broken-image risk. */

const SYMBOL_PNG = new Set([
  /* every id in img/symbols/*.png — generated PECS-style art.
     To migrate another symbol later: drop its PNG in img/symbols/
     and add its id here; remove the id to fall back to the SVG. */
  'act-analyze', 'act-carry', 'act-climb', 'act-compare',
  'act-cook', 'act-dance', 'act-eat', 'act-jump',
  'act-measure', 'act-predict', 'act-read', 'act-run',
  'act-sing', 'act-sleep', 'act-summarize', 'act-swim',
  'act-throw', 'act-whisper', 'act-write', 'apple',
  'banana', 'bee', 'bird', 'bread',
  'broccoli', 'carbohydrate', 'carrot', 'cat',
  'cheese', 'cookie', 'cow', 'dog',
  'duck', 'ecosystem', 'egg', 'elephant',
  'face-angry', 'face-anxious', 'face-confident', 'face-confused',
  'face-curious', 'face-excited', 'face-frustrated', 'face-grateful',
  'face-happy', 'face-overwhelmed', 'face-proud', 'face-reluctant',
  'face-sad', 'face-scared', 'face-shy', 'face-surprised',
  'face-tired', 'face-worried', 'fish', 'frog',
  'giraffe', 'grain', 'habitat', 'horse',
  'juice', 'lion', 'mammal', 'migration',
  'milk', 'nat-atmosphere', 'nat-climate', 'nat-cloud',
  'nat-erosion', 'nat-flower', 'nat-forest', 'nat-glacier',
  'nat-leaf', 'nat-moon', 'nat-mountain', 'nat-ocean',
  'nat-rain', 'nat-river', 'nat-seed', 'nat-snow',
  'nat-star', 'nat-sun', 'nat-tree', 'nat-wind',
  'nutrition', 'orange', 'penguin', 'pig',
  'protein', 'rabbit', 'recipe', 'sandwich',
  'sc-ball', 'sc-beach', 'sc-farm', 'school-bag',
  'school-book', 'school-chair', 'school-clock', 'school-dictionary',
  'school-eraser', 'school-essay', 'school-globe', 'school-grammar',
  'school-homework', 'school-library', 'school-notebook', 'school-paint',
  'school-pencil', 'school-ruler', 'school-scissors', 'school-teacher',
  'school-thesis', 'sc-kitchen', 'sc-kite', 'sc-mail',
  'sc-park', 'sc-school', 'sc-store', 'sheep',
  'soup', 'spaghetti', 'strawberry', 'turtle',
  'whale'
]);

function symFallback(img, id) {
  const body = (typeof SYMBOLS !== 'undefined' && SYMBOLS[id]) ||
               (typeof SYMBOLS_EXTRA !== 'undefined' && SYMBOLS_EXTRA[id]) ||
               null;
  if (!body || !img.parentNode) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = '<svg viewBox="0 0 100 100" class="' + img.className +
    '" fill="none" stroke="var(--text)" stroke-width="4" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    body + '</svg>';
  img.parentNode.replaceChild(tmp.firstChild, img);
}

function symSvg(id, cls) {
  const klass = 'sym-svg' + (cls ? ' ' + cls : '');
  if (typeof SYMBOL_PNG !== 'undefined' && SYMBOL_PNG.has(id)) {
    return '<img src="img/symbols/' + id + '.png" class="' + klass +
      '" alt="" aria-hidden="true" draggable="false" ' +
      'onerror="symFallback(this,\'' + id + '\')">';
  }
  const body = (typeof SYMBOLS !== 'undefined' && SYMBOLS[id]) ||
               (typeof SYMBOLS_EXTRA !== 'undefined' && SYMBOLS_EXTRA[id]) ||
               null;
  if (!body) return '';
  return '<svg viewBox="0 0 100 100" class="' + klass +
    '" fill="none" stroke="var(--text)" stroke-width="4" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    body + '</svg>';
}

/* ---------- Vocabulary ----------
   tier: 0 = picture words (K–1) … 4 = advanced (9–12)
   group: matches FOCUS.match ids. */

const VOCAB = [
  /* --- Animals --- */
  { w: 'cat', def: 'a soft pet that says meow', g: 'animals', t: 0, s: 'cat' },
  { w: 'dog', def: 'a pet that barks and wags its tail', g: 'animals', t: 0, s: 'dog' },
  { w: 'fish', def: 'an animal that swims in water', g: 'animals', t: 0, s: 'fish' },
  { w: 'bird', def: 'an animal with wings that flies', g: 'animals', t: 0, s: 'bird' },
  { w: 'cow', def: 'a big farm animal that gives milk', g: 'animals', t: 0, s: 'cow' },
  { w: 'pig', def: 'a pink farm animal that rolls in mud', g: 'animals', t: 0, s: 'pig' },
  { w: 'horse', def: 'a strong animal people ride', g: 'animals', t: 0, s: 'horse' },
  { w: 'duck', def: 'a bird that swims and says quack', g: 'animals', t: 0, s: 'duck' },
  { w: 'sheep', def: 'a fluffy farm animal that says baa', g: 'animals', t: 0, s: 'sheep' },
  { w: 'rabbit', def: 'a soft animal with long ears', g: 'animals', t: 1, s: 'rabbit' },
  { w: 'frog', def: 'a green animal that hops', g: 'animals', t: 1, s: 'frog' },
  { w: 'turtle', def: 'a slow animal with a shell', g: 'animals', t: 1, s: 'turtle' },
  { w: 'lion', def: 'a big wild cat with a mane', g: 'animals', t: 1, s: 'lion' },
  { w: 'bee', def: 'a buzzing insect that makes honey', g: 'animals', t: 1, s: 'bee' },
  { w: 'elephant', def: 'a huge animal with a long trunk', g: 'animals', t: 2, s: 'elephant' },
  { w: 'penguin', def: 'a black and white bird that cannot fly', g: 'animals', t: 2, s: 'penguin' },
  { w: 'giraffe', def: 'an animal with a very long neck', g: 'animals', t: 2, s: 'giraffe' },
  { w: 'mammal', def: 'an animal that feeds its babies milk', g: 'animals', t: 3, s: 'mammal' },
  { w: 'habitat', def: 'the natural home of a plant or animal', g: 'animals', t: 3, s: 'habitat' },
  { w: 'ecosystem', def: 'all the living things working together in one place', g: 'animals', t: 4, s: 'ecosystem' },
  { w: 'migration', def: 'a long trip animals take each season', g: 'animals', t: 4, s: 'migration' },

  /* --- Food --- */
  { w: 'apple', def: 'a round red fruit that grows on trees', g: 'food', t: 0, s: 'apple' },
  { w: 'milk', def: 'a white drink that comes from cows', g: 'food', t: 0, s: 'milk' },
  { w: 'bread', def: 'a soft baked food we slice', g: 'food', t: 0, s: 'bread' },
  { w: 'egg', def: 'a food that comes from a hen', g: 'food', t: 0, s: 'egg' },
  { w: 'banana', def: 'a long yellow fruit', g: 'food', t: 0, s: 'banana' },
  { w: 'juice', def: 'a sweet drink made from fruit', g: 'food', t: 0, s: 'juice' },
  { w: 'cookie', def: 'a small sweet baked treat', g: 'food', t: 0, s: 'cookie' },
  { w: 'carrot', def: 'an orange vegetable that grows in dirt', g: 'food', t: 1, s: 'carrot' },
  { w: 'cheese', def: 'a yellow food made from milk', g: 'food', t: 1, s: 'cheese' },
  { w: 'sandwich', def: 'filling between two slices of bread', g: 'food', t: 1, s: 'sandwich' },
  { w: 'soup', def: 'hot liquid food you eat with a spoon', g: 'food', t: 1, s: 'soup' },
  { w: 'orange', def: 'a round citrus fruit', g: 'food', t: 1, s: 'orange' },
  { w: 'broccoli', def: 'a green vegetable with a tree-like top', g: 'food', t: 2, s: 'broccoli' },
  { w: 'spaghetti', def: 'long thin noodles with sauce', g: 'food', t: 2, s: 'spaghetti' },
  { w: 'strawberry', def: 'a small red fruit with seeds outside', g: 'food', t: 2, s: 'strawberry' },
  { w: 'grain', def: 'a seed we make bread and cereal from', g: 'food', t: 3, s: 'grain' },
  { w: 'protein', def: 'the part of food that helps muscles grow', g: 'food', t: 3, s: 'protein' },
  { w: 'nutrition', def: 'the good things food gives your body', g: 'food', t: 3, s: 'nutrition' },
  { w: 'carbohydrate', def: 'a food your body uses for quick energy', g: 'food', t: 4, s: 'carbohydrate' },
  { w: 'recipe', def: 'a list of steps for cooking a meal', g: 'food', t: 4, s: 'recipe' },

  /* --- Feelings --- */
  { w: 'happy', def: 'feeling glad and smiling', g: 'feelings', t: 0, s: 'face-happy' },
  { w: 'sad', def: 'feeling like crying', g: 'feelings', t: 0, s: 'face-sad' },
  { w: 'angry', def: 'feeling mad about something', g: 'feelings', t: 0, s: 'face-angry' },
  { w: 'scared', def: 'feeling afraid', g: 'feelings', t: 0, s: 'face-scared' },
  { w: 'tired', def: 'feeling sleepy and worn out', g: 'feelings', t: 0, s: 'face-tired' },
  { w: 'excited', def: 'feeling eager and full of energy', g: 'feelings', t: 0, s: 'face-excited' },
  { w: 'proud', def: 'feeling good about what you did', g: 'feelings', t: 1, s: 'face-proud' },
  { w: 'worried', def: 'feeling nervous about something', g: 'feelings', t: 1, s: 'face-worried' },
  { w: 'surprised', def: 'feeling amazed by something sudden', g: 'feelings', t: 1, s: 'face-surprised' },
  { w: 'shy', def: 'feeling nervous around people', g: 'feelings', t: 1, s: 'face-shy' },
  { w: 'confused', def: 'feeling puzzled and unsure', g: 'feelings', t: 2, s: 'face-confused' },
  { w: 'curious', def: 'wanting to know and learn more', g: 'feelings', t: 2, s: 'face-curious' },
  { w: 'frustrated', def: 'feeling stuck and upset', g: 'feelings', t: 2, s: 'face-frustrated' },
  { w: 'grateful', def: 'feeling thankful to someone', g: 'feelings', t: 3, s: 'face-grateful' },
  { w: 'anxious', def: 'feeling nervous inside', g: 'feelings', t: 3, s: 'face-anxious' },
  { w: 'confident', def: 'feeling sure of yourself', g: 'feelings', t: 3, s: 'face-confident' },
  { w: 'overwhelmed', def: 'feeling like there is too much at once', g: 'feelings', t: 4, s: 'face-overwhelmed' },
  { w: 'reluctant', def: 'not wanting to go along with something', g: 'feelings', t: 4, s: 'face-reluctant' },

  /* --- Actions --- */
  { w: 'run', def: 'moving fast on your feet', g: 'actions', t: 0, s: 'act-run' },
  { w: 'jump', def: 'pushing your body up into the air', g: 'actions', t: 0, s: 'act-jump' },
  { w: 'eat', def: 'putting food in your mouth', g: 'actions', t: 0, s: 'act-eat' },
  { w: 'sleep', def: 'resting with your eyes closed', g: 'actions', t: 0, s: 'act-sleep' },
  { w: 'read', def: 'looking at words and understanding them', g: 'actions', t: 0, s: 'act-read' },
  { w: 'write', def: 'making words with a pencil', g: 'actions', t: 0, s: 'act-write' },
  { w: 'swim', def: 'moving your body through water', g: 'actions', t: 1, s: 'act-swim' },
  { w: 'sing', def: 'making music with your voice', g: 'actions', t: 1, s: 'act-sing' },
  { w: 'dance', def: 'moving your body to music', g: 'actions', t: 1, s: 'act-dance' },
  { w: 'climb', def: 'going up using your hands and feet', g: 'actions', t: 1, s: 'act-climb' },
  { w: 'cook', def: 'getting food ready to eat', g: 'actions', t: 1, s: 'act-cook' },
  { w: 'throw', def: 'sending something through the air with your hand', g: 'actions', t: 1, s: 'act-throw' },
  { w: 'measure', def: 'finding out how long or how big something is', g: 'actions', t: 2, s: 'act-measure' },
  { w: 'carry', def: 'holding something while you move', g: 'actions', t: 2, s: 'act-carry' },
  { w: 'whisper', def: 'speaking very quietly', g: 'actions', t: 2, s: 'act-whisper' },
  { w: 'analyze', def: 'looking closely to understand how something works', g: 'actions', t: 3, s: 'act-analyze' },
  { w: 'compare', def: 'seeing how two things are alike and different', g: 'actions', t: 3, s: 'act-compare' },
  { w: 'predict', def: 'guessing what will happen next', g: 'actions', t: 4, s: 'act-predict' },
  { w: 'summarize', def: 'telling the main points in a short way', g: 'actions', t: 4, s: 'act-summarize' },

  /* --- School --- */
  { w: 'book', def: 'pages we read', g: 'school', t: 0, s: 'school-book' },
  { w: 'pencil', def: 'a tool we write and draw with', g: 'school', t: 0, s: 'school-pencil' },
  { w: 'chair', def: 'a seat with a back', g: 'school', t: 0, s: 'school-chair' },
  { w: 'clock', def: 'something that tells the time', g: 'school', t: 0, s: 'school-clock' },
  { w: 'bag', def: 'something that holds your things', g: 'school', t: 0, s: 'school-bag' },
  { w: 'teacher', def: 'a person who helps you learn', g: 'school', t: 0, s: 'school-teacher' },
  { w: 'ruler', def: 'a tool that measures length', g: 'school', t: 1, s: 'school-ruler' },
  { w: 'eraser', def: 'takes pencil marks away', g: 'school', t: 1, s: 'school-eraser' },
  { w: 'notebook', def: 'paper bound together for notes', g: 'school', t: 1, s: 'school-notebook' },
  { w: 'scissors', def: 'a tool that cuts paper', g: 'school', t: 1, s: 'school-scissors' },
  { w: 'library', def: 'a quiet place full of books', g: 'school', t: 2, s: 'school-library' },
  { w: 'homework', def: 'work you finish at home', g: 'school', t: 2, s: 'school-homework' },
  { w: 'paint', def: 'colors you make pictures with', g: 'school', t: 2, s: 'school-paint' },
  { w: 'globe', def: 'a round map of the whole world', g: 'school', t: 2, s: 'school-globe' },
  { w: 'dictionary', def: 'a book that lists what words mean', g: 'school', t: 3, s: 'school-dictionary' },
  { w: 'grammar', def: 'the rules for how we use words', g: 'school', t: 3, s: 'school-grammar' },
  { w: 'essay', def: 'a short piece of writing about one topic', g: 'school', t: 4, s: 'school-essay' },
  { w: 'thesis', def: 'a long paper you research and prove', g: 'school', t: 4, s: 'school-thesis' },

  /* --- Nature --- */
  { w: 'sun', def: 'the bright star that lights our day', g: 'nature', t: 0, s: 'nat-sun' },
  { w: 'moon', def: 'the glowing shape in the night sky', g: 'nature', t: 0, s: 'nat-moon' },
  { w: 'star', def: 'a tiny light far away in the sky', g: 'nature', t: 0, s: 'nat-star' },
  { w: 'tree', def: 'a tall plant with a trunk and leaves', g: 'nature', t: 0, s: 'nat-tree' },
  { w: 'flower', def: 'the colorful part of a plant', g: 'nature', t: 0, s: 'nat-flower' },
  { w: 'rain', def: 'water falling from the clouds', g: 'nature', t: 0, s: 'nat-rain' },
  { w: 'leaf', def: 'the flat green part of a plant', g: 'nature', t: 0, s: 'nat-leaf' },
  { w: 'cloud', def: 'a white puff floating in the sky', g: 'nature', t: 1, s: 'nat-cloud' },
  { w: 'snow', def: 'cold white flakes that fall', g: 'nature', t: 1, s: 'nat-snow' },
  { w: 'river', def: 'water flowing across the land', g: 'nature', t: 1, s: 'nat-river' },
  { w: 'mountain', def: 'very high land with a peak', g: 'nature', t: 1, s: 'nat-mountain' },
  { w: 'wind', def: 'moving air you can feel', g: 'nature', t: 1, s: 'nat-wind' },
  { w: 'ocean', def: 'a huge body of salt water', g: 'nature', t: 2, s: 'nat-ocean' },
  { w: 'forest', def: 'a wide place full of trees', g: 'nature', t: 2, s: 'nat-forest' },
  { w: 'seed', def: 'a baby plant starting to grow', g: 'nature', t: 2, s: 'nat-seed' },
  { w: 'erosion', def: 'wearing away of soil and rock', g: 'nature', t: 3, s: 'nat-erosion' },
  { w: 'climate', def: 'the usual weather of a place', g: 'nature', t: 3, s: 'nat-climate' },
  { w: 'atmosphere', def: 'the layer of air around the Earth', g: 'nature', t: 4, s: 'nat-atmosphere' },
  { w: 'glacier', def: 'a slow-moving river of ice', g: 'nature', t: 4, s: 'nat-glacier' }
];

/* ---------- Vocabulary helpers ---------- */

function vocabAt(tier, groups) {
  const want = groups && groups.length ? groups : null;
  let pool = VOCAB.filter((v) => v.t === tier && (!want || want.includes(v.g)));
  if (pool.length < 6) {
    /* Thin band — widen to nearby tiers so choices never repeat. */
    pool = VOCAB.filter((v) => Math.abs(v.t - tier) <= 1 &&
      (!want || want.includes(v.g)));
  }
  if (pool.length < 6) pool = VOCAB.filter((v) => Math.abs(v.t - tier) <= 1);
  return pool;
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Pick one entry from `pool`, avoiding the last few picks so a
   round does not repeat itself (mirrors math's pickFrom). */
function pickFresh(pool, avoid) {
  const fresh = pool.filter((x) => !avoid || !avoid.includes(
    typeof x === 'string' ? x : (x.w || '')));
  const from = fresh.length ? fresh : pool;
  return from[randInt(0, from.length - 1)];
}

/* Word Match question: a definition prompt + three symbol word
   cards. Distractors come from the same band and, when possible,
   the same group — so the picture supports without giving it away. */
function makeMatchQuestion(tier, groups, avoid) {
  const pool = vocabAt(tier, groups);
  const answer = pickFresh(pool, avoid);
  /* Same-group, same-tier distractors first; widen if thin. */
  let mates = pool.filter((v) => v.w !== answer.w && v.g === answer.g);
  if (mates.length < 2) mates = pool.filter((v) => v.w !== answer.w);
  mates = shuffle(mates);
  const wrong = mates.slice(0, 2);
  const choices = shuffle([
    { w: answer.w, s: answer.s, correct: true },
    { w: wrong[0].w, s: wrong[0].s, correct: false },
    { w: wrong[1].w, s: wrong[1].s, correct: false }
  ]);
  return {
    def: answer.def,
    answerSpeak: answer.w,
    sym: answer.s,
    choices: choices,
    hint: 'It starts with the letter ' + answer.w[0].toUpperCase() +
      ' and has ' + answer.w.length + ' letters.'
  };
}

/* ---------- Story Time bank ---------- */

const STORY = {
  names: ['Maya', 'Leo', 'Ava', 'Noah', 'Zoe', 'Sam', 'Ruby', 'Omar', 'Emma', 'Kai'],
  settings: [
    { w: 'park', s: 'sc-park' },
    { w: 'school', s: 'sc-school' },
    { w: 'beach', s: 'sc-beach' },
    { w: 'farm', s: 'sc-farm' },
    { w: 'store', s: 'sc-store' },
    { w: 'library', s: 'school-library' },
    { w: 'kitchen', s: 'sc-kitchen' }
  ],
  objects: [
    { w: 'ball', s: 'sc-ball' },
    { w: 'apple', s: 'apple' },
    { w: 'book', s: 'school-book' },
    { w: 'flower', s: 'nat-flower' },
    { w: 'cookie', s: 'cookie' },
    { w: 'kite', s: 'sc-kite' }
  ],
  verbs: ['played', 'ate', 'read', 'drew', 'sang', 'walked'],
  reasons: ['hungry', 'tired', 'thirsty'],
  decoys: ['because it started to rain', 'because the bell rang',
           'because the sun went down']
};

/* One generator per question kind. `set` and `obj` are the bank's
   { w, s } entries — text uses `.w`, the picture row uses `.s`.
   Each returns { passage, question, answer, speak?, icons, } */
const STORY_TPL = {
  who: [
    (n1, n2, set, obj) => ({
      passage: n1 + ' went to the ' + set.w + ' in the afternoon.',
      question: 'Who went to the ' + set.w + '?',
      answer: n1,
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: n1 + ' and ' + n2 + ' met at the ' + set.w + '. ' +
        n1 + ' brought ' + art(obj.w) + obj.w + '.',
      question: 'Who brought ' + art(obj.w) + obj.w + '?',
      answer: n1,
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: 'At the ' + set.w + ', ' + n1 + ' saw ' + art(obj.w) + obj.w +
        ' and smiled.',
      question: 'Who saw ' + art(obj.w) + obj.w + '?',
      answer: n1,
      icons: [set.s, obj.s]
    })
  ],
  where: [
    (n1, n2, set, obj) => ({
      passage: n1 + ' walked to the ' + set.w + ' with ' + art(obj.w) + obj.w + '.',
      question: 'Where did ' + n1 + ' go?',
      answer: 'the ' + set.w,
      speak: set.w,
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: n1 + ' and ' + n2 + ' spent the morning at the ' +
        set.w + '.',
      question: 'Where did ' + n1 + ' spend the morning?',
      answer: 'the ' + set.w,
      speak: set.w,
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: 'After lunch ' + n1 + ' went back to the ' + set.w +
        ' to read ' + art(obj.w) + obj.w + '.',
      question: 'Where did ' + n1 + ' go after lunch?',
      answer: 'the ' + set.w,
      speak: set.w,
      icons: [set.s, obj.s]
    })
  ],
  why: [
    (n1, n2, set, obj) => ({
      passage: n1 + ' was hungry. ' + n1 + ' ate ' + art(obj.w) + obj.w + '.',
      question: 'Why did ' + n1 + ' eat the ' + obj.w + '?',
      answer: 'Because ' + n1 + ' was hungry.',
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: n1 + ' was thirsty after the walk. ' + n1 +
        ' drank some juice.',
      question: 'Why did ' + n1 + ' drink juice?',
      answer: 'Because ' + n1 + ' was thirsty.',
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: n1 + ' was tired. ' + n1 + ' sat down and rested.',
      question: 'Why did ' + n1 + ' sit down?',
      answer: 'Because ' + n1 + ' was tired.',
      icons: [set.s, obj.s]
    })
  ],
  order: [
    (n1, n2, set, obj) => ({
      passage: 'First ' + n1 + ' ate ' + art(obj.w) + obj.w + '. Then ' + n1 +
        ' played at the ' + set.w + '.',
      question: 'What did ' + n1 + ' do first?',
      answer: cap(art(obj.w) + obj.w) + '.',
      speak: 'ate ' + art(obj.w) + obj.w,
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: n1 + ' read a book. After that ' + n1 + ' walked to ' +
        'the ' + set.w + '.',
      question: 'What did ' + n1 + ' do first?',
      answer: 'Read a book.',
      speak: 'read a book',
      icons: [set.s, obj.s]
    }),
    (n1, n2, set, obj) => ({
      passage: 'First it rained. Then ' + n1 + ' went to the ' +
        set.w + ' with ' + n2 + '.',
      question: 'What happened first?',
      answer: 'It rained.',
      speak: 'it rained',
      icons: [set.s, obj.s]
    })
  ]
};

function makeStoryQuestion(kinds, avoid) {
  const kind = kinds.includes('order') && Math.random() < 0.25 ? 'order'
    : pickFresh(kinds, null);
  const tplList = STORY_TPL[kind] || STORY_TPL.who;
  const tpl = pickFresh(tplList, null);
  const n1 = pickFresh(STORY.names, avoid && avoid.names);
  const n2 = pickFresh(STORY.names.filter((x) => x !== n1), null);
  const set = pickFresh(STORY.settings, avoid && avoid.sets);
  const obj = pickFresh(STORY.objects, avoid && avoid.objs);
  const built = tpl(n1, n2, set, obj);

  /* Distractors: other names / settings / plausible wrong answers,
     never the answer itself. */
  let wrong = [];
  if (kind === 'who') {
    wrong = shuffle(STORY.names.filter((x) => x !== built.answer)).slice(0, 2)
      .map((x) => ({ text: x, speak: x }));
  } else if (kind === 'where') {
    wrong = shuffle(STORY.settings.filter((x) => 'the ' + x.w !== built.answer))
      .slice(0, 2).map((x) => ({ text: 'the ' + x.w, speak: x.w }));
  } else if (kind === 'why') {
    wrong = shuffle(STORY.decoys).slice(0, 2).map((x) => ({ text: cap(x), speak: x }));
  } else {
    /* order: two other short events */
    const alts = ['Sang a song', 'Drew a picture', 'Walked home', 'Saw a friend'];
    wrong = shuffle(alts.filter((x) => x.toLowerCase() !==
      String(built.answer).toLowerCase())).slice(0, 2)
      .map((x) => ({ text: x + '.', speak: x.toLowerCase() }));
  }

  const choices = shuffle([
    { text: built.answer, speak: built.speak || built.answer, correct: true }
  ].concat(wrong));

  return {
    passage: built.passage,
    question: built.question,
    choices: choices,
    answerSpeak: built.speak || built.answer,
    icons: built.icons,
    hint: 'Listen to the story again — the answer is right in it.'
  };
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* 'a ball' but 'an apple' — grammar the story must not fumble. */
function art(w) { return /^[aeiou]/i.test(String(w)) ? 'an ' : 'a '; }

/* ---------- Sentence Sense bank ----------
   Entry: { w: correct tokens, rule, at, span, bad, say, hint }
   Display swaps tokens[at .. at+span) for `bad`; the student taps
   that chip. `say` is the spoken form of the CORRECT token. */

const SENTENCES = [
  /* Capital letters */
  { w: ['She', 'walked', 'to', 'school', '.'], rule: 'cap', at: 0, span: 1, bad: 'she', say: 'She', hint: 'Look at the very first word.' },
  { w: ['My', 'friend', 'is', 'named', 'Mia', '.'], rule: 'cap', at: 4, span: 1, bad: 'mia', say: 'Mia', hint: 'Names always start with a big letter.' },
  { w: ['We', 'visited', 'Paris', 'last', 'summer', '.'], rule: 'cap', at: 2, span: 1, bad: 'paris', say: 'Paris', hint: 'Place names always start with a big letter.' },
  { w: ['He', 'has', 'a', 'dog', 'named', 'Rex', '.'], rule: 'cap', at: 5, span: 1, bad: 'rex', say: 'Rex', hint: 'A pet\u2019s name is a name too.' },
  { w: ['Today', 'is', 'Monday', '.'], rule: 'cap', at: 2, span: 1, bad: 'monday', say: 'Monday', hint: 'Days of the week are names.' },
  { w: ['They', 'live', 'in', 'Canada', '.'], rule: 'cap', at: 3, span: 1, bad: 'canada', say: 'Canada', hint: 'Country names start big.' },

  /* Punctuation */
  { w: ['Do', 'you', 'like', 'dogs', '?'], rule: 'punct', at: 4, span: 1, bad: '.', say: 'a question mark', hint: 'Is someone asking a question?' },
  { w: ['What', 'a', 'nice', 'day', '!'], rule: 'punct', at: 4, span: 1, bad: '.', say: 'an exclamation mark', hint: 'This sentence is excited!' },
  { w: ['Where', 'is', 'my', 'shoe', '?'], rule: 'punct', at: 4, span: 1, bad: '.', say: 'a question mark', hint: 'It asks where \u2014 so it needs ?' },
  { w: ['Stop', '!', 'said', 'Mia', '.'], rule: 'punct', at: 1, span: 1, bad: ',', say: 'an exclamation mark', hint: 'Someone is shouting!' },
  { w: ['Can', 'we', 'play', 'outside', '.'], rule: 'punct', at: 4, span: 1, bad: '?', say: 'a question mark', hint: 'This is a question \u2014 look at the first word.' },
  { w: ['Ouch', '!', 'that', 'hurt', '.'], rule: 'punct', at: 1, span: 1, bad: ',', say: 'an exclamation mark', hint: 'That is a sudden feeling!' },

  /* Spaces */
  { w: ['I', 'like', 'to', 'play', '.'], rule: 'space', at: 1, span: 2, bad: 'liketo', say: 'like to', hint: 'Say it slowly \u2014 is there a gap?' },
  { w: ['She', 'can', 'see', 'the', 'cat', '.'], rule: 'space', at: 2, span: 2, bad: 'seethe', say: 'see the', hint: 'Two words got stuck together.' },
  { w: ['We', 'had', 'a', 'lot', 'of', 'fun', '.'], rule: 'space', at: 2, span: 2, bad: 'alot', say: 'a lot', hint: '\u201CA lot\u201D is always two words.' },
  { w: ['He', 'is', 'very', 'tall', '.'], rule: 'space', at: 2, span: 2, bad: 'verytall', say: 'very tall', hint: 'Each word needs its own space.' },
  { w: ['My', 'mom', 'drove', 'us', 'to', 'school', '.'], rule: 'space', at: 2, span: 2, bad: 'droveus', say: 'drove us', hint: 'Listen \u2014 where is the gap?' },

  /* Spelling */
  { w: ['Yesterday', 'we', 'played', 'outside', '.'], rule: 'spell', at: 0, span: 1, bad: 'Yesturday', say: 'Yesterday', hint: 'It starts with \u201Cyes\u201D.' },
  { w: ['The', 'weather', 'is', 'sunny', '.'], rule: 'spell', at: 1, span: 1, bad: 'wether', say: 'weather', hint: 'It has \u201Chear\u201D in the middle.' },
  { w: ['I', 'want', 'to', 'come', 'too', '.'], rule: 'spell', at: 3, span: 1, bad: 'cum', say: 'come', hint: 'It starts like \u201Ccup\u201D.' },
  { w: ['Please', 'be', 'quiet', '.'], rule: 'spell', at: 3, span: 1, bad: 'quyet', say: 'quiet', hint: 'It starts with \u201Cqui\u201D.' },
  { w: ['Their', 'house', 'is', 'big', '.'], rule: 'spell', at: 0, span: 1, bad: 'There', say: 'Their', hint: 'This one shows who owns it.' },
  { w: ['We', 'walked', 'to', 'the', 'park', '.'], rule: 'spell', at: 1, span: 1, bad: 'waliked', say: 'walked', hint: 'Say it: walk-ed.' },

  /* Word tense */
  { w: ['She', 'walks', 'to', 'school', 'every', 'day', '.'], rule: 'verb', at: 1, span: 1, bad: 'walk', say: 'walks', hint: 'One person, every day \u2014 listen to the ending.' },
  { w: ['Yesterday', 'he', 'played', 'with', 'blocks', '.'], rule: 'verb', at: 2, span: 1, bad: 'plays', say: 'played', hint: 'Yesterday means it already happened.' },
  { w: ['The', 'baby', 'cries', 'when', 'she', 'is', 'hungry', '.'], rule: 'verb', at: 2, span: 1, bad: 'cry', say: 'cries', hint: 'One baby \u2014 listen to the ending.' },
  { w: ['They', 'are', 'ready', 'for', 'lunch', '.'], rule: 'verb', at: 1, span: 1, bad: 'is', say: 'are', hint: 'More than one person.' },
  { w: ['We', 'walked', 'to', 'the', 'store', '.'], rule: 'verb', at: 1, span: 1, bad: 'walk', say: 'walked', hint: 'It already happened \u2014 it needs -ed.' },
  { w: ['The', 'birds', 'sing', 'every', 'morning', '.'], rule: 'verb', at: 2, span: 1, bad: 'sings', say: 'sing', hint: 'More than one bird.' }
];

/* 'a dog named rex .' reads better as 'a dog named rex.' — join
   tokens with no space before punctuation. Used for every printed
   and spoken sentence form. */
function joinTokens(list) {
  let out = '';
  for (let i = 0; i < list.length; i++) {
    const t = String(list[i]);
    if (i === 0) { out = t; continue; }
    if (/^[.,!?;:'\u201D\u2019)]$/.test(t)) out += t;
    else if (/^[(\u201C\u2018]$/.test(out.slice(-1))) out += t;
    else out += ' ' + t;
  }
  return out;
}

function makeSentenceQuestion(rules, tier, avoid) {
  let pool = SENTENCES.filter((s) => rules.includes(s.rule));
  if (!pool.length) pool = SENTENCES;
  if (!pool.length) pool = SENTENCES;
  const s = pickFresh(pool, avoid && avoid.lines);
  const words = s.w.slice();
  /* Inject the mistake. */
  const injected = words.splice(s.at, s.span, s.bad);
  return {
    words: words,
    answerIdx: s.at,
    answerSpeak: s.say,
    hint: s.hint,
    rule: s.rule
  };
}

/* ---------- Word Builder spelling lists ----------
   { w, clue, sym? } — clue is spoken when its text is tapped. */

const SPELLING = {
  cvc: [
    { w: 'cat', clue: 'a soft pet that says meow', sym: 'cat' },
    { w: 'dog', clue: 'a pet that barks', sym: 'dog' },
    { w: 'pig', clue: 'a pink farm animal', sym: 'pig' },
    { w: 'sun', clue: 'the bright star in our sky', sym: 'nat-sun' },
    { w: 'egg', clue: 'a food that comes from a hen', sym: 'egg' },
    { w: 'bed', clue: 'you sleep in it at night' },
    { w: 'hat', clue: 'it goes on your head' },
    { w: 'cup', clue: 'you drink from it' },
    { w: 'fox', clue: 'a clever animal with a bushy tail' },
    { w: 'log', clue: 'a cut piece of a tree trunk' },
    { w: 'map', clue: 'it shows you where to go' },
    { w: 'hen', clue: 'a mother chicken' }
  ],
  longv: [
    { w: 'cake', clue: 'a sweet treat for a birthday' },
    { w: 'bike', clue: 'you ride it on two wheels' },
    { w: 'rope', clue: 'it is long and strong for pulling' },
    { w: 'seed', clue: 'a baby plant', sym: 'nat-seed' },
    { w: 'mail', clue: 'letters you send', sym: 'sc-mail' },
    { w: 'boat', clue: 'it floats on water' },
    { w: 'rain', clue: 'water falling from clouds', sym: 'nat-rain' },
    { w: 'tree', clue: 'a tall plant with a trunk', sym: 'nat-tree' },
    { w: 'name', clue: 'what people call you' },
    { w: 'kite', clue: 'it flies on a string', sym: 'sc-kite' },
    { w: 'note', clue: 'a short message you write' },
    { w: 'cake', clue: 'a sweet treat for a birthday' }
  ],
  blend: [
    { w: 'stop', clue: 'to stop means to not go' },
    { w: 'frog', clue: 'a green animal that hops', sym: 'frog' },
    { w: 'clap', clue: 'to clap your hands together' },
    { w: 'drum', clue: 'an instrument you hit' },
    { w: 'swim', clue: 'to move through water', sym: 'act-swim' },
    { w: 'plan', clue: 'an idea for what to do' },
    { w: 'gift', clue: 'a present for someone' },
    { w: 'nest', clue: 'where a bird lays eggs' },
    { w: 'hand', clue: 'the end of your arm' },
    { w: 'truck', clue: 'a big vehicle that carries things' },
    { w: 'block', clue: 'a toy you stack up' },
    { w: 'drift', clue: 'to float slowly along' }
  ],
  digraph: [
    { w: 'fish', clue: 'an animal that swims', sym: 'fish' },
    { w: 'ship', clue: 'a big boat on the sea' },
    { w: 'chat', clue: 'a friendly talk' },
    { w: 'much', clue: 'a lot of something' },
    { w: 'path', clue: 'a way you walk along' },
    { w: 'thin', clue: 'the opposite of fat' },
    { w: 'shell', clue: 'a hard cover from the beach' },
    { w: 'phone', clue: 'you call people with it' },
    { w: 'this', clue: 'the one right here' },
    { w: 'wheel', clue: 'it turns on a bike or car' },
    { w: 'whale', clue: 'a huge animal that swims', sym: 'whale' },
    { w: 'chick', clue: 'a baby chicken' }
  ],
  sight: [
    { w: 'the', clue: 'the word before almost any noun' },
    { w: 'said', clue: 'past tense of say' },
    { w: 'was', clue: 'past tense of is' },
    { w: 'you', clue: 'the person you are talking to' },
    { w: 'come', clue: 'to move towards someone' },
    { w: 'have', clue: 'to own or hold something' },
    { w: 'they', clue: 'more than one person' },
    { w: 'what', clue: 'a word for asking' },
    { w: 'when', clue: 'a word about time' },
    { w: 'love', clue: 'to care about someone very much' },
    { w: 'does', clue: 'a helper word for one person' },
    { w: 'there', clue: 'that place over there' }
  ]
};

/* Word Builder question: pick a pattern the student enabled. */
function makeBuildWord(patterns, tier, avoid) {
  let ids = patterns.filter((p) => SPELLING[p]);
  if (!ids.length) ids = ['cvc'];
  const id = ids[randInt(0, ids.length - 1)];
  const entry = pickFresh(SPELLING[id], avoid && avoid.words);
  const letters = entry.w.split('');
  /* Two distractor letters make the rack a real choice. */
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const extra = [];
  while (extra.length < 2) {
    const ch = alphabet[randInt(0, alphabet.length - 1)];
    if (!entry.w.includes(ch) && !extra.includes(ch)) extra.push(ch);
  }
  return {
    word: entry.w,
    answerSpeak: entry.w,
    clue: entry.clue,
    sym: entry.sym || null,
    tiles: shuffle(letters.concat(extra)),
    hint: 'The word has ' + letters.length +
      ' letters and starts with ' + entry.w[0].toUpperCase() + '.'
  };
}
