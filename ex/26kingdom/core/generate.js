
function init() {

  const wrapper = document.getElementById("imageWrapper");
  const imageArea = document.getElementById("imageArea");
  const mainImage = document.getElementById("mainImage");
  const labelLayer = document.getElementById("labelLayer");

  const itemType = document.getElementById("itemType");
  const categoryType = document.getElementById("categoryType");
  const saveBtn = document.getElementById("saveBtn");
  const resetViewBtn = document.getElementById("resetViewBtn");

  let scale = 1;
  let translateX = 0;
  let translateY = 0;

  let pointers = new Map();
  let gestureStart = null;
  let moved = false;
  let suppressClick = false;

  // データ名
  function getDataKey() {
    return categoryType.value + itemType.value;
  }

  // 画像の位置更新
  function updateTransform() {
    imageArea.style.transform =
      `translate(${translateX}px, ${translateY}px) scale(${scale})`;
  }

  // 拡大率
  function limitScale(value) {
    return Math.max(1, Math.min(4, value));
  }

  // カード生成
  function createCards(config) {

    labelLayer.innerHTML = "";

    config.cards.forEach(pos => {

      const card = document.createElement("div");

      card.className = "card " + pos.type + "-card";

      card.style.left = pos.left + "%";
      card.style.top = pos.top + "%";
      card.style.width = pos.width + "%";
      card.style.height = pos.height + "%";

      card.dataset.state = "0";

      card.addEventListener("click", () => {

        if (suppressClick) return;

        let state = Number(card.dataset.state);
        state = (state + 1) % 3;

        card.dataset.state = state;
        card.innerHTML = "";

        if (state === 1 || state === 2) {

          const mark = document.createElement("span");

          mark.className =
            state === 1 ? "mark give" : "mark want";

          if (categoryType.value === "both") {
            mark.classList.add("mark-small");
          }

          mark.textContent =
            state === 1 ? "譲" : "求";

          if (categoryType.value === "both" && itemType.value === "marker") {
  // マーカーBOTH：上辺の中央
  mark.style.top = "-5px";
  mark.style.bottom = "auto";
  mark.style.left = "50%";
  mark.style.right = "auto";
  mark.style.transform = "translateX(-50%)";

} else if (categoryType.value === "both") {
  // トレカBOTH：右下
  mark.style.top = "auto";
  mark.style.bottom = "3px";
  mark.style.left = "auto";
  mark.style.right = "3px";
  mark.style.transform = "none";

} else {
  // BAND・DANCE：今までどおり
  mark.style.top = "3px";
  mark.style.bottom = "auto";
  mark.style.left = "auto";
  mark.style.right = "3px";
  mark.style.transform = "none";
          }
          
          card.appendChild(mark);
        }

      });

      labelLayer.appendChild(card);
    });
  }

  // 画像切り替え
  function changeImage() {

    const key = getDataKey();
    const config = window.COORDINATE_DATA[key];

    if (!config) {
      alert("座標データが見つかりません：" + key);
      return;
    }

    scale = 1;
    translateX = 0;
    translateY = 0;
    updateTransform();

    mainImage.src = "../../tool-img/" + key + ".jpg";

    createCards(config);
  }

  itemType.addEventListener("change", changeImage);
  categoryType.addEventListener("change", changeImage);

  // 画像保存
  saveBtn.addEventListener("click", async () => {

    if (!window.html2canvas) {
      alert("画像保存機能を読み込めませんでした。");
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "画像作成中…";

    try {

      await mainImage.decode();

      const canvas = await html2canvas(wrapper, {
        scale: 2,
        useCORS: true,
        backgroundColor: null
      });

      const link = document.createElement("a");

      link.download = getDataKey() + ".png";
      link.href = canvas.toDataURL("image/png");

      link.click();

    } catch (error) {

      console.error(error);
      alert("画像の保存に失敗しました。");

    } finally {

      saveBtn.disabled = false;
      saveBtn.textContent = "画像保存";

    }
  });

  // -------------------------
  // 拡大・移動
  // -------------------------

  function getDistance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function getCenter(a, b) {
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };
  }

  function startGesture() {

    const points = [...pointers.values()];

    gestureStart = {
      scale,
      translateX,
      translateY,
      points: points.map(p => ({ ...p })),
      distance: points.length === 2
        ? getDistance(points[0], points[1])
        : 0,
      center: points.length === 2
        ? getCenter(points[0], points[1])
        : null
    };
  }

  wrapper.addEventListener("pointerdown", event => {

    event.preventDefault();

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    moved = false;
    startGesture();
  });

  window.addEventListener("pointermove", event => {

    if (!pointers.has(event.pointerId)) return;

    pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY
    });

    if (!gestureStart) return;

    const points = [...pointers.values()];

    // 1本指で移動
    if (points.length === 1 && scale > 1) {

      const start = gestureStart.points[0];
      const current = points[0];

      const dx = current.x - start.x;
      const dy = current.y - start.y;

      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        moved = true;
        suppressClick = true;
      }

      if (moved) {
        translateX = gestureStart.translateX + dx;
        translateY = gestureStart.translateY + dy;
        updateTransform();
      }
    }

    // 2本指で拡大・縮小
    if (points.length === 2 && gestureStart.distance > 0) {

      const distance = getDistance(points[0], points[1]);
      const center = getCenter(points[0], points[1]);

      scale = limitScale(
        gestureStart.scale * distance / gestureStart.distance
      );

      translateX =
        gestureStart.translateX +
        center.x - gestureStart.center.x;

      translateY =
        gestureStart.translateY +
        center.y - gestureStart.center.y;

      moved = true;
      suppressClick = true;

      updateTransform();
    }
  });

  function finishPointer(event) {

    pointers.delete(event.pointerId);

    if (pointers.size > 0) {
      startGesture();
    } else {
      gestureStart = null;

      setTimeout(() => {
        suppressClick = false;
      }, 150);
    }
  }

  window.addEventListener("pointerup", finishPointer);
  window.addEventListener("pointercancel", finishPointer);

  // 表示を戻す
  if (resetViewBtn) {

    resetViewBtn.addEventListener("click", () => {

      scale = 1;
      translateX = 0;
      translateY = 0;

      pointers.clear();
      gestureStart = null;
      suppressClick = false;

      updateTransform();
    });
  }

  // 初期表示
  changeImage();
}
