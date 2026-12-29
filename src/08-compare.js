const colors = ["#e86322", "#258ac5", "#8c6ada", "#15a581"],
  priceURL = (i) =>
    "https://www.apple.com/" +
    i +
    "/newsroom/2023/09/apple-" +
    (pricePro
      ? "unveils-iphone-15-pro-and-iphone-15-pro-max"
      : "debuts-iphone-15-and-iphone-15-plus") +
    "/";
const arenaURL =
  "https://www.phonearena.com/reviews/iphone-15-pro-vs-iphone-15_id5809";
let extras = [],
  mini,
  miniScene,
  pricePro = false;
function enrich() {
  phones.forEach((a) => {
    let [frame, watts, z, dim, mp, res, gpu] = supplements[a.n] || [];
    Object.assign(a, { frame, watts, gpu });
    if (!a.dim) a.dim = dim;
    if (!a.res) a.res = res;
    if (!a.mp?.length && mp?.length) a.mp = mp;
    if (a.extra && z) a.z = z;
    if (a.id === 2) a.dim = "146.6 x 70.6 x 8.25";
    if (a.id === 3) a.dim = "159.9 x 76.7 x 8.25";
    if (a.id === 0) a.dim = "147.6 x 71.6 x 7.8";
    if (a.id < 8) {
      a.ip = "IP68";
      a.bright = "2 000 на улице";
    }
    if (a.id < 4) {
      a.uk = [799, 899, 999, 1199][a.id];
      a.ind = [79900, 89900, 134900, 159900][a.id];
    }
    if (a.id === 0 || a.id === 2) {
      a.gb = a.id ? 2920 : 2595;
      a.wild = a.id ? 3628 : 2950;
    }

    if (a.n === "POCO F8 Ultra") {
      a.watts = 100;
    }
    if (a.n === "RedMagic 10 Pro") {
      a.ip = "IP54";
      a.bright = "2 000 макс.";
    }
    if (a.n === "Xiaomi 15 Ultra") {
      a.z = 0;
      a.ip = "IP68";
      a.bright = "3 200 пик.";
    }
    if (a.id >= 10 && a.id <= 12) {
      a.dim = [
        "146.3 x 70.9 x 7.6",
        "157.8 x 76.2 x 7.6",
        "163.4 x 78.1 x 8.9",
      ][a.id - 10];
      a.ip = "IP68";
    }
  });
  fields.push(
    ["Графика", (a) => a.gpu || "—"],
    ["Рамка", (a) => a.frame || "—"],
    ["Защита", (a) => a.ip || "—"],
    ["Яркость, нит", (a) => a.bright || "—"],
    ["Проводная зарядка", (a) => (a.watts ? a.watts + " Вт" : "—")],
    [
      "Geekbench 6 · 1 ядро",
      (a) =>
        a.gb
          ? '<a href="' + arenaURL + '" target=_blank>' + a.gb + " ↗</a>"
          : "—",
    ],
    [
      "3DMark Extreme High",
      (a) =>
        a.wild
          ? '<a href="' + arenaURL + '" target=_blank>' + a.wild + " ↗</a>"
          : "—",
    ],
    ["На старте · Британия", (a) => priceOf(a, "uk")],
    ["На старте · Индия", (a) => priceOf(a, "in")],
  );
}
function priceOf(a, region) {
  if (!a.uk) return "—";
  pricePro = a.id >= 2;
  return (
    '<a href="' +
    priceURL(region) +
    '" target=_blank>' +
    (region === "uk" ? "£" + fmt(a.uk) : "₹" + fmt(a.ind)) +
    " ↗</a>"
  );
}
function clearRig() {
  if (!miniScene) return;
  miniScene.traverse((m) => {
    if (m.material) {
      m.geometry.dispose();
      m.material.map?.dispose();
      m.material.dispose();
    }
  });
  miniScene = null;
}
function rig(id, arr, config = null, mask = false) {
  clearRig();
  const el = $(id);
  if (!renderer || !el) return;
  if (!mini) mini = new T.WebGLRenderer({ antialias: true, alpha: true });
  mini.setPixelRatio(Math.min(devicePixelRatio, 2));
  miniScene = new T.Scene();
  el.replaceChildren(mini.domElement);
  const cv = mini.domElement;
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.z = 30;
  miniScene.add(new T.HemisphereLight(0xffffff, 0x72778b, 0.85));
  let light = new T.DirectionalLight(0xfff6ee, 0.7);
  light.position.set(-2, 6, 8);
  miniScene.add(light);
  let objs = [],
    old = g,
    span = arr.length * 5;
  arr.forEach((a, j) => {
    let [h, w, d] = dims(a) || [155, 74, 8],
      r = config ? config.round : /RedMagic|S23 Ultra/.test(a.n) ? 0.12 : 0.53;
    g = new T.Group();
    miniScene.add(g);
    objs.push(g);
    let tint = config
      ? config.tint
      : {
          Apple: 0xb6b3ae,
          Google: 0xbbdbed,
          Samsung: 0x99aaa0,
          RedMagic: 0x313840,
          POCO: 0xf3c330,
          Nothing: 0xf0f0ed,
        }[a.b] || [0xadc7cb, 0xc1b4d6, 0xb7bca5, 0xddbdac][j];
    box(3.08, 6.5, 0.32, 0, 0, 0, 0x999da0, r);
    box(3.02, 6.44, 0.03, 0, 0, 0.176, tint, r);
    box(3.04, 6.46, 0.02, 0, 0, -0.18, 0x171d27, r);
    box(2.9, 6.31, 0.015, 0, 0, -0.198, 0x27516c, r);
    for (let k = 0; k < 14; k++)
      ring(
        0.3 + k * 0.07,
        0.029,
        0,
        -0.28,
        -0.221,
        new T.Color().setHSL(0.52 + k * 0.006, 0.6, 0.4 + k * 0.021),
      );
    const count = config
      ? config.lenses
      : Math.min(4, a.mp?.length || (a.z ? 3 : 2));
    let px = a.b === "Google",
      gal = a.b === "Samsung" || a.b === "RedMagic",
      round = !config && !px && !gal && /Ultra|OnePlus 1[123]|Find X/.test(a.n);
    if (px) box(3.06, 0.78, 0.15, 0, 2.18, 0.29, 0x474e55, 0.09);
    else if (round) disc(0.98, 0.13, 0, 2.04, 0.32, 0x23272a);
    else if (!gal) box(1.63, 1.66, 0.12, -0.57, 2.16, 0.26, tint, 0.32);
    for (let k = 0; k < count; k++) {
      let [x, y] = px
        ? [-1 + k * 0.73, 2.17]
        : gal
          ? [k === 3 ? -0.25 : -0.98, 2.54 - (k % 3) * 0.79]
          : round
            ? [-0.4 + (k % 2) * 0.8, 2.43 - Math.floor(k / 2) * 0.8]
            : [
                [-0.96, 2.55],
                [-0.96, 1.77],
                [-0.17, 2.55],
                [-0.17, 1.77],
              ][k];
      disc(0.345, 0.21, x, y, 0.37, 0x53565c);
      disc(0.303, 0.03, x, y, 0.49, 0x101422);
      ring(0.18, 0.02, x, y, 0.51, 0x354265);
      disc(0.047, 0.02, x - 0.08, y + 0.08, 0.525, 0x97bedf);
    }
    if (config && config.cool === 2) {
      for (let j = 0; j < 7; j++)
        box(0.07, 0.55, 0.02, -0.6 + j * 0.2, 0.54, 0.21, 0x21232b);
    }
    if (!mask)
      label(
        config ? "LAB" : a.b.toUpperCase(),
        0,
        -1.7,
        0.204,
        1.38,
        "#49494d",
      );
    box(0.08, 0.69, 0.14, 1.56, 0.94, 0, 0x888888);
    g.traverse((m) => {
      if (m.material && !m.material.map) {
        m.material.envMap = env;
        m.material.combine = T.MixOperation;
        m.material.reflectivity = 0.17;
      }
    });
    g.scale.set(w / 74, h / 155, d / 8);
    g.position.set((j - (arr.length - 1) / 2) * 5, (h / 155 - 1) * 3.25, 0);
  });
  g = old;
  let ry = -0.35,
    rx = -0.1;
  function paint() {
    let w = el.clientWidth || 380,
      h = el.clientHeight || 245;
    mini.setSize(w, h, false);
    cv.style.height = "100%";
    let k = Math.max(8.25, (span * h) / w);
    camera.top = k / 2;
    camera.bottom = -k / 2;
    camera.right = (k * w) / h / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    objs.forEach((o) => o.rotation.set(rx, ry, 0, "YXZ"));
    mini.render(miniScene, camera);
  }
  let at;
  cv.onpointerdown = (e) => {
    at = [e.clientX, e.clientY];
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = (e) => {
    if (!at) return;
    ry += (e.clientX - at[0]) * 0.013;
    rx = Math.min(0.68, Math.max(-0.68, rx + (e.clientY - at[1]) * 0.01));
    at = [e.clientX, e.clientY];
    paint();
  };
  cv.onlostpointercapture =
    cv.onpointercancel =
    cv.onpointerup =
      () => (at = null);
  cv.ondblclick = () => {
    rx = ry = 0;
    paint();
  };
  paint();
}
const radarFields = [
  ["Экран", "d", 8.5],
  ["Частота", "h", 165],
  ["Ёмкость", "bat", 8000],
  ["Масса", "w", 300],
  ["Зарядка", "watts", 150],
];
function radar(arr) {
  let c = $("radar"),
    w = c.clientWidth || 350,
    h = 274;
  c.width = w * 2;
  c.height = h * 2;
  let pen = c.getContext("2d");
  pen.scale(2, 2);
  let r = Math.max(55, Math.min(w / 2 - 65, 95)),
    at = (i, f) => [
      w / 2 + r * f * Math.sin((i * TAU) / 5),
      h / 2 - r * f * Math.cos((i * TAU) / 5),
    ];
  function poly(list, color, fill) {
    pen.beginPath();
    list.forEach((a) => pen.lineTo(...a));
    pen.closePath();
    pen.strokeStyle = color;
    pen.stroke();
    if (fill) {
      pen.fillStyle = color + "24";
      pen.fill();
    }
  }
  for (let k = 1; k <= 4; k++)
    poly(
      radarFields.map((a, i) => at(i, k / 4)),
      "#90969c65",
    );
  pen.textAlign = "center";
  pen.font = "12px Arial";
  pen.fillStyle = getComputedStyle(document.body).color;
  radarFields.forEach(([n, k, max], i) => {
    pen.fillText(n, ...at(i, 1.22));
  });
  arr.forEach((a, j) => {
    let points = radarFields.map(([n, k, max], i) =>
      a[k] ? at(i, Math.min(a[k] / max, 1)) : null,
    );
    pen.lineWidth = 2;
    if (points.every(Boolean)) poly(points, colors[j], true);
    points.forEach((xy, i) => {
      if (!xy) return;
      let b = points[(i + 1) % 5];
      if (b) {
        pen.beginPath();
        pen.moveTo(...xy);
        pen.lineTo(...b);
        pen.strokeStyle = colors[j];
        pen.stroke();
      }
      pen.fillStyle = colors[j];
      pen.beginPath();
      pen.arc(...xy, 3.6, 0, TAU);
      pen.fill();
    });
  });
}
function compare() {
  pairCompare();
  const a = phones[$("other").value];
  if (!a) return;
  let arr = [p, a, ...extras.filter((x) => x !== p && x !== a)];
  let tips = [...$("result").querySelectorAll("p")]
    .map((el) => el.outerHTML)
    .join("");
  $("addcompare").innerHTML =
    extras
      .map(
        (x, i) =>
          '<button onclick="extras.splice(' +
          i +
          ',1);compare()">' +
          x.n +
          " ×</button>",
      )
      .join("") +
    (arr.length < 4
      ? "<button id=pin>＋ Закрепить и добавить ещё</button>"
      : "");
  if ($("pin"))
    $("pin").onclick = () => {
      extras = [...new Set([a, ...extras])].slice(0, 2);
      $("against").value = "";
      choose(peers().find((x) => !extras.includes(x)));
      $("against").focus();
    };
  const rows = [
    ["Телефон", (x) => "<b>" + x.n + "</b>"],
    [
      "AnTuTu",
      (x) =>
        x.score ? fmt(x.score) + " · " + x.group + "<br>" + testLink(x) : "—",
    ],
    ...fields,
    ["Источник", (x) => '<a target=_blank href="' + x.url + '">Открыть ↗</a>'],
  ];
  let grid = rows
    .filter(([n, f]) => arr.some((x) => f(x) !== "—"))
    .map(
      ([n, f]) =>
        "<tr><td>" +
        n +
        "</td>" +
        arr.map((x) => "<td>" + f(x) + "</td>").join("") +
        "</tr>",
    )
    .join("");
  let modes = [
    [
      "Игры",
      "score",
      "Баллы показывают общую производительность. Стабильность кадров зависит ещё и от охлаждения.",
    ],
    [
      "Фото",
      "z",
      "Оптическое приближение помогает снимать далёкие объекты. Оно не оценивает цвет и ночную съёмку.",
    ],
    [
      "Путешествия",
      "w",
      "Более лёгкий телефон удобнее долго держать в руке. Сравни также ёмкость и зарядку.",
    ],
    [
      "Видео",
      "d",
      "Большая диагональ удобна для видео. На улице также важна яркость.",
    ],
  ];
  $("result").innerHTML =
    "<div class=legend>" +
    arr
      .map(
        (x, j) =>
          '<b style="color:' +
          colors[j] +
          '">' +
          x.n +
          (!dims(x) ? " *" : "") +
          "</b>",
      )
      .join("") +
    "</div><div class=turntable id=rig></div><p>Потяни, чтобы вращать вместе. Двойной щелчок — вид сзади. Пропорции по размерам корпуса, дизайн условный." +
    (arr.some((x) => !dims(x))
      ? " * Габариты неизвестны, корпус показан условно."
      : "") +
    "</p><div class=strip id=uses></div><div class=flash id=advice></div><div class=split><section><h3>Профиль характеристик</h3><canvas id=radar></canvas><small>Шкалы до 8,5″ · 165 Гц · 8 000 мА·ч · 300 г · 150 Вт. Пробелы — нет данных.</small></section><section><h3>Сравнение в числах</h3><select id=graph></select><div id=bars></div></section></div><div class=overflow><table class=four>" +
    grid +
    "</table></div><h3>" +
    p.n +
    " и " +
    a.n +
    "</h3>" +
    tips +
    "<small>Прочерк — нет данных. Цены указаны на старте продаж. Условия измерения яркости различаются.</small>";
  modes.forEach(([n, k, msg], i) => {
    let b = document.createElement("button");
    b.textContent = n;
    b.onclick = () => {
      Array.from($("uses").children).forEach((el) =>
        el.classList.toggle("active", el === b),
      );
      let ok =
          arr.every((x) => x[k] != null && x[k] !== 0) &&
          (k !== "score" || arr.every((x) => x.group === p.group)),
        best = arr.slice().sort((a, b) => (b[k] - a[k]) * (k === "w" ? -1 : 1));
      let t = !ok
        ? "Недостаточно сопоставимых данных."
        : best[0][k] === best.at(-1)[k]
          ? "По этому параметру равны."
          : [
              "Больше баллов у ",
              "Сильнее приближение у ",
              "Меньше масса у ",
              "Больше диагональ у ",
            ][i] +
            best
              .filter((x) => x[k] === best[0][k])
              .map((x) => x.n)
              .join(", ") +
            ".";
      $("advice").textContent = t + " " + msg;
    };
    $("uses").append(b);
  });
  $("uses").firstChild.click();
  const metrics = [
    ["AnTuTu", "score"],
    ["Экран, дюймы", "d"],
    ["Масса, г", "w"],
    ["Ёмкость, мА·ч", "bat"],
    ["Зарядка, Вт", "watts"],
    ["Geekbench 6 · одно ядро", "gb"],
    ["3DMark Extreme High", "wild"],
  ];
  metrics.forEach(([n, k]) => $("graph").add(new Option(n, k)));
  $("graph").onchange = () => {
    let k = $("graph").value,
      max = Math.max(...arr.map((x) => x[k] || 0));
    $("bars").innerHTML =
      k === "score" && !arr.every((x) => x.group === p.group && x.score)
        ? "<p>Нужны баллы одной версии AnTuTu на одной платформе. Выбери другой показатель.</p>"
        : arr
            .map(
              (x, j) =>
                "<p>" +
                x.n +
                " · " +
                (x[k] ? fmt(x[k]) : "—") +
                '</p><div class=meter><div style="width:' +
                ((x[k] || 0) / (max || 1)) * 100 +
                "%;background:" +
                colors[j] +
                '"></div></div>',
            )
            .join("");
  };
  $("graph").onchange();
  requestAnimationFrame(() => {
    if ($("modal").open && $("rig")) {
      rig("rig", arr);
      radar(arr);
    }
  });
}
