// NAI Studio 用の中継サーバー（Cloudflare Workers）
// トークンは保存せず、そのままNovelAIへ転送します。
// 複数端末の共有を使うときだけ、暗号化された設定を KV（変数名 SYNC）に預かります。中身は読めません。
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
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const origin = req.headers.get('Origin');
    if (origin && origin !== ORIGIN) return new Response('Origin not allowed', { status: 403 });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const path = new URL(req.url).pathname;
    const sync = path.match(/^\/sync\/([0-9a-f]{64})$/);
    if (sync) {
      const h = { ...cors, 'Cache-Control': 'no-store' };
      if (!env || !env.SYNC) return new Response('KV not bound', { status: 501, headers: h });
      if (req.method === 'GET') return new Response((await env.SYNC.get(sync[1])) || '', { headers: h });
      if (req.method === 'PUT') {
        const body = await req.text();
        if (body.length > 5000000) return new Response('Too large', { status: 413, headers: h });
        await env.SYNC.put(sync[1], body);
        return new Response('ok', { headers: h });
      }
      return new Response('Method not allowed', { status: 405, headers: h });
    }

    const url = target(path);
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
