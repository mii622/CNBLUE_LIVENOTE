
window.COORDINATE_DATA = {};

const DATA_FILES = {
  bandtrc: "../../tool-data/bandtrc.js",
  dancetrc: "../../tool-data/dancetrc.js",
  bothtrc: "../../tool-data/bothtrc.js",
  bandmarker: "../../tool-data/bandmarker.js",
  dancemarker: "../../tool-data/dancemarker.js",
  bothmarker: "../../tool-data/bothmarker.js"
};

async function loadCoordinateData() {

  for (const [key, path] of Object.entries(DATA_FILES)) {

    const response = await fetch(path);

    if (!response.ok) {
      throw new Error("座標データを読み込めません：" + path);
    }

    const source = await response.text();

    const config = new Function(
      source + "\n; return CONFIG;"
    )();

    window.COORDINATE_DATA[key] = config;
  }

  console.log("座標データ6種類の読み込み完了！");
}
