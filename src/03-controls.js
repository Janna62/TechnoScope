let space = false,
  moveOnly = false,
  photo,
  ray = new T.Raycaster();
function changeTool(v) {
  moveOnly = v;
  $("spin").classList.toggle("active", !v);
  $("hand").classList.toggle("active", v);
  canvas.style.cursor = v || space ? "grab" : "move";
}
$("spin").onclick = () => changeTool(false);
$("hand").onclick = () => changeTool(true);
function full(v) {
  $("stage").classList.toggle("full", v);
  document.body.style.overflow = v ? "hidden" : "";
  $("full").textContent = v ? "✕" : "⛶";
  $("full").title = v ? "Свернуть" : "На весь экран";
  resize();
}
$("full").onclick = () => full(!$("stage").classList.contains("full"));
function attach(el, is3) {
  let x = 0,
    y = 0,
    k = 1,
    points = new Map(),
    drag = null,
    previous = 1;
  const mid = () => {
    let [a, b] = points.values();
    return [
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      Math.hypot(a.x - b.x, a.y - b.y) || 1,
    ];
  };
  function paint() {
    if (is3) {
      dirty = true;
      return;
    }
    let img = el.querySelector("img");
    if (img)
      img.style.transform =
        "translate(" + x + "px," + y + "px) scale(" + k + ")";
    $("photoTools").querySelector("output").textContent =
      Math.round(k * 100) + "%";
  }
  function shift(dx, dy) {
    if (is3) {
      let unit =
        (cam.top * 2) /
        (el.clientHeight *
          cam.zoom);
      cam.position.x -= dx * unit;
      cam.position.y += dy * unit;
    } else {
      x += dx;
      y += dy;
    }
    paint();
  }
  function scale(f, cx, cy) {
    let r = el.getBoundingClientRect(),
      a = cx == null ? 0 : cx - r.left - r.width / 2,
      b = cy == null ? 0 : cy - r.top - r.height / 2;
    let old = is3 ? zoom : k,
      next = Math.min(16, Math.max(0.2, old * f));
    if (is3) zoom = next;
    else {
      k = next;
      x *= next / old;
      y *= next / old;
    }
    shift(a * (1 - next / old), b * (1 - next / old));
  }
  function home() {
    if (is3) reset();
    else {
      x = y = 0;
      k = 1;
      paint();
    }
  }
  el.onpointerdown = (e) => {
    if (e.button === 2) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    if (is3) {
      lab.auto = false;
      lab.smooth = null;
      markTools();
    }
    points.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag = {
      pan: !is3 || moveOnly || space || e.button === 1 || e.shiftKey,
      d: points.size > 1 ? 100 : 0,
    };
    el.style.cursor = "grabbing";
  };
  el.onpointermove = (e) => {
    let a = points.get(e.pointerId);
    if (!a || !drag) return;
    let before = points.size > 1 ? mid() : null,
      dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    a.x = e.clientX;
    a.y = e.clientY;
    drag.d += Math.abs(dx) + Math.abs(dy);
    if (before) {
      let after = mid();
      scale(after[2] / before[2], before[0], before[1]);
      shift(after[0] - before[0], after[1] - before[1]);
      drag.pan = true;
    } else if (drag.pan || space) shift(dx, dy);
    else {
      root.rotation.y += dx * 0.012;
      root.rotation.x += dy * 0.012;
      dirty = true;
    }
  };
  el.onpointerup =
    el.onpointercancel =
    el.onlostpointercapture =
      (e) => {
        if (!points.delete(e.pointerId) || points.size) return;
        if (
          is3 &&
          drag &&
          !drag.pan &&
          drag.d < 5 &&
          !solo &&
          e.type === "pointerup"
        ) {
          let r = canvas.getBoundingClientRect();
          ray.setFromCamera(
            {
              x: (2 * (e.clientX - r.left)) / r.width - 1,
              y: 1 - (2 * (e.clientY - r.top)) / r.height,
            },
            cam,
          );
          let hit = hitPart();
          if (hit) select(hit.userData.id);
        }
        drag = null;
        el.style.cursor = is3 && !moveOnly && !space ? "move" : "grab";
      };
  el.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      let u = e.deltaMode ? 16 : 1;
      if (!e.ctrlKey && !e.metaKey && (e.shiftKey || Math.abs(e.deltaX) > 0)) {
        shift(
          -(e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * u,
          e.shiftKey ? 0 : -e.deltaY * u,
        );
      } else
        scale(
          Math.exp(-e.deltaY * u * (e.ctrlKey ? 0.01 : 0.002)),
          e.clientX,
          e.clientY,
        );
    },
    { passive: false },
  );
  el.ondblclick = (e) => scale(e.shiftKey ? 0.5 : 2, e.clientX, e.clientY);
  el.addEventListener("gesturestart", (e) => {
    e.preventDefault();
    previous = 1;
  });
  el.addEventListener("gesturechange", (e) => {
    e.preventDefault();
    if (points.size < 2) scale(e.scale / previous, e.clientX, e.clientY);
    previous = e.scale;
  });
  return { scale, home };
}
let viewer = attach(canvas, true);
let [plus, minus, zero] = document.querySelectorAll("#zoom button:not(#full)");
plus.onclick = () => viewer.scale(1.25);
minus.onclick = () => viewer.scale(0.8);
zero.onclick = reset;
document.addEventListener("keydown", (e) => {
  if (
    $("studio").open ||
    $("library").open ||
    $("modal").open ||
    e.target.matches("input,select") ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  let current = $("model").hidden ? photo : viewer;
  if (e.key === "Escape") full(false);
  if (!current) return;
  if (e.code === "Space") {
    e.preventDefault();
    space = true;
    changeTool(moveOnly);
  }
  if (e.key === "0") current.home();
  if (["+", "=", "-"].includes(e.key))
    current.scale(e.key === "-" ? 0.8 : 1.25);
  if (e.key === "h" || e.key === "р") toggleClean();
  if (e.key === "v" || e.key === "м") changeTool(false);
});
function release() {
  space = false;
  changeTool(moveOnly);
}
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") release();
});
window.addEventListener("blur", release);
$("details").onclick = () => {
  stopDemo();
  $("model").hidden = true;
  $("display").hidden = false;
  $("show3").classList.remove("active");
  $("show2").classList.remove("active");
  $("details").classList.add("active");
  $("note").textContent = "Значения могут зависеть от региона";
  $("display").hidden = true;
  $("sheet").hidden = false;
  $("sheet").innerHTML =
    "<div class=detailsGrid><section><small>" +
    p.b +
    "</small><h2>" +
    p.n +
    "</h2><table>" +
    fields
      .filter(([n, f]) => f(p) !== "—")
      .map(([n, f]) => "<tr><td>" + n + "</td><td>" + f(p) + "</td></tr>")
      .join("") +
    "</table><p>" +
    (p.score
      ? "AnTuTu " + testTitle(p) + " · " + fmt(p.score) + " баллов"
      : "Подтверждённого балла в каталоге нет") +
    "<br>" +
    testLink(p) +
    '</p><a target=_blank href="' +
    p.url +
    '">Источник данных ↗</a></section><section><small>Похожие смартфоны</small><h2>С чем сравнить?</h2><p>Подбор по чипу, размеру экрана, платформе и году, если он известен.</p>' +
    peers()
      .map(
        (a) =>
          '<button onclick="compareWith(' +
          a.id +
          ')"><strong>⇄ ' +
          a.n +
          "</strong><br>" +
          a.c +
          " · " +
          a.d +
          "″</button>",
      )
      .join("") +
    "</section></div>";
};
function switchView(v) {
  if (!v) stopDemo();
  if (!v && p.extra) {
    $("details").click();
    return;
  }
  $("sheet").hidden = true;
  $("details").classList.remove("active");
  $("model").hidden = !v;
  $("display").hidden = v;
  $("show3").classList.toggle("active", v);
  $("show2").classList.toggle("active", !v);
  $("note").textContent = v
    ? (hasExterior() ? "Корпус по фото · Внутри учебная схема" : "Корпус и детали показаны условно")
    : index < 8
      ? "Руководство Apple"
      : "iFixit";
  if (v) resize();
}
$("show3").onclick = () => switchView(true);
$("show2").onclick = () => switchView(false);
function load(i) {
  cleanScene();
  reference(i);
  configureExterior();
  $("show2").textContent = i < 8 ? "Руководство Apple" : "Разборка iFixit";
  photo = null;
  if (!renderer) {
    $("show3").disabled = true;
    $("show3").textContent = "3D недоступно · нужен WebGL";
    switchView(false);
    return;
  }
  $("stats").innerHTML =
    "<small>AnTuTu " +
    testTitle(p) +
    "</small><h2>" +
    (p.score ? fmt(p.score) + " баллов" : "Нет данных") +
    "</h2><p>" +
    p.c +
    "<br>" +
    p.d +
    "″" +
    (p.h ? " · " + p.h + " Гц" : "") +
    " · " +
    (p.w ? p.w + " г" : "—") +
    (p.bat ? "<br>" + p.bat + " мА·ч" : "") +
    "</p>" +
    testLink(p) +
    "";
  solo = false;
  root.rotation.set(0, 0, 0);
  root.position.set(0,0,0);
  build();
  finishModel();
  makeHandset();
  reset();
  mode(paired ? 100 : 50);
  t = target;
  select(6);
  changeTool(false);
  switchView(true);
}
