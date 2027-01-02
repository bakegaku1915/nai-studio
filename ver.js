/* バージョンの切り替え。最新の版（ここ）と、古い版（old/番号/）の両方から読み込む。
   本体より先に動かす：どの版を開くかを決め、古い版で消える設定の控えを取り、使わない機能を隠す。
   版を足すときは VERS の先頭に1行足す。f は「入れない」を選べる機能（FEATS の名前） */
(() => {
const VERS = [
 [104, '1/3', '♥と保存した画像の傾向から、おすすめを100枚表示。流さない画像をまとめて選べる', ['hrec']],
 [103, '1/3', 'スライドショーの破綻・♥・保存を右下に。♥・破綻・保存済みの画像を除いて流せる', ['shskip']],
 [102, '1/3', 'スライドショー中に下から上へなぞると、画像の情報が出る', ['shdet']],
 [101, '1/3', 'マクロの実行中に、プロンプトを足せる', ['madd']],
 [100, '1/3', '全画面で見ながら調整に、破綻・♥・保存をいつも右下に表示', ['lvsv']],
 [99, '1/3', 'ステップ数が29以上のとき、生成の前に確認', ['st29']],
 [98, '1/3', 'Opus残量と全回復までの時間を、Anlasの隣にいつも表示', ['opfull']],
 [97, '1/3', 'ポーションの情報抽出度と参照強度も、マクロごとに決められる', ['mvv']],
 [96, '1/3', 'マクロごとに、使うポーションを選べる。全画面の調整欄を薄く、小さくした', ['mvib']],
 [95, '1/3', 'ガチャの中身があるのに「取り込んでください」と出ることがあるのを直した'],
 [94, '1/3', 'マクロの画像を次々に全画面で見ながら、ステップやポーションなどを変えられる', ['lv']],
 [93, '1/3', 'マクロごとにモデルとサイズを選べる。ガチャの編集画面を開いたままでも、変えたチェックを次の画像から使う', ['mset', 'glive']],
 [92, '1/3', 'バージョンを戻す・入れない機能を選ぶ'],
 [91, '1/3', '履歴の「保存した履歴」。スライドショーの中断位置も端末で共有', ['svd']],
 [90, '1/3', '履歴を日付・マクロごとに表示。保存済みの画像を保存するときの確認', ['grp', 'ask']],
 [89, '1/3', 'スライドショーの順番が飛ぶのを直した。♥・破綻・中断ボタン。♥と破綻で検索', ['bad', 'stop']],
 [88, '1/3', 'マクロごとに、1枚ごとの設定の変更と専用のネガティブ'],
 [87, '1/3', 'ガチャのチェックを一覧や実行中に変えられる'],
 [86, '1/3', 'マクロ実行中に変えた設定を、次の画像から使う'],
 [85, '1/3', 'マクロのシードを同じにするか変えるか選べる'],
 [84, '1/3', '設定の比較に、ポーションやキャラクター参照の数値を追加'],
 [83, '1/2', '共有：生成タブを項目ごとにそろえる'],
 [82, '1/2', '共有：スライダーを触ったあとに送られないのを直した'],
 [81, '1/2', 'アプリを閉じずに更新できる'],
 [80, '1/2', 'ガチャと保管庫の違いが分かる'],
 [79, '1/2', '共有するものをチェックで選べる。画像の枚数の上限をなくした'],
 [78, '1/2', '生成した画像・履歴・ガチャ・ポーションも共有'],
 [77, '1/2', '順番ガチャや個別のガチャも取り込める'],
 [76, '1/2', '設定を1つずつ変える比較マクロ。終了予想時刻。タグ数・トークン数'],
 [75, '1/2', 'スライドショーに、流している間にできた画像も加える'],
 [74, '1/2', 'ガチャのマクロにも1枚ごとの待ち時間'],
 [73, '1/2', '開き直したあとマクロを実行できないのを直した'],
 [72, '1/2', 'マクロの画像を新しい順に表示'],
 [71, '1/2', 'マクロ中に1枚の生成時間を表示'],
 [70, '1/2', 'まとめガチャを名前を付けて複数持てる'],
 [69, '1/2', 'マクロの名前を変えられる'],
 [68, '1/2', 'ガチャで自動生成']
];
/* css：隠す部品。off：使わないにしたときに元へ戻す状態 */
const FEATS = {
 hrec: { n: 'おすすめ100枚', css: '#hrecB,#hrecI' },
 shskip: { n: 'スライドショーで♥・保存済みの画像を除く' },
 shdet: { n: 'スライドショーで上になぞって画像の情報' },
 madd: { n: 'マクロの途中でプロンプトを追加' },
 lvsv: { n: '全画面の調整で、破綻・♥・保存をいつも右下に表示' },
 st29: { n: 'ステップ数が29以上のときの確認' },
 opfull: { n: 'Opus残量と全回復までの時間をいつも表示' },
 mvv: { n: 'マクロごとの情報抽出度と参照強度' },
 mvib: { n: 'マクロごとのポーション' },
 lv: { n: 'マクロを全画面で見ながら調整', css: '#mLive' },
 mset: { n: 'マクロごとのモデルとサイズ', css: '.ownM' },
 glive: { n: 'ガチャの編集中も、変更を次の画像から使う' },
 svd: { n: '「保存した履歴」ボタン', css: '#hsvd' },
 grp: { n: '履歴を日付・マクロで区切る', css: '#hgrp,#hfold', off: () => set('hgrp', '') },
 ask: { n: '保存済みの画像を保存するときの確認', from: 92 },
 bad: { n: '破綻の印・破綻での検索', css: '#show [data-h=bad],#view [data-a=brk],#hbad,#hor,.bdm' },
 stop: { n: 'スライドショーの「中断」ボタン', css: '#show [data-h=stop]', off: () => set('shstop', 0) }
};
/* これより古い版では、端末の共有を止める（新しい版のマクロなどの設定を、欠けた形で送ってしまうため） */
const SHARE_MIN = 101;
/* 古い版が知らない項目を落とすことがある入れ物 */
const KEEP = ['macros', 'show', 'form'];

const me = document.currentScript, cur = +me.dataset.v, old = me.dataset.old === '1', root = old ? '../../' : './', LATEST = VERS[0][0];
const get = (k, d) => { try { const v = localStorage.getItem('nai.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem('nai.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const del = k => { try { localStorage.removeItem('nai.' + k); } catch (e) {} };

/* ---- どの版を開くか ---- */
const has = v => VERS.some(x => x[0] === v), url = v => v >= LATEST ? root + 'index.html' : root + 'old/' + v + '/index.html';
if (/[?&]v=new\b/.test(location.search)) del('pin');   // 困ったとき用：…/index.html?v=new で必ず最新に戻る
const pin = +get('pin', 0), want = has(pin) && pin < LATEST ? pin : 0;
if (old ? want !== cur : want) { window.stop && window.stop(); location.replace(want ? url(want) : root + 'index.html'); return; }

/* ---- 設定の控え：古い版に下げたら取り、上げたら足りない項目だけ戻す ---- */
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
function fill(a, b) {   // a：控え、b：今の値。今の値を優先し、無くなった項目だけ控えから足す
 if (obj(a) && obj(b)) { const o = { ...a, ...b }; if (Array.isArray(a.lists) && Array.isArray(b.lists) && a.lists.length === b.lists.length) o.lists = b.lists.map((l, i) => obj(l) && obj(a.lists[i]) && a.lists[i].name === l.name ? { ...a.lists[i], ...l } : l); return o; }
 if (Array.isArray(a) && Array.isArray(b)) { const m = new Map(a.filter(obj).map(x => [x.id, x])); return b.map(x => obj(x) && m.has(x.id) ? fill(m.get(x.id), x) : x); }
 return b === undefined || b === null ? a : b;
}
const last = +get('lastV', 0), sn = get('vsnap', null);
if (last && cur < last) { const d = {}; for (const k of KEEP) { const v = get(k, null); d[k] = sn && sn.d ? fill(sn.d[k], v) : v; } set('vsnap', { v: Math.max(last, sn ? sn.v : 0), d }); }
else if (last && cur > last && sn && sn.d) { for (const k of KEEP) if (sn.d[k] != null) set(k, fill(sn.d[k], get(k, null))); if (cur >= sn.v) del('vsnap'); }
if (cur !== last) set('lastV', cur);
if (cur < SHARE_MIN) { const f = window.fetch.bind(window); window.fetch = (u, o) => /\/sync\//.test(String(u && u.url || u)) ? Promise.reject(new TypeError('この版では共有を止めています')) : f(u, o); }

/* ---- 使わない機能 ---- */
let nof = get('nof', []); if (!Array.isArray(nof)) nof = [];
window.NOF = k => nof.includes(k);
const st = document.createElement('style'); document.head.append(st);
const paint = () => { const c = nof.map(k => FEATS[k] && FEATS[k].css).filter(Boolean).join(','); st.textContent = (c ? c + '{display:none!important}' : '') + (old ? '#upd,#updC{display:none!important}' : ''); };
const offAll = () => nof.forEach(k => FEATS[k] && FEATS[k].off && FEATS[k].off());
paint(); offAll();

/* ---- 設定画面の欄 ---- */
document.addEventListener('DOMContentLoaded', () => {
 const p = document.querySelector('#p-set'); if (!p) return;
 const h = document.querySelector('header h1'); if (old && h) h.textContent += ' v' + cur;
 const box = document.createElement('div'); box.id = 'vr'; box.className = 'col';
 const at = document.querySelector('#usage'); at ? at.before(box) : p.append(box);
 const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 let msg = '', ask = 0, num = '', openL = false, openF = false;
 const fl = (v, k, to = cur) => { const f = FEATS[k], no = f.from && to < f.from; return `<label class="inline"><input type="checkbox" style="flex:none" data-nf="${k}"${nof.includes(k) ? '' : ' checked'}><span>v${v}　${e(f.n)}${no ? `<span class="mute">（オフにできるのはv${f.from}から）</span>` : ''}</span></label>`; };
 function draw() {
  const mid = ask > cur ? VERS.filter(x => x[0] > cur && x[0] <= ask) : [];
  box.innerHTML = `<h2>バージョンを戻す</h2>
  <p style="margin:0">今の版：<b>v${cur}</b>${cur < LATEST ? `（最新は v${LATEST}）` : '（最新）'}</p>
  ${old ? `<p class="mute" style="margin:0">v${cur}のまま使い続けます。新しい版が出ても、自動では変わりません。${cur < SHARE_MIN ? 'この版では、端末の共有を止めています。v' + SHARE_MIN + '以降に切り替えると再開します。' : ''}</p>` : ''}
  <div class="row" style="align-items:center"><input id="vrN" type="number" inputmode="numeric" min="${VERS[VERS.length - 1][0]}" max="${LATEST}" placeholder="番号（例：${LATEST - 1}）" aria-label="切り替える版の番号" value="${e(num)}" style="flex:1;min-width:0"><button data-vr="go">この版にする</button>${cur < LATEST ? '<button data-vr="new" class="pri">最新にする</button>' : ''}</div>
  <p class="mute" role="status" style="margin:0"${msg ? '' : ' hidden'}>${e(msg)}</p>
  ${ask ? `<div class="lib"><b>v${cur} → v${ask} に${ask < cur ? '戻します' : '上げます'}</b>${ask < cur ? `<p class="mute" style="margin:0">画像・マクロ・設定は消えません。v${ask}より後に入った機能は使えなくなります。${ask < SHARE_MIN ? `v${SHARE_MIN}より古い版なので、端末の共有は止まります。` : ''}</p>` : `<p class="mute" style="margin:0">次の内容がまとめて入ります。いらない機能は、チェックを外すと入りません。</p>${mid.map(([v, , t, f]) => `<div><b>v${v}</b>　${e(t)}${(f || []).map(k => fl(v, k, ask)).join('') || '<div class="mute">外せない内容です</div>'}</div>`).join('')}`}
  <div class="row"><button data-vr="ok" class="pri">切り替える</button><button data-vr="no">やめる</button></div></div>` : ''}
  <details data-d="L"${openL ? ' open' : ''}><summary>版の一覧</summary><div class="col" style="margin-top:8px">${VERS.map(([v, d, t]) => `<div class="row" style="align-items:center;flex-wrap:nowrap"><span style="flex:1;min-width:0"><b>v${v}</b> <span class="mute">${d}</span><br>${e(t)}</span>${v === cur ? '<span class="mute" style="flex:none">使用中</span>' : `<button class="chip" style="flex:none" data-to="${v}">選ぶ</button>`}</div>`).join('')}</div></details>
  <details data-d="F"${openF ? ' open' : ''}><summary>使う機能を選ぶ${nof.length ? `（${nof.length}個オフ）` : ''}</summary><p class="mute" style="margin:6px 0">チェックを外した機能だけを使わないようにします。ほかの機能は最新のままです。この端末だけの設定です。</p><div class="col" style="gap:4px">${VERS.flatMap(([v, , , f]) => v <= cur ? (f || []).map(k => fl(v, k)) : []).join('') || '<p class="mute">この版には、選べる機能がありません。</p>'}</div></details>`;
  box.querySelectorAll('details').forEach(d => d.ontoggle = () => { d.dataset.d === 'L' ? openL = d.open : openF = d.open; });
  const n = box.querySelector('#vrN'); n.oninput = () => { num = n.value; }; n.onkeydown = x => { if (x.key === 'Enter') pick(+n.value); };
 }
 function pick(v) {
  ask = 0;
  if (!has(v)) msg = `v${VERS[VERS.length - 1][0]}〜v${LATEST}の番号を入れてください`; else if (v === cur) msg = `今、v${cur}を使っています`; else { msg = ''; ask = v; num = String(v); }
  draw(); const c = box.querySelector('.lib'); if (c) c.scrollIntoView({ block: 'nearest' });
 }
 async function move(v) {
  const no = t => { msg = t; draw(); };
  try { if (busy) return no('生成中です。終わるか、停止してから切り替えてください'); } catch (x) {}
  try { if (MED) return no('作りかけのマクロがあります。保存するか「やめる」を押してから切り替えてください'); } catch (x) {}
  // 開けることを確かめてから切り替える。開けない版に固定すると、アプリが使えなくなるため
  try { const r = await fetch(url(v), { cache: 'no-store' }); if (!r.ok || !(await r.text()).includes('data-v="' + v + '"')) throw 0; } catch (x) { return no(`v${v}を読み込めませんでした。電波のよい所でもう一度試してください`); }
  try { clearTimeout(saveT); LS.set('form', collect()); } catch (x) {} try { snap(); } catch (x) {}
  if (v >= LATEST) del('pin'); else if (!set('pin', v)) return no('端末の空きが足りず、切り替えられませんでした');
  try { sessionStorage.setItem('nai.tab', 'set'); } catch (x) {}
  location.replace(url(v));
 }
 box.onclick = x => { const b = x.target.closest('button'); if (!b) return; if (b.dataset.to) return pick(+b.dataset.to);
  const a = b.dataset.vr; if (a === 'go') pick(+num); else if (a === 'new') pick(LATEST); else if (a === 'no') { ask = 0; draw(); } else if (a === 'ok') { b.disabled = true; b.textContent = '切り替えています…'; move(ask); } };
 box.onchange = x => { const k = x.target.dataset.nf; if (!k) return; nof = x.target.checked ? nof.filter(y => y !== k) : [...new Set([...nof, k])]; set('nof', nof); paint(); offAll();
  // 使っている途中の絞り込みが残らないようにする
  try { if (nof.includes('bad')) { hbad = 0; hisChips(); } } catch (z) {} try { if (nof.includes('svd')) hSvd(false); } catch (z) {} try { if (nof.includes('grp')) hgrp = ''; } catch (z) {}
  draw(); };
 draw();
});
})();
