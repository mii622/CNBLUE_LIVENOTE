const GOAL_DATE = new Date('2027-02-20T00:00:00+09:00');

const C_HURDLES_DATA = [
  {
    daysBefore: 60,
    shortLabel: '2ヶ月前',
    timingLabel: '約2ヶ月前目安（12月中旬〜）',
    title: 'ホテル・飛行機の確保',
    top: '18%',
    left: '55%',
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
    top: '35%',
    left: '17%',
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
    top: '65%',
    left: '17%',
    todos: [
      'ロングダウン・手袋・ネックウォーマーなど極寒対策',
      'モバイルバッテリー・変換プラグ・ゴミ袋などの準備',
      '掛け声の予習もスタート！'
    ]
  },
  {
    daysBefore: 3,
    shortLabel: '3日前',
    timingLabel: '3日前〜前日目安（2/17〜）',
    title: '入国手続き・最終確認',
    top: '82%',
    left: '55%',
    todos: [
      '韓国の電子入国申告（e-Arrival card）の申請（3日前からOK）',
      'たびレジ・Visit Japan Webの登録',
      'デジタルチケットの表示確認＆パスポートをカバンへ！'
    ]
  }
];

let currentDaysLeft = 0;

function showHurdleDetail(index) {
  const item = C_HURDLES_DATA[index];
  const isCleared = currentDaysLeft < item.daysBefore;

  document.querySelectorAll('.hurdle-gate').forEach((el, i) => {
    el.classList.toggle('is-active', i === index);
  });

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
  const layer = document.getElementById('c-hurdles-layer');
  if (!layer) return;
  layer.innerHTML = '';

  const diffMs = GOAL_DATE.getTime() - referenceDate.getTime();
  currentDaysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let defaultActiveIndex = 0;

  C_HURDLES_DATA.forEach((item, index) => {
    const isCleared = currentDaysLeft < item.daysBefore;
    if (isCleared && index + 1 < C_HURDLES_DATA.length) {
      defaultActiveIndex = index + 1;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hurdle-gate' + (isCleared ? ' is-cleared' : '');
    btn.style.top = item.top;
    btn.style.left = item.left;

    const labelText = isCleared ? `✓ ${item.shortLabel}` : item.shortLabel;

    btn.innerHTML = `
      <div class="hurdle-crossbar">
        <span class="hurdle-text">${labelText}</span>
      </div>
      <div class="hurdle-legs">
        <span class="hurdle-leg"></span>
        <span class="hurdle-leg"></span>
      </div>
    `;

    btn.addEventListener('click', () => showHurdleDetail(index));
    layer.appendChild(btn);
  });

  showHurdleDetail(defaultActiveIndex);
}

document.addEventListener('DOMContentLoaded', () => {
  initCRoadmap(new Date());
});
