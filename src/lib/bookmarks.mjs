const slugCharacters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeUrl(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Enter a valid web address.');
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new TypeError('Enter a web address to save.');
  }

  const explicitScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const hostAndPort = /^[^/:?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  if (
    explicitScheme &&
    !hostAndPort &&
    !/^https?:\/\//i.test(trimmed)
  ) {
    throw new TypeError('Use an http or https web address.');
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new TypeError('Enter a valid web address.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TypeError('Use an http or https web address.');
  }

  return url.href;
}

export function parseStoredBookmarks(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return [];
  }

  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }

  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((entry) => {
    if (
      entry === null ||
      typeof entry !== 'object' ||
      Array.isArray(entry) ||
      typeof entry.url !== 'string' ||
      typeof entry.slug !== 'string' ||
      !slugPattern.test(entry.slug)
    ) {
      return [];
    }

    try {
      return [{ url: normalizeUrl(entry.url), slug: entry.slug }];
    } catch {
      return [];
    }
  });
}

export function generateSlug(existingSlugs = new Set()) {
  let slug;
  do {
    let suffix = '';
    for (let index = 0; index < 4; index += 1) {
      suffix += slugCharacters[Math.floor(Math.random() * slugCharacters.length)];
    }
    slug = `mona-${suffix}`;
  } while (existingSlugs.has(slug));

  return slug;
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}
