import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adventureDemo, giftImage, prepareAdventure } from './play.js';

test('prepares exactly three memories and quiz questions without modifying user data', () => {
  const input = { from: ' Test ', to: 'Paula', avatars: [{ color: 2 }], memories: [{ title: 'Paseo' }], quiz: [{ q: 'Q', answer: 'A', wrong1: 'B', wrong2: 'C' }] };
  const before = structuredClone(input);
  const gift = prepareAdventure(input);
  assert.equal(gift.from, 'Test');
  assert.equal(gift.memories.length, 3);
  assert.equal(gift.memories[0].title, 'Paseo');
  assert.equal(gift.quiz[0].answer, 'A');
  assert.equal(gift.quiz.length, 3);
  assert.deepEqual(input, before);
});

test('invalid and duplicated answers do not introduce impossible quizzes', () => {
  assert.deepEqual(prepareAdventure(null).quiz, adventureDemo.quiz);
  assert.deepEqual(prepareAdventure({ quiz: [{ q: 'Q', answer: 'A', wrong1: 'A', wrong2: 'B' }, { q: 'Q2', answer: 'Única', wrong1: 'única', wrong2: 'Otra' }] }).quiz, adventureDemo.quiz);
});

test('photos are local raster only; HTML, SVG and remote URLs are rejected', () => {
  assert.equal(giftImage('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
  for (const v of ['https://example.com/a.jpg', 'data:image/svg+xml;base64,AAAA', 'data:image/png;base64,<script>', 'blob:https://foo.bar/abc', null]) {
    assert.equal(giftImage(v), '');
  }
});
