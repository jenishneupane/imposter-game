/*
 * Game rules. No screen code in here: every function takes plain data and
 * returns plain data, so the same rules can later run on a server for online
 * rooms. Run the checks with: node tests/game.test.js
 */
(function (root) {
  'use strict';

  const MIN_PLAYERS = 3;
  const MAX_PLAYERS = 20;

  /** Fair random whole number from 0 up to (not including) n. */
  function randomInt(n) {
    const c = root.crypto;
    if (!c || !c.getRandomValues) return Math.floor(Math.random() * n);
    const limit = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do c.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }

  const pick = (list, rand) => list[rand(list.length)];

  function sample(list, count, rand) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  }

  /** The group must always outnumber the imposters. */
  const maxImposters = (playerCount) => Math.max(1, Math.floor((playerCount - 1) / 2));

  const wordKey = (pack, entry) => pack.id + '/' + entry.word;

  /**
   * Deal a new round.
   * playerIds: ids in seating order. packs: the packs switched on.
   * used: word keys already played, so words don't repeat until all are used.
   */
  function deal({ playerIds, imposterCount, packs, used = [], rand = randomInt }) {
    if (playerIds.length < MIN_PLAYERS) throw new Error('Need at least ' + MIN_PLAYERS + ' players');
    const all = packs.flatMap((pack) => pack.words.map((entry) => ({ pack, entry, key: wordKey(pack, entry) })));
    if (!all.length) throw new Error('No words to play with');

    const seen = new Set(used);
    let fresh = all.filter((w) => !seen.has(w.key));
    let nextUsed = used;
    if (!fresh.length) {
      const inPlay = new Set(all.map((w) => w.key));
      nextUsed = used.filter((k) => !inPlay.has(k));
      fresh = all;
    }
    const chosen = pick(fresh, rand);
    const count = Math.min(Math.max(1, imposterCount), maxImposters(playerIds.length));

    return {
      round: {
        word: chosen.entry.word,
        hint: chosen.entry.hint || chosen.pack.name,
        category: chosen.pack.name,
        order: playerIds.slice(),
        imposters: sample(playerIds, count, rand),
        // Fully random on purpose. If the imposter never started, whoever
        // starts would be proven innocent.
        starter: pick(playerIds, rand),
      },
      used: [...nextUsed, chosen.key],
    };
  }

  /** What one player is allowed to see. hintMode: 'word' | 'category' | 'none'. */
  function cardFor(round, playerId, hintMode) {
    if (!round.imposters.includes(playerId)) return { role: 'group', word: round.word };
    const hint = hintMode === 'word' ? round.hint : hintMode === 'category' ? round.category : null;
    return { role: 'imposter', hint };
  }

  /**
   * Turn secret votes into the accused. votes: { voterId: suspectId }.
   * Up to `seats` people are accused. Anyone tied across the cut-off goes free.
   */
  function countVotes(votes, seats) {
    const counts = {};
    Object.values(votes).forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
    const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    const cutoff = ranked.length > seats ? counts[ranked[seats]] : 0;
    return { counts, accused: ranked.slice(0, seats).filter((id) => counts[id] > cutoff) };
  }

  const allCaught = (round, accused) => round.imposters.every((id) => accused.includes(id));

  /**
   * Who won and what they score. The group wins by accusing every imposter,
   * unless a caught imposter then guesses the word.
   */
  function settle(round, accused, guessedWord) {
    const groupWins = allCaught(round, accused) && !guessedWord;
    const points = {};
    round.order.forEach((id) => {
      const isImposter = round.imposters.includes(id);
      points[id] = groupWins ? (isImposter ? 0 : 1) : (isImposter ? 2 : 0);
    });
    return { winner: groupWins ? 'group' : 'imposters', points };
  }

  /** Read a custom list: one word per line, with an optional ", hint". */
  function parseWords(text) {
    const seen = new Set();
    return text.split('\n').map((line) => {
      const cut = line.search(/[,:;\t]/);
      const word = (cut < 0 ? line : line.slice(0, cut)).trim().slice(0, 40);
      const hint = (cut < 0 ? '' : line.slice(cut + 1)).trim().slice(0, 40);
      return { word, hint };
    }).filter(({ word }) => {
      const key = word.toLowerCase();
      if (!word || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  root.Game = { MIN_PLAYERS, MAX_PLAYERS, randomInt, maxImposters, deal, cardFor, countVotes, allCaught, settle, parseWords };
  if (typeof module !== 'undefined') module.exports = root.Game;
})(typeof globalThis !== 'undefined' ? globalThis : this);
