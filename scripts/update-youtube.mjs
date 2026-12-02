// Pulls the latest channel stats + full video list from YouTube (no API key needed)
// and writes data/youtube.json. Run with:  node scripts/update-youtube.mjs
// A GitHub Action runs this automatically every day (see .github/workflows).

import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = JSON.parse(readFileSync(join(ROOT, 'data/site.json'), 'utf8'));
const HANDLE = site.channel.handle.replace(/^@/, '');
const OUT = join(ROOT, 'data/youtube.json');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

function walk(obj, key, out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (obj[key]) { out.push(obj[key]); return out; }
  for (const k in obj) walk(obj[k], key, out);
  return out;
}

function parseCount(text = '') {
  const m = text.replace(/,/g, '').match(/([\d.]+)\s*(thousand|million|billion|[KMB])?/i);
  if (!m) return 0;
  const mult = { K: 1e3, T: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').charAt(0).toUpperCase()] || 1;
  return Math.round(parseFloat(m[1]) * mult);
}

function parseLockup(l) {
  const id = l.contentId;
  const meta = l.metadata?.lockupMetadataViewModel || {};
  const title = meta.title?.content || '';
  const rawParts = walk(meta, 'metadataParts').flat();
  const viewPart = rawParts.find(p => /view/i.test(p.accessibilityLabel || p.text?.content || ''));
  const viewsLabel = viewPart ? (viewPart.accessibilityLabel || viewPart.text?.content) : '';
  const viewsText = viewPart?.text?.content || viewsLabel;
  const published = rawParts.map(p => p.accessibilityLabel || p.text?.content || '').find(p => /ago|streamed/i.test(p)) || '';
  const badge = walk(l.contentImage, 'thumbnailBadgeViewModel')[0];
  return {
    id, title,
    views: parseCount(viewsLabel),
    viewsText: viewsText.replace(/\s*views?/i, ''),
    published,
    duration: badge?.text || '',
    thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

async function main() {
  // Optional: pass a saved copy of the /videos page to parse it offline.
  const localFile = process.argv[2];
  let html;
  if (localFile) {
    html = readFileSync(localFile, 'utf8');
  } else {
    const res = await fetch(`https://www.youtube.com/@${HANDLE}/videos`, { headers: HEADERS });
    if (!res.ok) throw new Error(`YouTube responded ${res.status}`);
    html = await res.text();
  }
  const data = JSON.parse(html.match(/var ytInitialData = (\{.*?\});<\/script>/s)[1]);
  const apiKey = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)[1];
  const clientVersion = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)[1];

  // Channel header
  const header = data.header?.pageHeaderRenderer?.content?.pageHeaderViewModel || {};
  const metaParts = walk(header.metadata, 'metadataParts').flat().map(p => p.text?.content).filter(Boolean);
  const avatars = walk(header.image, 'sources')[0] || [];
  const banners = walk(header.banner, 'sources')[0] || [];
  const channel = {
    id: html.match(/"externalId":"([^"]+)"/)?.[1] || '',
    title: header.title?.dynamicTextViewModel?.text?.content || site.channel.name,
    handle: metaParts.find(p => p.startsWith('@')) || `@${HANDLE}`,
    subscribersText: (metaParts.find(p => /subscriber/i.test(p)) || '').replace(/\s*subscribers?/i, ''),
    videoCount: parseCount(metaParts.find(p => /video/i.test(p)) || ''),
    avatar: (avatars.at(-1)?.url || '').replace(/=s\d+-/, '=s400-'),
    banner: banners.at(-1)?.url || '',
  };
  channel.subscribers = parseCount(channel.subscribersText);

  // Videos (first page + continuations)
  const videos = walk(data, 'lockupViewModel').map(parseLockup);
  let token = walk(data, 'continuationCommand')[0]?.token;
  let guard = 0;
  // Older videos load in pages ("Show more"). If paging fails we still keep the first page.
  try {
    while (token && !localFile && guard++ < 30) {
      const r = await fetch(`https://www.youtube.com/youtubei/v1/browse?key=${apiKey}`, {
        method: 'POST',
        headers: { ...HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion, hl: 'en', gl: 'US' } }, continuation: token }),
      });
      const j = await r.json();
      videos.push(...walk(j, 'lockupViewModel').map(parseLockup));
      token = walk(j, 'continuationCommand')[0]?.token;
    }
  } catch (e) {
    console.warn('Could not load older videos:', e.message);
  }

  const seen = new Set();
  const unique = videos.filter(v => v.id && !seen.has(v.id) && seen.add(v.id));
  channel.totalViews = unique.reduce((s, v) => s + v.views, 0);

  if (!unique.length) throw new Error('No videos parsed — keeping the old file.');
  const out = { updated: new Date().toISOString(), channel, videos: unique };
  writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(`Saved ${unique.length} videos, ${channel.subscribersText} subscribers -> data/youtube.json`);
}

main().catch(err => {
  console.error('Update failed:', err.message);
  if (!existsSync(OUT)) process.exit(1);
});
