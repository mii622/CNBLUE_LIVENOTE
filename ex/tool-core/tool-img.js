
(() => {
  "use strict";

  // 画像：ex/tool-img/
  // HTML：ex/tool/
  // CSS・JS：ex/tool-core/

  const CONFIGS = {
    marker: {
      band: {
        image: "../tool-img/bandmarker.jpg",
        count: null,
        file: "bandmarker.js"
      },
      dance: {
        image: "../tool-img/dancemarker.jpg",
        count: null,
        file: "dancemarker.js"
      },
      both: {
        image: "../tool-img/bothmarker.jpg",
        count: null,
        file: "bothmarker.js"
      }
    },

    trc: {
      band: {
        image: "../tool-img/bandtrc.jpg",
        count: 20,
        file: "bandtrc.js"
      },
      dance: {
        image: "../tool-img/dancetrc.jpg",
        count: 22,
        file: "dancetrc.js"
      },
      both: {
        image: "../tool-img/bothtrc.jpg",
        count: 42,
        file: "bothtrc.js"
      }
    }
  };

  const $ = id => document.getElementById(id);

  const canvas = $("editorCanvas");
  const ctx = canvas.getContext("2d");
  const scroll = $("canvasScroll");

  let img = new Image();
  let boxes = [];
  let selected = -1;
  let drawing = null;
  let zoom = 1;
  let currentKey = "";
  let currentConfig = null;

  function selection() {
    const item = $("itemType").value;
    const category = $("category").value;

    return {
      item,
      category,
      key: item + "-" + category,
      config: CONFIGS[item][category]
    };
  }

  function storeKey() {
    return "cnblue-coordinate-" + currentKey;
  }

  function count() {
    return Math.max(
      1,
      Math.min(200, parseInt($("count").value, 10) || 1)
    );
  }

  // 座標をブラウザに保存
  function saveDraft() {
    try {
      localStorage.setItem(
        storeKey(),
        JSON.stringify({
          boxes,
          count: count()
        })
      );

      $("exportStatus").textContent =
        "この画像の座標をブラウザに自動保存しました。";

    } catch (e) {
      $("exportStatus").textContent =
        "自動保存できません。こまめにJSを書き出してください。";
    }
  }

  function updateText() {
    const item =
      $("itemType").value === "trc"
        ? "トレカ"
        : "アクリルマーカー";

    const cat = {
      band: "バンド",
      dance: "ダンス",
      both: "両方"
    }[$("category").value];

    $("selectionInfo").textContent =
      item + " ／ " + cat +
      " ・ " + currentConfig.image.split("/").pop();

    $("progressText").textContent =
      "登録済み " + boxes.length + " / " + count() + " 個";

    $("selectedLabel").textContent =
      selected >= 0
        ? (selected + 1) + "番の枠を選択中"
        : "枠は未選択";
  }

  // 画像の描画
  function draw() {
    if (!img.complete || !img.naturalWidth || !canvas.width) {
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    boxes.forEach((b, i) => {
      const x = b.x * canvas.width;
      const y = b.y * canvas.height;
      const w = b.w * canvas.width;
      const h = b.h * canvas.height;

      ctx.fillStyle =
        i === selected
          ? "rgba(255,79,145,.18)"
          : "rgba(83,108,255,.13)";

      ctx.strokeStyle =
        i === selected ? "#ff4f91" : "#536cff";

      ctx.lineWidth = 2;

      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      const label = String(i + 1);

      ctx.font = "bold 16px system-ui";

      const tw = ctx.measureText(label).width;

      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(x, y, tw + 12, 22);

      ctx.fillStyle = "#fff";
      ctx.fillText(label, x + 6, y + 16);
    });

    if (drawing) {
      const x = Math.min(drawing.x, drawing.ex);
      const y = Math.min(drawing.y, drawing.ey);
      const w = Math.abs(drawing.ex - drawing.x);
      const h = Math.abs(drawing.ey - drawing.y);

      ctx.fillStyle = "rgba(255,79,145,.18)";
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = "#ff4f91";
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);
    }

    updateText();
  }

  // 画面サイズに合わせて画像を表示
  function resize() {
    if (!img.naturalWidth) return;

    const fit = Math.min(
      1,
      (scroll.clientWidth - 2) / img.naturalWidth
    );

    const scale = fit * zoom;

    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);

    canvas.style.width = canvas.width + "px";
    canvas.style.height = canvas.height + "px";

    draw();
  }

  // 画像と保存済み座標を読み込む
  function loadSelection() {
    const s = selection();

    currentKey = s.key;
    currentConfig = s.config;

    selected = -1;
    drawing = null;
    zoom = 1;

    let saved = {};

    try {
      saved = JSON.parse(
        localStorage.getItem(storeKey()) || "{}"
      );
    } catch (e) {}

    boxes = Array.isArray(saved.boxes) ? saved.boxes : [];

    const n =
      currentConfig.count !== null
        ? currentConfig.count
        : (saved.count || "");

    $("count").value = n;
    $("count").readOnly = currentConfig.count !== null;

    $("countHint").textContent =
      currentConfig.count !== null
        ? "この種類は" + currentConfig.count + "種で固定です。"
        : "マーカーの登録枚数を入力してください。";

    $("progressText").textContent = "画像を読み込んでいます…";

    updateText();

    img = new Image();

    img.onload = () => {
      resize();
      saveDraft();
    };

    img.onerror = () => {
      $("progressText").textContent =
        "画像を読み込めません。ファイル名・配置を確認：" +
        currentConfig.image;
    };

    img.src = currentConfig.image;
  }

  // タッチ位置を取得
  function point(e) {
    const r = canvas.getBoundingClientRect();

    return {
      x: Math.max(0, Math.min(canvas.width, e.clientX - r.left)),
      y: Math.max(0, Math.min(canvas.height, e.clientY - r.top))
    };
  }

  // 既存の枠をタップしたか判定
  function hit(p) {
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];

      if (
        p.x >= b.x * canvas.width &&
        p.x <= (b.x + b.w) * canvas.width &&
        p.y >= b.y * canvas.height &&
        p.y <= (b.y + b.h) * canvas.height
      ) {
        return i;
      }
    }

    return -1;
  }

  // 新しい枠の作成開始
  canvas.addEventListener("pointerdown", e => {
    if (!img.naturalWidth) return;

    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    const p = point(e);
    const i = hit(p);

    if (i >= 0) {
      selected = i;
      drawing = null;
      draw();
      return;
    }

    if (boxes.length >= count()) {
      $("exportStatus").textContent =
        "設定枚数に達しています。枚数を確認してください。";
      return;
    }

    selected = -1;

    drawing = {
      x: p.x,
      y: p.y,
      ex: p.x,
      ey: p.y
    };

    draw();
  });

  // ドラッグ中
  canvas.addEventListener("pointermove", e => {
    if (!drawing) return;

    e.preventDefault();

    const p = point(e);

    drawing.ex = p.x;
    drawing.ey = p.y;

    draw();
  });

  // 枠の登録完了
  function finish() {
    if (!drawing) return;

    const x = Math.min(drawing.x, drawing.ex);
    const y = Math.min(drawing.y, drawing.ey);
    const w = Math.abs(drawing.ex - drawing.x);
    const h = Math.abs(drawing.ey - drawing.y);

    if (w >= 5 && h >= 5) {
      boxes.push({
        x: x / canvas.width,
        y: y / canvas.height,
        w: w / canvas.width,
        h: h / canvas.height
      });

      selected = boxes.length - 1;
      saveDraft();
    }

    drawing = null;
    draw();
  }

  canvas.addEventListener("pointerup", finish);
  canvas.addEventListener("pointercancel", finish);

  // アイテム・種類の切り替え
  $("itemType").addEventListener("change", loadSelection);
  $("category").addEventListener("change", loadSelection);

  // 登録枚数の変更
  $("count").addEventListener("change", () => {
    if (currentConfig.count !== null) return;

    if (boxes.length > count()) {
      $("exportStatus").textContent =
        "登録枠が設定枚数を超えています。余分な枠を削除してください。";
    }

    saveDraft();
    draw();
  });

  // ひとつ戻す
  $("undoBtn").addEventListener("click", () => {
    if (!boxes.length) return;

    boxes.pop();
    selected = -1;

    saveDraft();
    draw();
  });

  // 選択枠を削除
  $("deleteBtn").addEventListener("click", () => {
    if (selected < 0) return;

    boxes.splice(selected, 1);
    selected = -1;

    saveDraft();
    draw();
  });

  // 全消去
  $("clearBtn").addEventListener("click", () => {
    if (
      boxes.length &&
      confirm("この画像の枠をすべて削除しますか？")
    ) {
      boxes = [];
      selected = -1;

      saveDraft();
      draw();
    }
  });

  // 枠の微調整
  document.querySelectorAll("[data-adjust]").forEach(button => {
    button.addEventListener("click", () => {
      if (selected < 0) return;

      const box = boxes[selected];
      const property = button.dataset.adjust;
      const amount = Number(button.dataset.step) * 0.01;

      if (property === "left") {
        box.x = Math.max(0, Math.min(1 - box.w, box.x + amount));
      }

      if (property === "top") {
        box.y = Math.max(0, Math.min(1 - box.h, box.y + amount));
      }

      if (property === "width") {
        box.w = Math.max(0.01, Math.min(1 - box.x, box.w + amount));
      }

      if (property === "height") {
        box.h = Math.max(0.01, Math.min(1 - box.y, box.h + amount));
      }

      saveDraft();
      draw();
    });
  });

  // 拡大・縮小
  $("zoomIn").addEventListener("click", () => {
    zoom = Math.min(3, zoom + 0.2);
    resize();
  });

  $("zoomOut").addEventListener("click", () => {
    zoom = Math.max(0.4, zoom - 0.2);
    resize();
  });

  $("zoomReset").addEventListener("click", () => {
    zoom = 1;
    resize();
  });

  // JSファイルを書き出す
  $("exportBtn").addEventListener("click", () => {
    if (!currentConfig) return;

    const n = count();

    if (
      boxes.length !== n &&
      !confirm(
        "設定枚数は" + n +
        "個、登録済みは" + boxes.length +
        "個です。このまま書き出しますか？"
      )
    ) {
      return;
    }

    const cards = boxes.map((b, i) => ({
      id: i + 1,
      left: +(b.x * 100).toFixed(4),
      top: +(b.y * 100).toFixed(4),
      width: +(b.w * 100).toFixed(4),
      height: +(b.h * 100).toFixed(4),
      type: "top"
    }));

    const data = {
      image: currentConfig.image,
      count: n,
      cards
    };

    const source =
      "// CNBLUE LIVE NOTE coordinate data\n" +
      "const CONFIG = " +
      JSON.stringify(data, null, 2) +
      ";\n";

    const blob = new Blob(
      [source],
      { type: "text/javascript;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = currentConfig.file;

    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);

    $("exportStatus").textContent =
      currentConfig.file +
      " を保存しました。tool-data フォルダへ移動してください。";
  });

  window.addEventListener("resize", () => {
    if (img.naturalWidth) resize();
  });

  // 初期表示
  loadSelection();

})();
