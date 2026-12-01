const GOAL_DATE = new Date('2027-02-20T00:00:00+09:00');
const SVG_NS = 'http://www.w3.org/2000/svg';

const C_HURDLES_DATA = [
  {
    daysBefore: 75,
    shortLabel: '2ヶ月前',
    timingLabel: '約2ヶ月前目安（12月〜）',
    title: 'ホテル・飛行機の確保',
    x: 540,
    y: 62,
    angle: 90, // 上の横レーンを垂直に横切る向き
    todos: [
      'まずはキャンセル無料のホテルを仮押さえ！',
      '航空券の比較・予約（パスポート有効期限も確認）'
    ]
  },
  {
    daysBefore: 30,
    shortLabel: '1ヶ月前',
    timingLabel: '1ヶ月前目安（1月下旬〜）',
    title: '必須アプリ・支払い・通信の準備',
    x: 195,
    y: 78,
    angle: 60, // 左上カーブのレーンを横切る向き
    todos: [
      'NAVERマップ・Papago・WOWPASSをダウンロード',
      'Wiseやクレカ（海外利用制限の解除確認も！）の準備',
      'eSIMやWi-Fiの予約'
    ]
  },
  {
    daysBefore: 14,
    shortLabel: '2週間前',
    timingLabel: '2週間前目安（2月上旬〜）',
    title: '防寒グッズ・持ち物チェック',
    x: 162,
    y: 206,
    angle: -30, // 左下カーブのレーンを横切る向き
    todos: [
      '防寒対策・パッキングの準備',
      '空港⇔ホテル/家の移動手段を確認'
    ]
  },
  {
    daysBefore: 3,
    shortLabel: '3日前',
    timingLabel: '3日前〜前日目安（2/17〜）',
    title: '入国手続き・最終確認',
    x: 540,
    y: 258,
    angle: 90, // 下の横レーンを垂直に横切る向き
    todos: [
      '韓国の電子入国申告（e-Arrival card）の申請（入国当日含め3日前からOK）',
      'たびレジ・Visit Japan Webの登録',
      'チケット予約画面を再確認',
      '当日のスケジュールをチェック！'
    ]
  }
];

let currentDaysLeft = 0;
let activeIndex = 0;
let isRendering = false;

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

function showHurdleDetail(index) {
  activeIndex = index;
  const item = C_HURDLES_DATA[index];
  const isCleared = currentDaysLeft < item.daysBefore;

  if (!isRendering) {
    isRendering = true;
    initCRoadmap._rerenderSelection?.();
    isRendering = false;
  }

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

function drawHurdleBar(gate, isCleared) {
  const accentColor = isCleared ? '#6cb4ee' : '#e88d7a';
  const barGroup = createSvgEl('g', {
    transform: isCleared ? 'translate(0, 2) rotate(-12)' : 'translate(0, 0)'
  });

  // バー本体（長さを 44 → 72 に拡大！）
  barGroup.appendChild(createSvgEl('rect', {
    x: -36,
    y: -9,
    width: 72,
    height: 8,
    rx: 2,
    fill: '#ffffff',
    stroke: '#3f4655',
    'stroke-width': 1.4
  }));

  // 縞模様アクセント（長さに合わせて5本に増量）
  [-28, -16, -4, 8, 20].forEach((sx) => {
    barGroup.appendChild(createSvgEl('rect', {
      x: sx,
      y: -8,
      width: 6,
      height: 6,
      fill: accentColor
    }));
  });

  gate.appendChild(barGroup);
}

function initCRoadmap(referenceDate) {
  const group = document.getElementById('svg-hurdles-group');
  if (!group) return;

  const diffMs = GOAL_DATE.getTime() - referenceDate.getTime();
  currentDaysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let defaultActive = 0;
  C_HURDLES_DATA.forEach((item, index) => {
    const isCleared = currentDaysLeft < item.daysBefore;
    if (isCleared && index + 1 < C_HURDLES_DATA.length) {
      defaultActive = index + 1;
    }
  });
  activeIndex = defaultActive;

  const drawAll = () => {
    group.innerHTML = '';

    C_HURDLES_DATA.forEach((item, index) => {
      const isCleared = currentDaysLeft < item.daysBefore;

      const g = createSvgEl('g', {
        class: `svg-hurdle-btn${isCleared ? ' is-cleared' : ''}${activeIndex === index ? ' is-active' : ''}`,
        role: 'button',
        tabindex: '0',
        'aria-label': `${item.shortLabel}：${item.title}`
      });

      const gate = createSvgEl('g', {
        transform: `translate(${item.x}, ${item.y}) rotate(${item.angle})`
      });

            if (activeIndex === index) {
        gate.appendChild(createSvgEl('rect', {
          x: -40,
          y: -14,
          width: 80,
          height: 28,
          rx: 8,
          class: 'svg-hurdle-active-ring'
        }));
      }

      // 左脚＆ベース（外側に移動）
      gate.appendChild(createSvgEl('line', { x1: -28, y1: -4, x2: -28, y2: 10, class: 'svg-hurdle-leg' }));
      gate.appendChild(createSvgEl('line', { x1: -34, y1: 10, x2: -22, y2: 10, class: 'svg-hurdle-foot' }));

      // 右脚＆ベース（外側に移動）
      gate.appendChild(createSvgEl('line', { x1: 28, y1: -4, x2: 28, y2: 10, class: 'svg-hurdle-leg' }));
      gate.appendChild(createSvgEl('line', { x1: 22, y1: 10, x2: 34, y2: 10, class: 'svg-hurdle-foot' }));

      // バー描画
      drawHurdleBar(gate, isCleared);
      g.appendChild(gate);

      // ハードルのすぐ下に時期ラベル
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
        showHurdleDetail(index);
      });

      group.appendChild(g);
    });
  };

  initCRoadmap._rerenderSelection = drawAll;
  isRendering = true;
  drawAll();
  isRendering = false;
  showHurdleDetail(activeIndex);
}

document.addEventListener('DOMContentLoaded', () => {
  initCRoadmap(new Date());
});
