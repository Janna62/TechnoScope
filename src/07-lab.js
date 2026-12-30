const lab = {
  step: false,
  demo: 0,
  auto: false,
  cut: false,
  xray: false,
  free: false,
  ruler: false,
  moved: [],
  smooth: null,
};
const clip = new T.Plane(new T.Vector3(-1, 0, 0), 0);
const TAU = Math.PI * 2,
  ink = $("ink"),
  ctx = ink.getContext("2d"),
  view = $("stage");
const runs = [
  ["Как это работает?", [], []],
  [
    "Зарядка",
    [10, 2, 6],
    [
      "От зарядного устройства напряжение подаётся на контакты разъёма.",
      "Контроллер на плате регулирует ток и следит за температурой.",
      "Энергия запасается в аккумуляторе за счёт химических реакций.",
    ],
  ],
  [
    "Фотография",
    [5, 3, 4, 0],
    [
      "Объектив собирает свет. Матрица превращает его в электрические сигналы.",
      "Обработчик изображения в чипе уменьшает шум и собирает снимок.",
      "Файл сохраняется во флеш-памяти.",
      "Пиксели экрана показывают фотографию.",
    ],
  ],
  [
    "Игра",
    [6, 4, 3, 0],
    [
      "Аккумулятор питает электронику.",
      "Из хранилища данные игры попадают в оперативную память.",
      "CPU рассчитывает движение, а GPU создаёт кадр.",
      "Экран обновляет изображение. Чем стабильнее темп кадров, тем плавнее движение.",
    ],
  ],
  [
    "Нагрев",
    [3, 2, 1],
    [
      "Под нагрузкой чип выделяет тепло. Оранжевые участки показывают условные горячие зоны.",
      "Тепло распространяется через плату и теплоотвод. Цвет не соответствует измеренным градусам.",
      "Корпус отдаёт тепло воздуху. Если чип перегревается, телефон снижает частоту.",
    ],
  ],
  [
    "Звук",
    [4, 3, 9],
    [
      "Звуковой файл хранится в памяти.",
      "Чип декодирует звук, а усилитель подаёт сигнал на динамик.",
      "Мембрана колеблется и создаёт волны давления в воздухе. Движение замедлено.",
    ],
  ],
  [
    "Wi-Fi",
    [1, 2, 3],
    [
      "Антенна у края корпуса принимает радиоволны от роутера.",
      "Радиомодуль на плате восстанавливает цифровые данные.",
      "Процессор передаёт данные приложению, например браузеру.",
    ],
  ],
  [
    "5G",
    [3, 2, 1],
    [
      "Приложение готовит данные для отправки.",
      "Модем превращает данные в радиосигнал.",
      "Антенна передаёт сигнал базовой станции. Для работы нужна поддержка 5G.",
    ],
  ],
  [
    "Беспроводная зарядка",
    [7, 2, 6],
    [
      "Переменное магнитное поле подставки создаёт напряжение в катушке.",
      "Электроника выпрямляет ток и управляет зарядом.",
      "Аккумулятор получает энергию. Часть энергии рассеивается как тепло.",
    ],
  ],
];
let env;
function studioLight() {
  const faces = Array.from({ length: 6 }, (_, i) => {
    let el = document.createElement("canvas");
    el.width = el.height = 256;
    let c = el.getContext("2d"),
      a = c.createLinearGradient(0, 0, i % 2 ? 256 : 40, 256);
    [
      "#344257",
      "#9baabf",
      "#fcffff",
      "#626973",
      "#151c23",
      "#717b85",
      "#f4f8fa",
    ].forEach((v, k) =>
      a.addColorStop([0, 0.24, 0.28, 0.32, 0.54, 0.8, 1][k], v),
    );
    c.fillStyle = a;
    c.fillRect(0, 0, 256, 256);
    return el;
  });
  env = new T.CubeTexture(faces);
  env.needsUpdate = true;
}
function finishModel() {
  if (!env) studioLight();
  g = groups[1];
  for (let y of [-2.98, 2.98])
    for (let x of [-1.27, 1.27]) {
      disc(0.058, 0.021, x, y, 0.105, 0x919ca4);
      box(0.075, 0.012, 0.007, x, y, 0.119, 0x161b22, 0.003);
    }
  g = groups[2];
  for (let j = 0; j < 10; j++) {
    box(0.026, 0.31, 0.012, 0.28 + j * 0.082, 1.25, 0.186, 0xb78441, 0.002);
    box(0.046, 0.07, 0.018, 0.28 + j * 0.082, 1.15, 0.201, 0xd5ad68, 0.003);
  }
  for (let j = 0; j < 6; j++) {
    const y = 2.35 - j * 0.14;
    box(0.44, 0.035, 0.01, -0.04, y, 0.177, 0xc69859, 0.004);
    disc(0.032, 0.015, 0.2, y, 0.182, 0xe4be85);
  }
  g = groups[6];
  label("Li-ion", -0.37, -1.45, 0.287, 1.3);
  for (let side of [-1, 1])
    box(0.024, 2.98, 0.014, -0.34 + 0.92 * side, -0.68, 0.279, 0x61676b, 0.006);
  g = groups[6];
  for (let j = 0; j < 4; j++)
    box(
      0.65 - 0.07 * j,
      0.012,
      0.008,
      -0.36,
      -2 - j * 0.06,
      0.277,
      0x777d81,
      0.003,
    );
  groups.forEach((a, i) =>
    a.traverse((m) => {
      if (!m.material) return;
      m.userData.id = i;
      const q = m.material;
      m.userData.base = q.color.getHex();
      if (!q.map) {
        q.envMap = env;
        q.combine = T.MixOperation;
        q.reflectivity = [1, 5, 8, 10].includes(i)
          ? 0.24
          : i === 11
            ? 0.15
            : 0.045;
        q.shininess = 76;
        q.side = T.DoubleSide;
      }
    }),
  );
  $("paint").value = "#" + groups[11].children[0].material.color.getHexString();
  $("ruler").disabled = !dims(p);
  $("ruler").title = dims(p)
    ? "Размеры корпуса"
    : "Габариты не указаны в каталоге";
  $("demo").options[7].disabled = !p.five;
  $("demo").options[8].disabled = !!p.extra;
}
function dims(a) {
  let q = (a.dim || "").split(" x ").map(Number);
  return q.length === 3 && q.every((v) => v > 0 && v < 350) ? q : null;
}
function markTools() {
  for (let n of ["auto", "xray", "free", "cut", "ruler"])
    $(n === "auto" ? "rotate" : n).classList.toggle("active", !!lab[n]);
}
function cleanScene() {
  stopDemo();
  Object.assign(lab, {
    layers: false,
    removed: [],
    step: false,
    xray: false,
    free: false,
    cut: false,
    auto: false,
    ruler: false,
    smooth: null,
    moved: Array.from({ length: 12 }, () => new T.Vector3()),
  });
  $("panelTip").hidden = true;
  markTools();
  if (renderer) renderer.clippingPlanes = [];
}
function stopDemo() {
  lab.demo = 0;
  $("demo").value = 0;
  $("guide").hidden = true;
  lab.last = -1;
  dirty = true;
}
function startDemo(n) {
  stopDemo();
  if (!n) return;
  lab.step = true;
  cleanScene();
  lab.step = true;
  mode(50);
  reset();
  lab.demo = n;
  lab.started = performance.now();
  lab.last = -1;
  $("demo").value = n;
  $("model").classList.remove("right");
  $("guide").hidden = false;
  lab.sequence = runs[n][1].slice();
  lab.words = runs[n][2].slice();
  if (n === 4 && fan) {
    lab.sequence.splice(2, 0, 7);
    lab.words.splice(
      2,
      0,
      "Вентилятор гонит воздух через канал, ускоряя отвод тепла.",
    );
  }
  lab.step = false;
}
function demoTick() {
  let elapsed = (performance.now() - lab.started) / 5200;
  let j = Math.floor(elapsed) % lab.sequence.length;
  lab.phase = elapsed % 1;
  if (lab.last !== j) {
    lab.last = j;
    lab.step = true;
    select(lab.sequence[j]);
    lab.step = false;
    $("guide").innerHTML =
      "<small>Симуляция · " +
      (j + 1) +
      " / " +
      lab.sequence.length +
      "</small><p>" +
      lab.words[j] +
      '</p><div class=strip><button onclick="tell(lab.words[lab.last],true)">▷ Слушать</button><button onclick="lab.started-=5200">Далее →</button><button onclick="stopDemo()">Стоп</button></div>';
    document.querySelector("#model article").scrollTop = 0;
  }
}
function hitPart() {
  let hit = ray
    .intersectObjects(
      groups.filter((a) => a.visible && !(lab.xray && a === groups[11])).concat(handset.visible ? [handset] : []),
      true,
    )
    .find((h) => !lab.cut || clip.distanceToPoint(h.point) >= 0);
  return hit?.object;
}
function point(v) {
  let b = v.clone().project(cam);
  return [
    ((b.x + 1) * view.clientWidth) / 2,
    ((1 - b.y) * view.clientHeight) / 2,
  ];
}
function anchor(i) {
  return point(groups[i].localToWorld(groups[i].userData.center.clone()));
}
function line(a, b, c, w = 1) {
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.stroke();
}
function dot(a, r, c) {
  ctx.beginPath();
  ctx.arc(...a, r, 0, TAU);
  ctx.fillStyle = c;
  ctx.fill();
}
function overlay() {
  let w = view.clientWidth,
    h = view.clientHeight,
    s = Math.min(devicePixelRatio, 2);
  if (ink.width !== Math.round(w * s) || ink.height !== Math.round(h * s)) {
    ink.width = Math.round(w * s);
    ink.height = Math.round(h * s);
  }
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (view.classList.contains("clean")) return;
  const night = document.body.classList.contains("night"),
    fg = night ? "#f4f2ed" : "#272c30",
    paper = night ? "#242a2fef" : "#ffffffef",
    orange = night ? "#ff9763" : "#ea5315";
  function tag(text, x, y, color = fg) {
    ctx.font = "600 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let bw = ctx.measureText(text).width + 20;
    x = Math.min(w - bw / 2 - 4, Math.max(bw / 2 + 4, x));
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, y - 13, bw, 26, 8);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.strokeStyle = "#94969750";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    return x;
  }
  if (lab.ruler && dims(p)) {
    let [height, width, thick] = dims(p);
    const spot = (x, y) => point(root.localToWorld(new T.Vector3(x, y, 0)));
    for (let [a, b, v] of [
      [spot(-1.84, -3.24), spot(-1.84, 3.24), height],
      [spot(-1.55, 3.47), spot(1.55, 3.47), width],
    ]) {
      line(a, b, orange, 1.4);
      dot(a, 3, orange);
      dot(b, 3, orange);
      tag(v + " мм", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    tag("Толщина " + thick + " мм", w / 2, h - 122);
    return;
  }
  if (lab.demo) {
    let f = lab.phase,
      arr = lab.sequence,
      i = lab.last,
      a = anchor(arr[i]),
      b = anchor(arr[Math.min(i + 1, arr.length - 1)]);
    if (lab.demo === 4) {
      arr.slice(0, i + 1).forEach((id, j) => {
        let [x, y] = anchor(id),
          r = 42 + 22 * (arr.length - j) + 10 * Math.sin(6 * f),
          grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, "#ff4127c0");
        grad.addColorStop(0.55, "#ff903e6a");
        grad.addColorStop(1, "#f7cf3600");
        dot([x, y], r, grad);
      });
    } else {
      if (lab.demo === 2 && i === 0) {
        for (let t = -1; t <= 1; t++)
          line([a[0] - 90, a[1] + t * 54], a, "#ffc12a", 2);
      }
      if (i < arr.length - 1) {
        line(a, b, "#ed6d2699", 2);
        for (let n = 0; n < 6; n++) {
          let k = (f * 2 + n / 6) % 1;
          dot(
            [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
            3.6,
            "#ffb730",
          );
        }
      }
      if ([5, 6, 7, 8].includes(lab.demo)) {
        let [x, y] = anchor(lab.demo === 5 ? 9 : lab.demo === 8 ? 7 : 1);
        for (let k = 0; k < 4; k++) {
          let r = (k / 4 + f * 2) % 1;
          ctx.beginPath();
          ctx.arc(x, y, 15 + r * 95, 0, TAU);
          ctx.strokeStyle = "rgba(33,164,240," + (1 - r) + ")";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }
  }
  if (
    !solo &&
    groups[selected].visible &&
    !(selected === 6 && t < 0.25) &&
    !lab.cut
  ) {
    let a = anchor(selected),
      dir = a[0] < w * 0.49 ? -1 : 1;
    if (a[1] < 60 || a[1] > h - 110 || a[0] < 0 || a[0] > w) return;
    let x = dir > 0 ? w - 118 : 91,
      y = Math.max(96, Math.min(h - 137, a[1] - 46));
    if (w < 480) {
      x = dir > 0 ? w - 97 : 79;
      y = Math.min(h - 136, Math.max(125, a[1] + 58));
    }
    let b = [(a[0] + x) / 2, y];
    line(a, b, orange, 1.4);
    line(b, [x, y], orange, 1.4);
    dot(a, 5, "#fff");
    dot(a, 3, orange);
    tag(parts[selected][0], x, y, orange);
  }
}
function renderLab() {
  if (lab.auto) root.rotation.y += 0.008;
  if (lab.smooth) {
    root.quaternion.slerp(lab.smooth, 0.18);
    if (root.quaternion.angleTo(lab.smooth) < 0.003) lab.smooth = null;
  }
  if (lab.demo) demoTick();
  if (lab.cut) {
    clip.normal.set(-1, 0, 0).applyQuaternion(root.quaternion);
    clip.constant = lab.slice;
  }
  groups.forEach((a, i) => {
    if (lab.layers && !solo) a.visible = !lab.removed.includes(i);
    if (!solo) a.position.add(lab.moved[i]);
    if (lab.xray && !solo && i === 11) a.visible = true;
    if (lab.demo === 5 && i === 9)
      a.position.z += Math.sin(performance.now() * 0.024) * 0.09;
    a.traverse((m) => {
      let q = m.material;
      if (!q) return;
      if(i===11 && q.map && !m.userData.photo) m.visible=solo || t<.7;
      let translucent =
        !solo &&
        ((lab.xray && [0, 1, 11].includes(i)) || (i === 11 && t > 0.7 && (!hasExterior() || m.userData.photo)));
      let opacity = translucent ? (lab.xray ? 0.14 : 0.4) : 1;
      if (!q.map || m.userData.photo) {
        q.opacity = opacity;
        q.transparent = translucent;
        q.depthWrite = !translucent;
      }
      if (q.emissive)
        q.emissive.setHex(
          !solo && i === selected ? (lab.demo ? 0x984015 : 0x321509) : 0,
        );
    });
  });
  positionPair();
  renderer.render(scene, cam);
  overlay();
}
function toggleClean() {
  if ($("model").hidden) return;
  let v = !view.classList.contains("clean");
  full(v);
  view.classList.toggle("clean", v);
  $("clean").textContent = v ? "Вернуть" : "Скрыть";
  dirty = true;
}
function labInit() {
  $("parts").addEventListener(
    "click",
    () => {
      if (lab.layers || lab.ruler || lab.cut) cleanScene();
    },
    true,
  );
  $("demo").onchange = (e) => startDemo(+e.target.value);
  runs.forEach((a, i) => $("demo").add(new Option(a[0], i)));
  $("theme").onclick = () => {
    document.body.classList.toggle("night");
    $("theme").textContent = document.body.classList.contains("night")
      ? "☀"
      : "☾";
    save("theme", document.body.classList.contains("night"));
    dirty = true;
  };
  if (getSaved("theme", false)) $("theme").click();
  $("leftPanel").onclick = () => $("model").classList.toggle("left");
  $("rightPanel").onclick = () => $("model").classList.toggle("right");
  $("clean").onclick = toggleClean;
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && view.classList.contains("clean")) {
      view.classList.remove("clean");
      $("clean").textContent = "Скрыть";
      dirty = true;
    }
  });
  $("paint").oninput = (e) => {
    if (solo) $("solo").click();
    if (!paired) mode(0);
    if(hasExterior()) return;
    groups[11].children[0].material.color.set(e.target.value);
    reset();
  };
  $("cube").onclick = () => ($("faces").hidden = !$("faces").hidden);
  [
    ["Спереди", 0, Math.PI],
    ["Сзади", 0, 0],
    ["Слева", 0, Math.PI / 2],
    ["Справа", 0, -Math.PI / 2],
    ["Сверху", Math.PI / 2, 0],
    ["Снизу", -Math.PI / 2, 0],
  ].forEach(([n, x, y]) => {
    let b = document.createElement("button");
    b.textContent = n;
    b.onclick = () => {
      lab.auto = false;
      markTools();
      lab.smooth = new T.Quaternion().setFromEuler(new T.Euler(x, y, 0));
      $("faces").hidden = true;
      dirty = true;
    };
    $("faces").append(b);
  });
  $("rotate").onclick = () => {
    lab.smooth = null;
    lab.auto = !lab.auto;
    markTools();
    dirty = true;
  };
  for (let k of ["xray", "cut", "free", "ruler"])
    $(k).onclick = () => {
      let on = !lab[k];
      cleanScene();
      if (solo) $("solo").click();
      lab[k] = on;
      reset();
      mode(on && k !== "free" ? 0 : 50);
      if (on && k === "free") mode(100);
      if (on && k === "ruler") root.rotation.set(0, 0, 0);
      if (on && k === "cut") {
        lab.slice = 0;
        renderer.clippingPlanes = [clip];
      }
      if (on && k !== "xray") {
        $("panelTip").hidden = false;
        $("panelTip").innerHTML =
          k === "free"
            ? "Тяни детали. Повторное нажатие вернёт их."
            : k === "cut"
              ? 'Плоскость разреза<input type=range min="-155" max="155" value="0" aria-label="Сечение" oninput="lab.slice=this.value/100;dirty=true">'
              : "Паспортные размеры корпуса";
      }
      markTools();
      dirty = true;
    };
  let layers = [0, 11, 5, 7, 3, 4, 6, 8, 9, 10, 2, 1],
    pos = 0;
  function layer(n) {
    if (!lab.layers) {
      cleanScene();
      mode(100);
      reset();
      lab.layers = true;
      pos = 0;
    }
    let arr = layers.filter((i) => groups[i].children.length);
    pos = Math.min(arr.length, Math.max(0, pos + n));
    lab.removed = arr.slice(0, pos);
    if (pos) {
      select(arr[pos - 1]);
      lab.removed = arr.slice(0, pos);
    } else {
      cleanScene();
      mode(50);
    }
    if (pos) {
      $("panelTip").hidden = false;
      $("panelTip").innerHTML =
        "Снято " +
        pos +
        " из " +
        arr.length +
        " · " +
        parts[arr[pos - 1]][0] +
        ' <button onclick="cleanScene();mode(50)">Вернуть всё</button>';
    }
    dirty = true;
  }
  $("layerBack").onclick = () => layer(-1);
  $("layerNext").onclick = () => layer(1);
  let dragPiece;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!lab.free || space || solo || e.button !== 0 || moveOnly) return;
      let rect = canvas.getBoundingClientRect();
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - rect.left)) / rect.width - 1,
          y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
        },
        cam,
      );
      let m = hitPart();
      if (!m) return;
      e.stopImmediatePropagation();
      canvas.setPointerCapture(e.pointerId);
      select(m.userData.id);
      dragPiece = [e.pointerId, e.clientX, e.clientY, selected];
    },
    true,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!dragPiece || dragPiece[0] !== e.pointerId) return;
      let [, x, y, i] = dragPiece,
        delta = new T.Vector3(e.clientX - x, y - e.clientY, 0)
          .multiplyScalar((cam.top * 2) / (cam.zoom * canvas.clientHeight))
          .applyQuaternion(root.quaternion.clone().invert());
      lab.moved[i].add(delta);
      dragPiece = [e.pointerId, e.clientX, e.clientY, i];
      dirty = true;
    },
    true,
  );
  for (let e of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(e, () => (dragPiece = null), true);
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.addEventListener("click", () => cleanScene(), true));
  $("slider").addEventListener(
    "input",
    () => {
      if (lab.layers || lab.ruler) cleanScene();
    },
    true,
  );
  zero.addEventListener(
    "click",
    () => {
      cleanScene();
      if (!solo) mode(50);
    },
    true,
  );
}
