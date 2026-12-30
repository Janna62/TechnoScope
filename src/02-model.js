const T = THREE;
function makeRenderer() {
  try {
    return new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return null;
  }
}
const canvas = $("stage").querySelector("canvas"),
  renderer = makeRenderer(),
  scene = new T.Scene(),
  cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100),
  root = new T.Group();
renderer?.setPixelRatio(Math.min(devicePixelRatio, 2));
cam.position.y = -0.48;
cam.position.z = 25;
scene.add(root, new T.HemisphereLight(0xffffff, 0xbcbac0, 1.05));
for (let [x, y, z] of [
  [4, 8, 6],
  [-5, 2, -4],
]) {
  let light = new T.DirectionalLight(
    x < 0 ? 0xd4e6ff : 0xfff8ec,
    x < 0 ? 0.86 : 1.05,
  );
  light.position.set(x, y, z);
  scene.add(light);
}
let groups,
  g,
  zoom = 1,
  t = 0,
  target = 0,
  fit = 1,
  offset = new T.Vector3(),
  dirty = true;
function mesh(geo, color, x, y, z) {
  let m = new T.Mesh(
    geo,
    new T.MeshPhongMaterial({ color, shininess: 78, specular: 0x454545 }),
  );
  m.position.set(x, y, z);
  m.userData.id = groups.indexOf(g);
  g.add(m);
  return m;
}
function box(w, h, d, x, y, z, c, r = 0.04) {
  r = Math.min(r, w * 0.49, h * 0.49);
  let a = -w / 2,
    b = -h / 2,
    s = new T.Shape();
  s.moveTo(a + r, b);
  s.lineTo(-a - r, b);
  s.quadraticCurveTo(-a, b, -a, b + r);
  s.lineTo(-a, -b - r);
  s.quadraticCurveTo(-a, -b, -a - r, -b);
  s.lineTo(a + r, -b);
  s.quadraticCurveTo(a, -b, a, -b - r);
  s.lineTo(a, b + r);
  s.quadraticCurveTo(a, b, a + r, b);
  let v = Math.min(0.012, d * 0.23, r * 0.45);
  return mesh(
    new T.ExtrudeGeometry(s, {
      depth: d - 2 * v,
      bevelThickness: v,
      bevelSize: v,
      bevelSegments: 3,
      curveSegments: 8,
    }),
    c,
    x,
    y,
    z - d / 2 + v,
  );
}
function disc(r, d, x, y, z, c) {
  let m = mesh(new T.CylinderGeometry(r, r, d, 56), c, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}
function ring(r, w, x, y, z, c) {
  return mesh(new T.TorusGeometry(r, w, 10, 80), c, x, y, z);
}
function label(s, x, y, z, w, c = "white") {
  let a = document.createElement("canvas");
  a.width = 512;
  a.height = 128;
  let ctx = a.getContext("2d");
  ctx.fillStyle = c;
  ctx.font = "bold 78px Arial";
  ctx.textAlign = "center";
  ctx.fillText(s, 256, 94, 500);
  let m = mesh(new T.PlaneGeometry(w, w / 4), 0xffffff, x, y, z);
  m.material.dispose();
  m.material = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(a),
    transparent: true,
    depthWrite: false,
  });
}
let rotor = null,
  fan = false;
const standard = parts.map((a) => a.slice());
function build() {
  rotor = null;
  fan = p.n === "RedMagic 10 Pro";
  parts[7] = fan
    ? [
        "Вентилятор",
        "Лопасти гонят воздух через канал, чтобы отвести тепло от чипа. В RedMagic 10 Pro вентилятор разгоняется до 23 000 оборотов в минуту. Здесь движение замедлено.",
      ]
    : standard[7];
  parts[10] = p.extra
    ? [
        "Разъём " + (p.usb || "зарядки"),
        "Через этот разъём телефон получает питание и может обмениваться данными с компьютером." +
          (p.usb === "microUSB"
            ? " Штекер microUSB вставляется только одной стороной."
            : ""),
      ]
    : standard[10];
  parts[0] = p.extra
    ? [
        "Экран",
        "Изображение состоит из мельчайших точек — пикселей. Сенсорный слой улавливает касания." +
          (p.res ? " Разрешение этой модели — " + p.res + " пикселей." : ""),
      ]
    : standard[0];
  parts[5] = p.extra
    ? [
        "Камеры",
        "Объектив собирает свет, матрица преобразует его в сигнал. Разрешение задних камер по каталогу — " +
          p.mp.join(" + ") +
          " Мп. Размер пикселей, оптика и обработка тоже влияют на качество.",
      ]
    : standard[5];
  parts[6] = [
    standard[6][0],
    (p.bat ? "Ёмкость — " + p.bat + " мА·ч. " : "") + standard[6][1],
  ];
  Array.from($("parts").children).forEach((b, j) => {
    b.hidden = j === 7 && p.extra && !fan;
    b.innerHTML =
      "<i>" +
      String(j + 1 - (j > 7 && p.extra && !fan ? 1 : 0)).padStart(2, "0") +
      "</i>" +
      parts[j][0];
  });
  document.querySelector("#model aside small").textContent =
    "Устройство / " + (p.extra && !fan ? 11 : 12);

  root.traverse((m) => {
    if (m.material) {
      m.geometry.dispose();
      if(!m.userData.photo)m.material.map?.dispose();
      m.material.dispose();
    }
  });
  root.clear();
  root.updateMatrixWorld(true);
  groups = parts.map(() => {
    let a = new T.Group();
    root.add(a);
    return a;
  });
  let pixel = p.b === "Google",
    gal = index >= 10,
    ul = index === 12,
    metal = 0xa4a5a4,
    black = 0x171c23,
    gold = 0xc18b41,
    body = pixel ? 0x91b3d2 : gal ? 0xb7c4aa : index < 4 ? 0xc5bfb2 : 0xd8bda8,
    R = ul || p.b === "RedMagic" ? 0.12 : 0.52;
  let round =
    p.extra &&
    /Ultra|Find X|OnePlus 1[123]|Magic[4567] Pro|Vivo X[12]00/.test(p.n);
  if (p.extra)
    body = {
      Xiaomi: 0xa8c8cb,
      POCO: 0xf5c534,
      Redmi: 0x9eafee,
      Realme: 0xf4cd69,
      Honor: 0xb2c5da,
      Huawei: 0xd8c194,
      RedMagic: 0x333b46,
      Nothing: 0xe4e3de,
      OnePlus: 0x5d9287,
      OPPO: 0x8bb6ad,
      Vivo: 0x8993bc,
      iQOO: 0x4d5d80,
      Nubia: 0xb35648,
      Meizu: 0x90cce2,
      Infinix: 0x75b6a1,
      Tecno: 0xb9b4cd,
      ZTE: 0x618eaa,
    }[p.b] ?? body;
  g = groups[0];
  box(3.05, 6.45, 0.09, 0, 0, -0.19, black, R);
  box(2.91, 6.31, 0.015, 0, 0, -0.245, 0x254b66, R - 0.05);
  for (let i = 0; i < 20; i++)
    ring(
      0.26 + i * 0.057,
      0.052,
      -0.01,
      -0.22,
      -0.264,
      new T.Color().setHSL(0.53 + i * 0.006, 0.65, 0.22 + i * 0.017),
    );
  box(pixel || gal ? 0.17 : 0.87, 0.17, 0.03, 0, 2.95, -0.27, 0x08090b, 0.08);
  g = groups[1];
  box(3.1, 6.5, 0.22, 0, 0, -0.04, metal, R);
  box(2.95, 6.35, 0.03, 0, 0, 0.075, 0x36393d, R);
  for (let i of [-1, 1])
    box(0.06, 0.84, 0.12, 1.56 * i, 1 + i * 0.24, -0.04, metal);
  for (let i of [-1, 1])
    for (let j = 0; j < 5; j++)
      disc(
        0.043,
        0.04,
        i * (0.53 + j * 0.123),
        -3.252,
        -0.04,
        black,
      ).rotation.x = 0;
  g = groups[2];
  box(2.72, 1.88, 0.07, 0, 2.07, 0.13, 0x16493d, 0.24);
  box(0.59, 3.1, 0.07, 1.06, -0.31, 0.13, 0x16493d);
  for (let i = 0; i < 22; i++) {
    let x = 0.8 + (i % 5) * 0.106;
    box(0.02, 2.85, 0.01, x, -0.34, 0.176, gold);
    box(
      0.076,
      0.12,
      0.05,
      x,
      1 - (i % 11) * 0.25,
      0.207,
      i % 3 ? metal : black,
    );
  }
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 3; j++)
      box(
        0.083,
        0.095,
        0.055,
        0.22 + i * 0.122,
        2.6 + j * 0.13,
        0.2,
        (i + j) % 3 ? gold : black,
      );
  g = groups[3];
  box(0.95, 0.94, 0.11, 0.76, 2, 0.23, metal);
  box(0.84, 0.83, 0.04, 0.76, 2, 0.302, black);
  label(p.c.split(" ")[0], 0.76, 2, 0.33, 0.76);
  g = groups[4];
  box(0.5, 0.67, 0.09, -0.08, 1.44, 0.225, black);
  label("NAND", -0.08, 1.44, 0.28, 0.48);
  g = groups[5];
  let coords = pixel
    ? [
        [-0.95, 2.14],
        [-0.26, 2.14],
        [0.5, 2.14],
      ]
    : gal
      ? [
          [-0.98, 2.6],
          [-0.98, 1.84],
          [-0.98, 1.08],
          [-0.27, 2.58],
        ]
      : [
          [-0.96, 2.6],
          [index >= 4 && !p.z ? -0.96 : p.z ? -0.96 : -0.25, 1.79],
          [-0.23, 2.2],
        ];
  if (round)
    coords = [
      [-0.42, 2.49],
      [0.42, 2.49],
      [-0.42, 1.73],
      [0.42, 1.73],
    ];
  else if (!pixel && p.extra && p.b !== "RedMagic")
    coords = [
      [-0.99, 2.58],
      [-0.99, 1.85],
      [-0.27, 2.58],
      [-0.27, 1.85],
    ];
  for (let [x, y] of coords.slice(
    0,
    p.extra ? p.mp.length : ul ? 4 : p.z ? 3 : 2,
  )) {
    let r = pixel ? 0.29 : gal ? 0.31 : 0.365;
    disc(r, 0.25, x, y, 0.4, metal);
    disc(r - 0.03, 0.04, x, y, 0.54, black);
    ring(r - 0.05, 0.012, x, y, 0.563, metal);
    disc(0.196, 0.025, x, y, 0.57, 0x101423);
    ring(0.13, 0.016, x, y, 0.585, 0x314361);
    disc(0.09, 0.01, x, y, 0.59, 0x080916);
    disc(0.035, 0.012, x - 0.057, y + 0.06, 0.6, 0x7588ae);
  }
  disc(
    0.105,
    0.08,
    p.extra ? 1.12 : pixel ? 1 : gal ? -0.29 : -0.2,
    pixel ? 2.12 : gal ? 2 : 2.77,
    0.43,
    0xffedbf,
  );
  g = groups[6];
  box(2.02, 3.49, 0.15, -0.34, -0.68, 0.18, 0x23262a, 0.15);
  box(1.9, 3.36, 0.025, -0.34, -0.68, 0.263, 0x303338, 0.12);
  label(p.bat ? String(p.bat) + " mAh" : "Li-ion", -0.35, -1.84, 0.284, 0.91);
  label("+   −", -0.4, 0.72, 0.284, 0.75);
  box(0.33, 0.64, 0.03, 0.4, 1, 0.28, 0xb96223);
  g = groups[7];
  if (fan) {
    ring(0.51, 0.055, 0.48, 0.49, 0.38, black);
    ring(0.46, 0.018, 0.48, 0.49, 0.41, 0x24d5e3);
    rotor = new T.Group();
    rotor.position.set(0.48, 0.49, 0.38);
    g.add(rotor);
    let holder = g;
    g = rotor;
    disc(0.145, 0.09, 0, 0, 0, metal);
    for (let i = 0; i < 15; i++) {
      let a = (i * Math.PI * 2) / 15;
      box(
        0.308,
        0.063,
        0.05,
        0.29 * Math.cos(a),
        0.29 * Math.sin(a),
        0,
        0x347996,
        0.024,
      ).rotation.z = a + 0.28;
    }
    g = holder;
  } else if (!p.extra) {
    for (let i = 0; i < 14; i++)
      ring(
        0.67 + i * 0.022,
        0.011,
        0,
        -0.33,
        0.317,
        i % 2 ? 0xe78039 : 0xbb5320,
      );
    box(0.13, 0.5, 0.02, 0.83, 0.39, 0.313, 0xae5218);
  }
  g = groups[8];
  box(1.08, 0.45, 0.15, -0.8, -2.77, 0.18, metal);
  box(0.96, 0.38, 0.03, -0.8, -2.77, 0.27, black);
  label("HAPTIC", -0.8, -2.77, 0.29, 0.77);
  g = groups[9];
  box(1, 0.5, 0.17, 0.85, -2.75, 0.18, black);
  for (let i = 0; i < 7; i++)
    box(0.04, 0.26, 0.018, 0.52 + i * 0.11, -2.75, 0.276, metal);
  g = groups[10];
  box(0.49, 0.49, 0.19, 0, -3.03, 0.025, metal);
  box(0.4, 0.02, 0.124, 0, -3.29, 0.025, black);
  box(0.29, 0.02, 0.024, 0, -3.305, 0.025, gold);
  g = groups[11];
  box(3.04, 6.42, 0.064, 0, 0, 0.38, body, R);
  if (round) {
    disc(1, 0.08, 0, 2.11, 0.45, black);
    ring(0.99, 0.03, 0, 2.11, 0.49, metal);
  } else if (!pixel && p.extra && p.b !== "RedMagic")
    box(
      p.mp.length > 2 ? 1.51 : 0.78,
      1.55,
      0.052,
      p.mp.length > 2 ? -0.63 : -0.99,
      2.21,
      0.444,
      0x34373b,
      0.19,
    );
  else if (pixel) box(3.05, 0.83, 0.09, 0, 2.14, 0.449, metal, 0.1);
  else if (!gal)
    box(
      index >= 4 && !p.z ? 0.84 : 1.67,
      1.68,
      0.06,
      index >= 4 && !p.z ? -0.96 : -0.59,
      2.2,
      0.44,
      body,
      0.32,
    );
  label(
    p.b.toUpperCase(),
    0,
    -0.21,
    0.42,
    1.1,
    p.b === "RedMagic" ? "white" : "#33383b",
  );
  if(isPro())proExterior();
  else if(surfaces[p.n])buildSurfaces(surfaces[p.n]);
  for (let a of groups) {
    let center = new T.Box3().setFromObject(a).getCenter(new T.Vector3());
    a.userData.center = center;
    a.userData.size = new T.Box3().setFromObject(a).getSize(new T.Vector3());
  }
}
function resize() {
  let w = canvas.parentNode.clientWidth,
    h = canvas.parentNode.clientHeight;
  if (!renderer || !w || !h) return;
  renderer.setSize(w, h, false);
  let k = Math.max((8.95 * h) / Math.max(210, h - 102), (7.85 * h) / w);
  cam.top = k / 2;
  cam.bottom = -k / 2;
  cam.right = (k * w) / h / 2;
  cam.left = -cam.right;
  dirty = true;
}
new ResizeObserver(resize).observe(canvas.parentNode);
function reset() {
  lab.smooth = null;
  cam.position.x = 0;
  cam.position.y = -0.48;
  root.rotation.set(-0.18, solo ? -0.38 : paired ? -0.89 : -0.62, -0.1, "YXZ");
  zoom = 1;
  dirty = true;
}
function select(i) {
  if (!lab.step) stopDemo();
  selected = i;
  $("state").textContent = solo ? "Деталь" : "3D";
  let a = groups[i];
  $("num").textContent =
    "Деталь / " +
    String(i + 1 - (i > 7 && p.extra && !fan ? 1 : 0)).padStart(2, "0");
  $("part").textContent = parts[i][0];
  $("info").textContent =
    (i === 3 ? p.c + ". " : "") +
    parts[i][1] +
    (i === 5 && p.z ? " Есть телеобъектив с увеличением " + p.z + "×." : "");
  $("solo").textContent = solo
    ? "← Вернуть телефон"
    : "Рассмотреть отдельно ↗";
  Array.from($("parts").children).forEach((b, j) =>
    b.classList.toggle("chosen", j === i),
  );
  if (solo) {
    offset.copy(a.userData.center);
    let size = a.userData.size;
    fit = Math.min(5 / size.x, 6 / size.y, 5 / size.z);
    reset();
  } else {
    offset.set(0, 0, 0);
    fit = 1;
  }
  groups.forEach((a, j) =>
    a.children.forEach((m) =>
      m.material?.emissive?.setHex(i === j && !solo ? 0x250c01 : 0),
    ),
  );
  dirty = true;
}
function mode(n) {
  if (!lab.step) stopDemo();
  if (solo) {
    solo = false;
    reset();
    select(selected);
  }
  target = n / 100;
  $("slider").value = n;
  $("pct").textContent = n + "%";
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("active", n === [0, 50, 100][i]));
  dirty = true;
}
parts.forEach(([s], i) => {
  let b = document.createElement("button");
  b.innerHTML = "<i>" + String(i + 1).padStart(2, "0") + "</i>" + s;
  b.onclick = () => {
    if (!solo) {
      mode(i === 11 ? 0 : i === 0 || i === 1 ? 100 : 50);
      reset();
      if (i === 0) root.rotation.y = 2.7;
    }
    select(i);
  };
  $("parts").append(b);
});
$("solo").onclick = () => {
  solo = !solo;
  reset();
  select(selected);
};
$("slider").oninput = (e) => mode(+e.target.value);
document.querySelectorAll("nav button").forEach(
  (b, i) =>
    (b.onclick = () => {
      mode(i * 50);
      reset();
    }),
);
function draw() {
  requestAnimationFrame(draw);
  if (rotor && !$("model").hidden && (!solo || selected === 7) && t > 0.05) {
    rotor.rotation.z = -performance.now() * 0.002;
    dirty = true;
  }
  if ($("model").hidden) return;
  if (!dirty && t === target && !lab.auto && !lab.demo && !lab.smooth) return;
  dirty = false;
  t += (target - t) * 0.14;
  if (Math.abs(target - t) < 0.002) t = target;
  let z = [-3.3, -1.95, -1.1, 0.55, 0.45, 1.4, 0, 1.64, 0.22, 0.33, 0.6, 3.3];
  groups.forEach((a, i) => {
    a.visible = solo ? i === selected : !(i === 11 && t > 0.28 && t < 0.72);
    a.position.copy(offset).negate();
    if (!solo) a.position.z = z[i] * t;
  });
  groups[11].children.forEach((m) => {
    if (!m.material.map && !hasExterior()) {
      m.material.transparent = true;
      m.material.opacity = !solo && t > 0.7 ? 0.44 : 1;
    }
  });
  const pairScale = positionPair();
  cam.zoom = zoom * fit * pairScale * (solo || handset.visible ? 1 : 1 - 0.16 * Math.max(0, 2 * t - 1));
  cam.updateProjectionMatrix();
  $("level").textContent = Math.round(zoom * 100) + "%";
  renderLab();
}
