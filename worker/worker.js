// NAI Studio 用の中継サーバー（Cloudflare Workers）
// ブラウザから直接NovelAIにつながらないときだけ使います。
// トークンは保存せず、そのまま転送するだけです。
//
// 設定（任意）: 環境変数 ALLOWED_ORIGIN に、アプリを置いたURL（例 https://nai-studio.pages.dev）を入れると、
// そのサイト以外からの利用を断れます。空のままなら、どのサイトからでも使えます。

const TARGETS = {
  image: 'https://image.novelai.net',
  api: 'https://api.novelai.net',
};

// 通すパスだけを許可する（それ以外は断る）
const ALLOWED = {
  image: ['/ai/generate-image'],
  api: ['/user/subscription'],
};

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGIN || '').trim().replace(/\/+$/, '');
    const cors = {
      'Access-Control-Allow-Origin': allowed || '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };

    if (allowed && origin && origin !== allowed) {
      return new Response('Origin not allowed', { status: 403, headers: cors });
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const [, kind, ...rest] = url.pathname.split('/');
    const path = '/' + rest.join('/');
    if (!TARGETS[kind] || !ALLOWED[kind].includes(path)) {
      return new Response('Not found', { status: 404, headers: cors });
    }

    const headers = new Headers();
    const auth = request.headers.get('Authorization');
    if (auth) headers.set('Authorization', auth);
    const ct = request.headers.get('Content-Type');
    if (ct) headers.set('Content-Type', ct);
    headers.set('Accept', '*/*');

    const upstream = await fetch(TARGETS[kind] + path + url.search, {
      method: request.method,
      headers,
      body: request.method === 'POST' ? request.body : undefined,
    });

    const out = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(cors)) out.set(k, v);
    return new Response(upstream.body, { status: upstream.status, headers: out });
  },
};
