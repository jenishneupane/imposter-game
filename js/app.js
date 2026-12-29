/* Screens and taps. The rules live in game.js, the words in words.js. */
(function () {
  'use strict';

  const { WORD_PACKS, Game, face } = globalThis;
  const app = document.getElementById('app');
  const dialog = document.getElementById('dialog');
  const SAVE_KEY = 'imposter.v1';

  /* ---------- State ---------- */

  const fresh = () => ({
    screen: 'setup',
    nextId: 5,
    players: [1, 2, 3, 4].map((n) => ({ id: 'p' + n, name: '', look: n - 1, score: 0 })),
    settings: { imposters: 1, hint: 'word', packs: WORD_PACKS.map((p) => p.id), minutes: 3, voting: 'hands', lastGuess: true, team: false },
    custom: [],   // { id, name, text }
    used: [],     // words already played
    round: null,
  });

  let state = load();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved || !Array.isArray(saved.players)) return fresh();
      const base = fresh();
      const merged = { ...base, ...saved, settings: { ...base.settings, ...saved.settings } };
      if (merged.round && merged.round.clock) merged.round.clock.endsAt = null; // paused after a reload
      if (merged.screen !== 'setup' && !merged.round) merged.screen = 'setup';
      return merged;
    } catch { return fresh(); }
  }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* private mode: play on without saving */ }
  }

  /* ---------- Helpers ---------- */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const player = (id) => state.players.find((p) => p.id === id);
  const rawName = (p) => p.name.trim() || 'Player ' + (state.players.indexOf(p) + 1);
  const nameOf = (id) => esc(rawName(player(id)));
  const listNames = (ids) => {
    const names = ids.map(nameOf);
    return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  };
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  const allPacks = () => [
    ...WORD_PACKS,
    ...state.custom.map((c) => ({ id: c.id, name: c.name, custom: true, words: Game.parseWords(c.text) })),
  ];
  const activePacks = () => allPacks().filter((p) => state.settings.packs.includes(p.id));
  const imposterCount = () => Math.min(state.settings.imposters, Game.maxImposters(state.players.length));

  const ICONS = {
    cross: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>',
    minus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14"/></svg>',
    plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14M10 3v14"/></svg>',
  };
  const DISGUISE = '<svg viewBox="0 0 100 62" aria-hidden="true"><path fill-rule="evenodd" d="M30 2a17 17 0 0 1 16 11q4-2 8 0a17 17 0 1 1-1 7q-3-2-6 0A17 17 0 1 1 30 2zm0 7a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm40 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M50 40c-5-8-17-7-22 2-3 5-10 6-15 0 1 17 29 20 37 6 8 14 36 11 37-6-5 6-12 5-15 0-5-9-17-10-22-2z"/></svg>';

  const crowd = (ids, opts = {}) => `<div class="crowd${ids.length > 9 ? ' many' : ''}" aria-hidden="true">${
    ids.map((id, i) => `<div class="${opts.front === id ? 'step' : ''}">${face(player(id).look, { look: opts.front ? (ids.indexOf(opts.front) - i > 0 ? 3 : opts.front === id ? 0 : -3) : 0 })}</div>`).join('')}</div>`;

  /* ---------- Screens ---------- */

  const seg = (name, options, value) => `<div class="seg">${options.map(([v, label]) => `
    <label><input type="radio" name="${name}" id="${name}-${v}" value="${v}" data-set="${name}"${String(v) === String(value) ? ' checked' : ''}><span>${label}</span></label>`).join('')}</div>`;

  const toggle = (name, on, title, note) => `<div class="rule split"><div><h3 id="${name}-t">${title}</h3><p class="note">${note}</p></div>
    <div class="switch"><input type="checkbox" role="switch" id="${name}" data-set="${name}" aria-labelledby="${name}-t"${on ? ' checked' : ''}><span></span></div></div>`;

  const HINT_NOTES = {
    word: 'They see what kind of thing it is, like “Italian food” for Pizza.',
    category: 'They see only the pack, like “Food and drink”.',
    none: 'They see nothing at all. For good liars.',
  };

  const screens = {
    setup() {
      const s = state.settings;
      const n = state.players.length;
      const count = imposterCount();
      const words = activePacks().reduce((t, p) => t + p.words.length, 0);
      const hasScores = state.players.some((p) => p.score);
      return `
      <header class="hero">
        <div class="top">
          <button class="link" id="install" data-act="install"${installEvent ? '' : ' hidden'}>Install</button>
          <button class="link" id="help" data-act="help">How to play</button>
        </div>
        <h1 tabindex="-1">Imposter</h1>
        <p>Everyone gets the secret word. One of you only gets a hint, and has to fake it.</p>
        ${crowd(state.players.map((p) => p.id))}
      </header>
      <div class="setup">
        <section aria-labelledby="who">
          <h2 id="who">Who’s playing?</h2>
          <p class="tip">Tap a box to type a name.</p>
          <ul class="players">${state.players.map((p, i) => `
            <li><label class="pic" for="name-${p.id}">${face(p.look)}</label>
              <input id="name-${p.id}" data-name="${p.id}" value="${esc(p.name)}" placeholder="Type name ${i + 1}" aria-label="Name of player ${i + 1}" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="next">
              <button class="icon" id="remove-${p.id}" data-act="remove" data-id="${p.id}" aria-label="Remove ${nameOf(p.id)}"${n <= Game.MIN_PLAYERS ? ' disabled' : ''}>${ICONS.cross}</button></li>`).join('')}
          </ul>
          <div class="under">
            <button class="link" id="add" data-act="add"${n >= Game.MAX_PLAYERS ? ' disabled' : ''}>Add a player</button>
            <span>${plural(n, 'player')}, in seating order</span>
          </div>
          ${hasScores ? '<button class="link" id="reset" data-act="reset-scores">Clear the scores</button>' : ''}
        </section>
        <section aria-labelledby="rules">
          <h2 id="rules">This round</h2>
          <div class="rule split"><div><h3>Imposters</h3><p class="note">${n < 5 ? 'Five or more players can have two.' : 'Up to ' + Game.maxImposters(n) + ' with ' + n + ' players.'}</p></div>
            <div class="stepper">
              <button class="icon" id="fewer" data-act="fewer" aria-label="Fewer imposters"${count <= 1 ? ' disabled' : ''}>${ICONS.minus}</button>
              <output aria-live="polite">${count}</output>
              <button class="icon" id="more" data-act="more" aria-label="More imposters"${count >= Game.maxImposters(n) ? ' disabled' : ''}>${ICONS.plus}</button>
            </div></div>
          ${count > 1 ? toggle('team', s.team, 'Imposters know each other', 'Their card shows who else is faking.') : ''}
          <fieldset class="rule"><legend>What the imposter sees</legend><p class="note">${HINT_NOTES[s.hint]}</p>${seg('hint', [['word', 'A hint'], ['category', 'The pack'], ['none', 'Nothing']], s.hint)}</fieldset>
          <fieldset class="rule"><legend>Talking time</legend>${seg('minutes', [[0, 'No limit'], [2, '2 min'], [3, '3 min'], [5, '5 min']], s.minutes)}</fieldset>
          <fieldset class="rule"><legend>Voting</legend><p class="note">${s.voting === 'hands' ? 'Point on the count of three, then tap the result.' : 'Pass the phone round again. Nobody sees who voted for whom.'}</p>${seg('voting', [['hands', 'Point at someone'], ['secret', 'Secret votes']], s.voting)}</fieldset>
          ${toggle('lastGuess', s.lastGuess, 'Last guess', 'A caught imposter can still win by naming the word.')}
        </section>
        <section class="packs-area" aria-labelledby="packs">
          <h2 id="packs">Word packs</h2>
          <div class="packs">${allPacks().map((p) => `
            <label><input type="checkbox" id="pack-${p.id}" data-pack="${p.id}"${s.packs.includes(p.id) ? ' checked' : ''}><span>${esc(p.name)}</span></label>`).join('')}</div>
          <div class="under"><button class="link" id="packs-all" data-act="packs-all">${s.packs.length ? 'Clear all' : 'Choose all'}</button><span>${plural(words, 'word')} in play</span></div>
          <div class="own">
            <h3>Your own packs</h3>
            <ul>${state.custom.map((c) => `<li><span>${esc(c.name)}, ${plural(Game.parseWords(c.text).length, 'word')}</span><button class="link" id="edit-${c.id}" data-act="edit-pack" data-id="${c.id}" aria-label="Edit ${esc(c.name)}">Edit</button></li>`).join('')}</ul>
            <button class="link" id="new-pack" data-act="edit-pack">Write a word pack</button>
          </div>
        </section>
      </div>
      <div class="start"><div><p role="alert">${words ? '' : 'Choose at least one word pack.'}</p>
        <button class="btn wide" id="start" data-act="start"${words ? '' : ' disabled'}>Deal the words</button></div></div>`;
    },

    pass() {
      const r = state.round;
      const id = r.recheck || r.order[r.turn];
      const last = r.turn === r.order.length - 1;
      const next = r.recheck ? 'Hide it and go back' : last ? 'Everyone’s ready' : 'Got it. Pass to ' + nameOf(r.order[r.turn + 1]);
      return `<section class="stage pass">
        ${bar(r.recheck ? 'Second look' : `${r.turn + 1} of ${r.order.length}`)}
        <div class="body">
          <h1 tabindex="-1">Pass the phone to ${nameOf(id)}</h1>
          <button class="card" id="card" aria-label="Hold to see your card">
            <span class="secret" aria-live="assertive"></span>
            <span class="cover">${DISGUISE}</span>
            <span class="grip">Hold to look</span>
          </button>
          <div class="actions"><button class="btn ink" id="passed" data-act="passed"${r.looked ? '' : ' disabled'}>${next}</button></div>
        </div></section>`;
    },

    talk() {
      const r = state.round;
      const c = r.clock;
      const k = r.imposters.length;
      return `<section class="stage talk">
        ${bar(k > 1 ? k + ' imposters among you' : 'One imposter among you')}
        <div class="body">
          <h1 tabindex="-1">${nameOf(r.starter)} goes first</h1>
          <p>Take turns saying one word about the secret word. Go round twice, then argue.</p>
          ${c ? `<div class="clock" id="clock" role="timer">${clockText()}</div>
          <div class="row"><button class="link" id="clock-toggle" data-act="clock">${c.endsAt ? 'Pause' : c.left < c.total ? 'Carry on' : 'Start the clock'}</button><button class="link" id="clock-add" data-act="clock-add">Add 30 seconds</button></div>` : ''}
          <div class="actions"><button class="btn sun" id="to-vote" data-act="to-vote">Vote now</button></div>
          <button class="link" id="forgot" data-act="forgot">Someone forgot their word</button>
        </div>
        ${crowd(r.order, { front: r.starter })}</section>`;
    },

    vote() {
      const r = state.round;
      const seats = r.imposters.length;
      const secret = state.settings.voting === 'secret';
      const voter = secret ? r.order[r.turn] : null;
      const chosen = r.accused;
      const need = secret ? 1 : seats;
      const label = chosen.length < need
        ? (need > 1 ? `Choose ${need - chosen.length} more` : 'Choose someone')
        : secret ? (r.turn === r.order.length - 1 ? 'Vote and count them up' : 'Vote, then pass to ' + nameOf(r.order[r.turn + 1])) : 'Accuse ' + listNames(chosen);
      return `<section class="stage vote">
        ${bar(secret ? `Vote ${r.turn + 1} of ${r.order.length}` : 'The vote')}
        <div class="body">
          <h1 tabindex="-1">${secret ? `${nameOf(voter)}, who’s faking it?` : seats > 1 ? `Which ${seats} got the most fingers?` : 'Who got the most fingers?'}</h1>
          <p>${secret ? 'Keep the screen to yourself.' : 'Count to three, then everyone points at once.'}</p>
          <div class="suspects">${r.order.filter((id) => id !== voter).map((id) => `
            <button id="s-${id}" data-act="suspect" data-id="${id}" aria-pressed="${chosen.includes(id)}">${face(player(id).look)}<span class="name">${nameOf(id)}</span></button>`).join('')}</div>
          <div class="actions"><button class="btn sun" id="cast" data-act="cast"${chosen.length < need ? ' disabled' : ''}>${label}</button>
          ${secret ? '' : '<button class="link" id="tie" data-act="tie">It’s a tie, nobody is accused</button>'}</div>
        </div></section>`;
    },

    accused() {
      const r = state.round;
      const none = !r.accused.length;
      return `<section class="stage vote">
        ${bar('The verdict')}
        <div class="body">
          <h1 tabindex="-1">${none ? 'A tie. Nobody is accused' : 'You accused ' + listNames(r.accused)}</h1>
          ${none ? '' : lineup(r.accused, false)}
          <p>${none ? 'Somebody here is very relieved.' : r.accused.length < r.imposters.length ? 'A tie let the others off.' : 'Any last words?'}</p>
          <div class="actions"><button class="btn sun" id="unmask" data-act="unmask">${r.imposters.length > 1 ? 'Unmask the imposters' : 'Unmask the imposter'}</button></div>
        </div></section>`;
    },

    guess() {
      const r = state.round;
      const many = r.imposters.length > 1;
      return `<section class="stage won">
        ${bar('Last guess')}
        <div class="body">
          <h1 tabindex="-1">Caught! It was ${listNames(r.imposters)}</h1>
          ${lineup(r.imposters, true)}
          ${r.showWord
            ? `<div class="answer">The word was<b>${esc(r.word)}</b></div>
               <p>Did ${many ? 'they' : nameOf(r.imposters[0])} get it?</p>
               <div class="actions"><button class="btn sun" id="g-no" data-act="guessed" data-yes="">No, the group wins</button><button class="btn quiet" id="g-yes" data-act="guessed" data-yes="1">Yes, the ${many ? 'imposters steal' : 'imposter steals'} it</button></div>`
            : `<p>One chance to steal the win. Say the secret word out loud${many ? ', one guess between you' : ''}.</p>
               <div class="actions"><button class="btn sun" id="show-word" data-act="show-word">Show the word</button></div>`}
        </div></section>`;
    },

    final() {
      const r = state.round;
      const many = r.imposters.length > 1;
      const group = r.result.winner === 'group';
      const caught = Game.allCaught(r, r.accused);
      const title = group ? 'The group wins' : caught ? (many ? 'The imposters steal it' : 'The imposter steals it') : (many ? 'The imposters got away' : 'The imposter got away');
      const table = r.order.map(player).sort((a, b) => b.score - a.score);
      return `<section class="stage ${group ? 'won' : 'lost'}">
        ${bar('')}
        <div class="body">
          <h1 tabindex="-1">${title}</h1>
          ${lineup(r.imposters, true)}
          <div class="answer">The word was<b>${esc(r.word)}</b>${state.settings.hint === 'none' ? '' : `The hint was “${esc(state.settings.hint === 'word' ? r.hint : r.category)}”`}</div>
          <ul class="scores" aria-label="Scores">${table.map((p) => `<li><div class="pic">${face(p.look, { disguised: r.imposters.includes(p.id) })}</div><span class="who">${nameOf(p.id)}${r.counts ? `, ${plural(r.counts[p.id] || 0, 'vote')}` : ''}</span><span class="plus">${r.result.points[p.id] ? '+' + r.result.points[p.id] : ''}</span><span class="total">${p.score}</span></li>`).join('')}</ul>
          <div class="actions"><button class="btn sun" id="again" data-act="start">Play another round</button><button class="btn quiet" id="setup" data-act="setup">Change players or packs</button></div>
        </div></section>`;
    },
  };

  const bar = (text) => `<div class="bar"><span>${text}</span><button class="link" id="menu" data-act="menu">Menu</button></div>`;
  const lineup = (ids, disguised) => `<ul class="lineup${ids.length < 3 ? ' few' : ''}">${ids.map((id) => `<li>${face(player(id).look, { disguised })}${nameOf(id)}</li>`).join('')}</ul>`;

  /* ---------- Drawing ---------- */

  const THEME = { setup: '#ffc72e', pass: '#ffc72e', talk: '#0c7a75', vote: '#3346c4', accused: '#3346c4', guess: '#0c7a75' };
  let lastScreen = null;

  function draw() {
    const moved = lastScreen !== state.screen + (state.round ? state.round.turn : '');
    const focusId = document.activeElement && document.activeElement.id;
    const y = window.scrollY;
    app.innerHTML = screens[state.screen]();
    if (moved && lastScreen !== null) {
      window.scrollTo(0, 0);
      app.querySelector('h1').focus({ preventScroll: true });
    } else {
      window.scrollTo(0, y);
      const el = focusId && document.getElementById(focusId);
      if (el) el.focus({ preventScroll: true });
    }
    lastScreen = state.screen + (state.round ? state.round.turn : '');
    const theme = THEME[state.screen] || (state.round.result.winner === 'group' ? '#0c7a75' : '#cf2347');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme);
    keepAwake(state.screen !== 'setup');
  }

  function go(screen) { if (screen) state.screen = screen; save(); draw(); }

  /* ---------- Taps ---------- */

  const actions = {
    add() {
      const id = 'p' + state.nextId;
      const taken = new Set(state.players.map((p) => p.look));
      let look = 0;
      while (taken.has(look)) look++;
      state.players.push({ id, name: '', look, score: 0 });
      state.nextId++;
      go();
      document.getElementById('name-' + id).focus();
    },
    remove(el) {
      if (state.players.length <= Game.MIN_PLAYERS) return;
      state.players = state.players.filter((p) => p.id !== el.dataset.id);
      go();
    },
    fewer() { state.settings.imposters = imposterCount() - 1; go(); },
    more() { state.settings.imposters = imposterCount() + 1; go(); },
    'packs-all'() { state.settings.packs = state.settings.packs.length ? [] : allPacks().map((p) => p.id); go(); },
    'reset-scores'() { state.players.forEach((p) => { p.score = 0; }); go(); },

    start() {
      const { round, used } = Game.deal({
        playerIds: state.players.map((p) => p.id),
        imposterCount: imposterCount(),
        packs: activePacks(),
        used: state.used,
      });
      const seconds = state.settings.minutes * 60;
      state.used = used;
      state.round = { ...round, turn: 0, looked: false, recheck: null, votes: {}, accused: [], counts: null, showWord: false, result: null, clock: seconds ? { total: seconds, left: seconds, endsAt: null } : null };
      lastScreen = '';
      dialog.close();
      go('pass');
    },
    passed() {
      const r = state.round;
      if (!r.looked) return;
      closeCard();
      r.looked = false;
      if (r.recheck) { r.recheck = null; return go('talk'); }
      if (r.turn < r.order.length - 1) { r.turn++; return go(); }
      go('talk');
    },

    clock() {
      const c = state.round.clock;
      if (c.endsAt) { c.left = secondsLeft(); c.endsAt = null; }
      else { if (c.left <= 0) c.left = c.total; c.endsAt = Date.now() + c.left * 1000; prepareSound(); }
      go();
    },
    'clock-add'() {
      const c = state.round.clock;
      if (c.endsAt) c.endsAt += 30000; else c.left += 30;
      go();
    },
    'to-vote'() {
      const r = state.round;
      if (r.clock && r.clock.endsAt) { r.clock.left = secondsLeft(); r.clock.endsAt = null; }
      r.turn = 0; r.accused = []; r.votes = {};
      go('vote');
    },
    suspect(el) {
      const r = state.round;
      const limit = state.settings.voting === 'secret' ? 1 : r.imposters.length;
      const id = el.dataset.id;
      if (r.accused.includes(id)) r.accused = r.accused.filter((x) => x !== id);
      else r.accused = [...r.accused, id].slice(-limit);
      go();
    },
    cast() {
      const r = state.round;
      if (state.settings.voting === 'secret') {
        r.votes[r.order[r.turn]] = r.accused[0];
        r.accused = [];
        if (r.turn < r.order.length - 1) { r.turn++; return go(); }
        Object.assign(r, Game.countVotes(r.votes, r.imposters.length));
      }
      go('accused');
    },
    tie() { state.round.accused = []; go('accused'); },
    unmask() {
      const r = state.round;
      if (state.settings.lastGuess && Game.allCaught(r, r.accused)) return go('guess');
      finish(false);
    },
    'show-word'() { state.round.showWord = true; go(); },
    guessed(el) { finish(!!el.dataset.yes); },
    setup() { dialog.close(); state.round = null; go('setup'); },

    help() {
      openDialog(`<h2 id="dialog-title">How to play</h2>
        <ol>
          <li>Pass the phone round. Each player holds the card to see it, then lets go.</li>
          <li>Everyone sees the same secret word, except the imposter, who gets a hint.</li>
          <li>Take turns saying one word about it. Too vague and you look guilty. Too clear and you give the word away.</li>
          <li>Vote for whoever you think is faking.</li>
          <li>If you catch the imposter, they get one guess at the word to steal the win.</li>
        </ol>
        <p>Group wins: 1 point each. Imposter wins: 2 points.</p>
        ${offline && /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone ? '<p>To keep it on your iPhone, tap Share in Safari, then Add to Home Screen.</p>' : ''}
        <div class="stack"><button class="btn" data-act="close">Got it</button></div>`);
    },
    menu() {
      const done = state.screen === 'final';
      openDialog(`<h2 id="dialog-title">Menu</h2>${done ? '' : '<p>Someone saw the wrong card? Deal again. Scores stay as they are.</p>'}
        <div class="stack"><button class="btn" data-act="close">${done ? 'Back' : 'Keep playing'}</button>
        <button class="btn quiet" data-act="start">Deal a new word</button>
        <button class="btn quiet" data-act="setup">${done ? 'Change players or packs' : 'End this round'}</button></div>`);
    },
    forgot() {
      openDialog(`<h2 id="dialog-title">Who forgot?</h2><p>They get a private second look.</p>
        <div class="pick">${state.round.order.map((id) => `<button class="btn quiet" data-act="recheck" data-id="${id}">${nameOf(id)}</button>`).join('')}</div>
        <div class="stack"><button class="btn" data-act="close">Never mind</button></div>`);
    },
    recheck(el) {
      const r = state.round;
      if (r.clock && r.clock.endsAt) { r.clock.left = secondsLeft(); r.clock.endsAt = null; }
      r.recheck = el.dataset.id;
      r.looked = false;
      dialog.close();
      go('pass');
    },

    'edit-pack'(el) {
      const c = state.custom.find((x) => x.id === el.dataset.id);
      openDialog(`<h2 id="dialog-title">${c ? 'Edit your pack' : 'Write a word pack'}</h2>
        <label for="pack-name">Pack name</label><input class="field" id="pack-name" maxlength="28" autocomplete="off" value="${c ? esc(c.name) : ''}" placeholder="Inside jokes">
        <label for="pack-text">Words</label><p class="note">One per line. Add a comma and a hint for the imposter. No hint? They see the pack name.</p>
        <textarea class="field" id="pack-text" placeholder="Our maths teacher, chalk&#10;The road trip, flat tyre">${c ? esc(c.text) : ''}</textarea>
        <p class="error" id="pack-error" role="alert"></p>
        <div class="stack"><button class="btn" data-act="save-pack" data-id="${c ? c.id : ''}">Save pack</button>
        ${c ? `<button class="btn quiet" data-act="delete-pack" data-id="${c.id}">Delete pack</button>` : ''}
        <button class="btn quiet" data-act="close">Cancel</button></div>`);
    },
    'save-pack'(el) {
      const name = document.getElementById('pack-name').value.trim() || 'Our words';
      const text = document.getElementById('pack-text').value;
      if (!Game.parseWords(text).length) {
        document.getElementById('pack-error').textContent = 'Write at least one word.';
        return;
      }
      const existing = state.custom.find((c) => c.id === el.dataset.id);
      if (existing) Object.assign(existing, { name, text });
      else {
        const id = 'own' + state.nextId++;
        state.custom.push({ id, name, text });
        state.settings.packs.push(id);
      }
      dialog.close();
      go();
    },
    'delete-pack'(el) {
      state.custom = state.custom.filter((c) => c.id !== el.dataset.id);
      state.settings.packs = state.settings.packs.filter((id) => id !== el.dataset.id);
      dialog.close();
      go();
    },
    close() { dialog.close(); },
    install() {
      if (!installEvent) return;
      installEvent.prompt();
      installEvent = null;
      draw();
    },
  };

  function finish(guessed) {
    const r = state.round;
    if (r.result) return;
    r.result = Game.settle(r, r.accused, guessed);
    r.order.forEach((id) => { player(id).score += r.result.points[id]; });
    go('final');
  }

  function openDialog(html) { dialog.innerHTML = html; if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0; }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && !el.disabled) actions[el.dataset.act](el);
    else if (e.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right) dialog.close();
    }
  });

  app.addEventListener('input', (e) => {
    if (!e.target.dataset.name) return;
    player(e.target.dataset.name).name = e.target.value;
    save();
  });
  app.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.pack) {
      const s = state.settings;
      s.packs = t.checked ? [...s.packs, t.dataset.pack] : s.packs.filter((id) => id !== t.dataset.pack);
      go();
    } else if (t.dataset.set) {
      state.settings[t.dataset.set] = t.type === 'checkbox' ? t.checked : t.dataset.set === 'minutes' ? Number(t.value) : t.value;
      go();
    }
  });
  // Enter in a name jumps to the next one, or adds a player.
  app.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.dataset.name) return;
    const fields = [...app.querySelectorAll('[data-name]')];
    const next = fields[fields.indexOf(e.target) + 1];
    if (next) next.focus();
    else if (fields.length < Game.MAX_PLAYERS) actions.add();
  });

  /* ---------- Holding the card ---------- */

  // The word is put on the page only while the card is held.
  function openCard() {
    const card = document.getElementById('card');
    if (!card || card.classList.contains('open')) return;
    const r = state.round;
    const id = r.recheck || r.order[r.turn];
    const c = Game.cardFor(r, id, state.settings.hint);
    let lines, hint = '';
    if (c.role === 'group') lines = ['The secret word is', c.word, 'Prove you know it without giving it away.'];
    else {
      const others = state.settings.team ? r.imposters.filter((x) => x !== id) : [];
      const mates = others.length ? ` You’re with ${others.map((x) => rawName(player(x))).join(' and ')}.` : '';
      lines = ['You are the', 'Imposter', (c.hint ? 'You don’t know the word. Blend in.' : 'No hint. Listen hard and blend in.') + mates];
      if (c.hint) hint = c.hint;
    }
    const box = card.querySelector('.secret');
    box.innerHTML = '<span></span><b></b><span></span>';
    lines.forEach((text, i) => { box.children[i].textContent = text; });
    box.classList.toggle('imposter', c.role === 'imposter');
    if (hint) {
      const strip = document.createElement('span');
      strip.className = 'hint';
      strip.append('Your hint', Object.assign(document.createElement('strong'), { textContent: hint }));
      box.children[1].after(strip);
    }
    const longest = Math.max(...lines[1].split(/\s+/).map((w) => w.length));
    box.children[1].className = longest > 10 || lines[1].length > 18 ? 'long' : '';
    card.classList.add('open');
    card.querySelector('.grip').textContent = 'Let go to hide';
    if (!r.looked) {
      r.looked = true;
      save();
      document.getElementById('passed').disabled = false;
    }
  }
  function closeCard() {
    const card = document.getElementById('card');
    if (!card || !card.classList.contains('open')) return;
    card.classList.remove('open');
    card.querySelector('.grip').textContent = 'Hold to look';
    setTimeout(() => { if (!card.classList.contains('open')) card.querySelector('.secret').textContent = ''; }, 180);
  }
  app.addEventListener('pointerdown', (e) => { if (e.target.closest('#card') && e.button === 0) { e.preventDefault(); openCard(); } });
  ['pointerup', 'pointercancel', 'blur'].forEach((type) => window.addEventListener(type, closeCard));
  document.addEventListener('visibilitychange', () => { closeCard(); if (!document.hidden) keepAwake(state.screen !== 'setup'); });
  app.addEventListener('contextmenu', (e) => { if (e.target.closest('#card')) e.preventDefault(); });
  app.addEventListener('keydown', (e) => { if (e.target.id === 'card' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); openCard(); } });
  app.addEventListener('keyup', (e) => { if (e.target.id === 'card') closeCard(); });

  /* ---------- Counter shortcut ---------- */

  // Two quick taps on the text at the top left show the imposter's name there for a moment.
  let lastTap = 0;
  app.addEventListener('click', (e) => {
    const label = e.target.closest('.bar span');
    if (!label || !['pass', 'talk', 'vote'].includes(state.screen) || label.dataset.busy) return;
    const now = Date.now();
    if (now - lastTap > 500) { lastTap = now; return; }
    lastTap = 0;
    const before = label.textContent;
    label.dataset.busy = '1';
    label.textContent = state.round.imposters.map((id) => rawName(player(id))).join(', ');
    setTimeout(() => { label.textContent = before; delete label.dataset.busy; }, 1500);
  });

  /* ---------- Clock ---------- */

  const secondsLeft = () => Math.max(0, Math.ceil((state.round.clock.endsAt - Date.now()) / 1000));
  function clockText() {
    const c = state.round.clock;
    const s = c.endsAt ? secondsLeft() : c.left;
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  setInterval(() => {
    const c = state.screen === 'talk' && state.round.clock;
    const el = c && c.endsAt && document.getElementById('clock');
    if (!el) return;
    el.textContent = clockText();
    el.classList.toggle('low', secondsLeft() <= 10);
    if (secondsLeft() === 0) { c.left = 0; c.endsAt = null; ring(); actions['to-vote'](); }
  }, 250);

  let audio = null;
  function prepareSound() { try { audio = audio || new AudioContext(); audio.resume(); } catch { audio = null; } }
  function ring() {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    if (!audio) return;
    [0, 0.22, 0.44].forEach((at) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + 0.2);
    });
  }

  let lock = null;
  async function keepAwake(on) {
    try {
      if (on && !lock && navigator.wakeLock && !document.hidden) {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
      } else if (!on && lock) await lock.release();
    } catch { lock = null; }
  }

  /* ---------- The travelling disguise on the title screen ---------- */

  let wearer = -1;
  setInterval(() => {
    const faces = document.querySelectorAll('.hero .crowd .face');
    if (!faces.length || document.hidden) return;
    faces.forEach((f) => f.classList.remove('disguised'));
    wearer = (wearer + 1 + Game.randomInt(faces.length - 1)) % faces.length;
    faces[wearer].classList.add('disguised');
  }, 2600);

  /* ---------- Install and offline ---------- */

  let installEvent = null;
  let offline = false;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
    const b = document.getElementById('install');
    if (b) b.hidden = false;
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').then(() => { offline = true; }).catch(() => { /* still playable online */ });
  }

  draw();
})();
