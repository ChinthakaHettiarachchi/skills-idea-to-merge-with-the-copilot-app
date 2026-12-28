import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, normalizeUrl, parseStoredBookmarks } from './bookmarks.mjs';

test('normalizes URLs with and without https to the same saved value', () => {
  assert.equal(
    normalizeUrl('www.example.com/articles'),
    normalizeUrl('https://www.example.com/articles'),
  );
  assert.equal(normalizeUrl(' www.example.com/articles '), 'https://www.example.com/articles');
});

test('recovers gracefully from empty, corrupted, legacy, and non-array storage', () => {
  for (const stored of [
    null,
    '',
    'not json',
    '{"url":"https://example.com"}',
    JSON.stringify([{ url: 'https://example.com', legacyId: 'old-format' }]),
    '42',
    '"legacy"',
  ]) {
    assert.deepEqual(parseStoredBookmarks(stored), []);
  }

  assert.deepEqual(parseStoredBookmarks(JSON.stringify([
    { url: 'https://example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-ab12' },
    { url: 'https://example.net', slug: 'invalid' },
    null,
  ])), [{ url: 'https://example.com/', slug: 'mona-7fk2' }]);
});

test('formats bookmarks with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});
