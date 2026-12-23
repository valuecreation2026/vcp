// /feed.xml — reports/reports.json(대시보드가 게시할 때 갱신)을 읽어 RSS를 매번 새로 만든다.
// 오류가 나면 저장소의 정적 feed.xml을 그대로 내보낸다.
const SITE = 'https://vcpipo.com';
const plain = (s) => String(s ?? '').replace(/<[^>]*>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const esc = (s) => plain(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc822 = (d) => new Date(d + 'T00:00:00Z').toUTCString().replace('00:00:00 GMT', '09:00:00 +0900');

export function buildFeed(items) {
  const list = [...items].sort((a, b) => b.published.localeCompare(a.published));
  const rows = list.map((r) => `    <item>
      <title>${esc(r.title)}</title>
      <link>${esc(encodeURI(`${SITE}/${r.pdf}`))}</link>
      <guid isPermaLink="false">${SITE}/insights#${esc(r.id)}</guid>
      <pubDate>${rfc822(r.published)}</pubDate>
      <category>${esc(r.series)}</category>
      <description>${esc(r.summary)}</description>
    </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>VCP Insights — 월간 시장·기술 동향</title>
    <link>${SITE}/insights</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>주식회사 브이씨피(VCP)가 발행하는 코스닥·에너지·딥테크·산업기술·자본시장 동향 리포트입니다.</description>
    <language>ko-KR</language>
    <copyright>© 2026 Value Creation Partners</copyright>
    <lastBuildDate>${rfc822(list[0].published)}</lastBuildDate>
${rows}
  </channel>
</rss>
`;
}

export async function onRequestGet({ request, env, next }) {
  try {
    const res = await env.ASSETS.fetch(new URL('/reports/reports.json', request.url));
    const { items } = await res.json();
    return new Response(buildFeed(items), {
      headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' },
    });
  } catch {
    return next();
  }
}
