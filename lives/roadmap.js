const GOAL_DATE = new Date('2027-02-20T00:00:00+09:00');
const SVG_NS = 'http://www.w3.org/2000/svg';

// viewBox="0 0 800 320" のトラック線上に配置する座標（x, y）と向き（angle：ハードルの横バーの傾き度）
// 上ストレート：y=62, angle=0
// 左カーブ（中心 240, 160, 半径 98）：
//   上部カーブ付近 (165, 98, angle=-38)
//   下部カーブ付近 (165, 222, angle=38)
// 下ストレート：y=258, angle=0
const C_HURDLES_DATA = [
  {
    daysBefore: 60,
    shortLabel: '2ヶ月前',
    timingLabel: '約2ヶ月前目安（12月中旬〜）',
    title: 'ホテル・飛行機の確保',
    x: 540,
    y: 62,
    angle: 0,
    todos: [
      '迷ったらまずキャンセル無料のホテルを仮押さえ！',
      '航空券の比較・予約（パスポート有効期限も確認）'
    ]
  },
  {
    daysBefore: 30,
    shortLabel: '1ヶ月前',
    timingLabel: '1ヶ月前目安（1月下旬〜）',
    title: '必須アプリ・支払い・通信の準備',
    x: 162,
    y: 104,
    angle: -42,
    todos: [
      'NAVERマップ・Papago・WOWPASSを入れておく',
      'Wiseやクレカ（海外利用制限の解除確認も！）の準備',
      'eSIMやWi-Fiの予約、ペンライトの電池確認'
    ]
  },
  {
    daysBefore: 14,
    shortLabel: '2週間前',
    timingLabel: '2週間前目安（2月上旬〜）',
    title: '防寒グッズ・持ち物チェック',
    x: 162,
    y: 216,
    angle: 42,
    todos: [
      'ロングダウン・手袋・ネックウォーマーなど防寒対策',
      'モバイルバッテリー・変換プラグ・ゴミ袋などの準備',
      '掛け声の予習もスタート！'
    ]
  },
  {
    daysBefore: 3,
    shortLabel: '3日前',
    timingLabel: '3日前〜前日目安（2/17〜）',
    title: '入国手続き・最終確認',
    x: 540,
    y: 258,
    angle: 0,
    todos: [
      '韓国の電子入国申告（e-Arrival card）の申請（3日前からOK）',
      'たびレジ・Visit Japan Webの登録',
      'デジタルチケットの表示確認＆パスポートをカバンへ！'
    ]
  }
];

let currentDaysLeft = 0;
let activeIndex = 0;

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

function showHurdleDetail(index) {
  activeIndex = index;
  const item = C_HURDLES_DATA[index];
  const isCleared = currentDaysLeft < item.daysBefore;

  document.querySelectorAll('.svg-hurdle-btn').forEach((el, i) => {
    el.classList.toggle('is-active', i === index);
  });

  // 選択リングの再描画
  initCRoadmap._rerenderSelection?.();

  document.getElementById('detail-timing').textContent = item.timingLabel;
  const statusEl = document.getElementById('detail-status');
  statusEl.textContent = isCleared
    ? '✓ CLEAR'
    : `目安まであと${Math.max(0, currentDaysLeft - item.daysBefore)}日`;
  statusEl.className = 'detail-status' + (isCleared ? ' is-cleared' : '');

  document.getElementById('detail-title').textContent = item.title;
  document.getElementById('detail-todos').innerHTML =
    item.todos.map(t => `<li>${t}</li>`).join('');
}

function initCRoadmap(referenceDate) {
  const group = document.getElementById('svg-hurdles-group');
  if (!group) return;
  group.innerHTML = '';

  const diffMs = GOAL_DATE.getTime() - referenceDate.getTime();
  currentDaysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let defaultActive = 0;

  const drawAll = () => {
    group.innerHTML = '';

    C_HURDLES_DATA.forEach((item, index) => {
      const isCleared = currentDaysLeft < item.daysBefore;
      if (isCleared && index + 1 < C_HURDLES_DATA.length && referenceDate) {
        defaultActive = index + 1;
      }

      const g = createSvgEl('g', {
        class: `svg-hurdle-btn${isCleared ? ' is-cleared' : ''}${activeIndex === index ? ' is-active' : ''}`,
        role: 'button',
        tabindex: '0',
        'aria-label': `${item.shortLabel}：${item.title}`
      });

      // トラック線上にハードル本体（横バー＋左右の脚）を描画
      const gate = createSvgEl('g', {
        transform: `translate(${item.x}, ${item.y}) rotate(${item.angle})`
      });

      if (activeIndex === index) {
        gate.appendChild(createSvgEl('rect', {
          x: -26,
          y: -14,
          width: 52,
          height: 28,
          rx: 8,
          class: 'svg-hurdle-active-ring'
        }));
      }

      // 左脚＆ベース
      gate.appendChild(createSvgEl('line', { x1: -16, y1: -4, x2: -16, y2: 10, class: 'svg-hurdle-leg' }));
      gate.appendChild(createSvgEl('line', { x1: -22, y1: 10, x2: -10, y2: 10, class: 'svg-hurdle-foot' }));

      // 右脚＆ベース
      gate.appendChild(createSvgEl('line', { x1: 16, y1: -4, x2: 16, y2: 10, class: 'svg-hurdle-leg' }));
      gate.appendChild(createSvgEl('line', { x1: 10, y1: 10, x2: 22, y2: 10, class: 'svg-hurdle-foot' }));

      // 上部ストライプバー（クリア時は少し傾ける演出）
      const barTransform = isCleared ? 'translate(0, 2) rotate(-14)' : 'translate(0, 0)';
      gate.appendChild(createSvgEl('rect', {
        x: -22,
        y: -9,
        width: 44,
        height: 8,
        rx: 2,
        transform: barTransform,
        fill: isCleared ? 'url(#hurdleStripeCleared)' : 'url(#hurdleStripeActive)',
        class: 'svg-hurdle-bar'
      }));

      g.appendChild(gate);

      // ハードルのすぐ下に時期ラベル（水平で読みやすく配置）
      const pillY = item.y + 22;
      const pill = createSvgEl('g', { transform: `translate(${item.x}, ${pillY})` });
      pill.appendChild(createSvgEl('rect', {
        x: -34,
        y: -9,
        width: 68,
        height: 18,
        rx: 9,
        class: 'svg-hurdle-pill'
      }));
      const txt = createSvgEl('text', {
        x: 0,
        y: 4,
        'text-anchor': 'middle',
        class: 'svg-hurdle-label'
      });
      txt.textContent = isCleared ? `✓ ${item.shortLabel}` : item.shortLabel;
      pill.appendChild(txt);
      g.appendChild(pill);

      g.addEventListener('click', () => {
        activeIndex = index;
        showHurdleDetail(index);
      });

      group.appendChild(g);
    });
  };

  activeIndex = defaultActive;
  initCRoadmap._rerenderSelection = drawAll;
  drawAll();
  showHurdleDetail(activeIndex);
}

document.addEventListener('DOMContentLoaded', () => {
  initCRoadmap(new Date());
});
