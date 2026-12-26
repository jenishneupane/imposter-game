const assert = require('node:assert');
const Game = require('../js/game.js');
const packs = require('../js/words.js');

const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

// Words: every pack is full, has a hint for each word and no repeats.
packs.forEach((p) => {
  assert(p.words.length >= 30, p.name + ' is short');
  p.words.forEach((w) => {
    assert(w.word && w.hint, p.name + ' has a gap near ' + w.word);
    assert(!w.word.toLowerCase().split(' ').includes(w.hint.toLowerCase()), w.word + ' gives itself away');
  });
  assert.equal(new Set(p.words.map((w) => w.word)).size, p.words.length, p.name + ' repeats a word');
});

// Dealing: right number of imposters, everyone gets a turn at it, no repeats.
const times = Object.fromEntries(ids.map((i) => [i, 0]));
let starterWasImposter = 0;
for (let n = 0; n < 7000; n++) {
  const { round } = Game.deal({ playerIds: ids, imposterCount: 1, packs });
  assert.equal(round.imposters.length, 1);
  times[round.imposters[0]]++;
  if (round.imposters[0] === round.starter) starterWasImposter++;
}
Object.values(times).forEach((t) => assert(t > 800 && t < 1200, 'uneven imposter choice: ' + t));
assert(starterWasImposter > 800 && starterWasImposter < 1200);

let used = [];
const seen = new Set();
for (let n = 0; n < packs[0].words.length; n++) {
  const d = Game.deal({ playerIds: ids, imposterCount: 9, packs: [packs[0]], used });
  assert.equal(d.round.imposters.length, 3, 'imposters are capped');
  assert(!seen.has(d.round.word), 'word repeated early');
  seen.add(d.round.word);
  used = d.used;
}
assert.equal(Game.deal({ playerIds: ids, imposterCount: 1, packs: [packs[0]], used }).used.length, 1, 'list starts over');

// Cards: the imposter never receives the word.
const round = { word: 'Pizza', hint: 'Round', category: 'Food', order: ids, imposters: ['b'], starter: 'a' };
assert.deepEqual(Game.cardFor(round, 'a', 'word'), { role: 'group', word: 'Pizza' });
assert.deepEqual(Game.cardFor(round, 'b', 'word'), { role: 'imposter', hint: 'Round' });
assert.deepEqual(Game.cardFor(round, 'b', 'category'), { role: 'imposter', hint: 'Food' });
assert.deepEqual(Game.cardFor(round, 'b', 'none'), { role: 'imposter', hint: null });

// Votes: ties let people off.
assert.deepEqual(Game.countVotes({ a: 'b', c: 'b', b: 'a' }, 1).accused, ['b']);
assert.deepEqual(Game.countVotes({ a: 'b', b: 'a' }, 1).accused, []);
assert.deepEqual(Game.countVotes({ a: 'b', c: 'b', b: 'a', d: 'c' }, 2).accused, ['b']);

// Scores.
assert.equal(Game.settle(round, ['b'], false).winner, 'group');
assert.equal(Game.settle(round, ['b'], false).points.a, 1);
assert.equal(Game.settle(round, ['b'], true).points.b, 2);
assert.equal(Game.settle(round, ['a'], false).winner, 'imposters');

// Custom words.
assert.deepEqual(Game.parseWords('Momo, Steam\n\nmomo\nTea'), [{ word: 'Momo', hint: 'Steam' }, { word: 'Tea', hint: '' }]);

console.log('All checks passed:', packs.length, 'packs,', packs.reduce((n, p) => n + p.words.length, 0), 'words');
