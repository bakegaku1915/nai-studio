// NAI Studio 用の中継サーバー（Cloudflare Workers）
// トークンは保存せず、そのままNovelAIへ転送します。
// このURLからの利用だけを許可します。別のURLで公開するときは ORIGIN を書き換えてください。
const ORIGIN = 'https://bakegaku1915.github.io';

// 通すパス：画像生成まわり（/image/ai/...：生成、ポーション変換など）と、アカウント情報（/image/user/...・/api/user/...：Anlas・Opus残量の確認）
function target(path) {
  let m = path.match(/^\/image\/((?:ai|user)\/[a-z0-9-]+)$/);
  if (m) return 'https://image.novelai.net/' + m[1];
  m = path.match(/^\/api\/user\/([a-z0-9-]+)$/);
  if (m) return 'https://api.novelai.net/user/' + m[1];
  return null;
}

export default {
  async fetch(req) {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const origin = req.headers.get('Origin');
    if (origin && origin !== ORIGIN) return new Response('Origin not allowed', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = target(new URL(req.url).pathname);
    if (!url) return new Response('Not found', { status: 404, headers: cors });

    const headers = new Headers();
    const auth = req.headers.get('Authorization');
    if (auth) headers.set('Authorization', auth);
    const type = req.headers.get('Content-Type');
    if (type) headers.set('Content-Type', type);

    const up = await fetch(url, {
      method: req.method,
      headers,
      body: req.method === 'POST' ? req.body : undefined,
    });
    const out = new Headers(up.headers);
    for (const [k, v] of Object.entries(cors)) out.set(k, v);
    return new Response(up.body, { status: up.status, headers: out });
  },
};
