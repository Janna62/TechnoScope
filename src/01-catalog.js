const $ = (id) => document.getElementById(id),
  phones = [],
  apple = "https://support.apple.com/en-us/",
  google = "https://support.google.com/pixelphone/answer/7158570?hl=ru",
  sam =
    "https://news.samsung.com/global/take-your-passions-further-with-the-new-samsung-galaxy-s23-series-designed-for-a-premium-experience-today-and-beyond";
function add(b, n, d, w, h, c, z, url) {
  phones.push({ b, n, d, w, h, c, z, url });
}
for (let j of [0, 1])
  ["", " Plus", " Pro", " Pro Max"].forEach((x, i) =>
    add(
      "Apple",
      "iPhone " + (15 + j) + x,
      [6.1, 6.7, j ? 6.3 : 6.1, j ? 6.9 : 6.7][i],
      (j ? [170, 199, 199, 227] : [171, 201, 187, 221])[i],
      i > 1 ? 120 : 60,
      (j
        ? ["A18", "A18", "A18 Pro", "A18 Pro"]
        : ["A16 Bionic", "A16 Bionic", "A17 Pro", "A17 Pro"])[i],
      i < 2 ? 0 : i === 2 && !j ? 3 : 5,
      apple + (j ? 121029 + i : 111831 - i),
    ),
  );
add("Google", "Pixel 8", 6.2, 187, 120, "Tensor G3", 0, google);
add("Google", "Pixel 8 Pro", 6.7, 213, 120, "Tensor G3", 5, google);
["", "+", " Ultra"].forEach((x, i) =>
  add(
    "Samsung",
    "Galaxy S23" + x,
    [6.1, 6.6, 6.8][i],
    [168, 196, 234][i],
    120,
    "Snapdragon 8 Gen 2 for Galaxy",
    i === 2 ? 10 : 3,
    sam,
  ),
);

const parts = [
  [
    "Экран",
    "В OLED-экране каждый пиксель светится сам. Чтобы показать чёрный цвет, он просто выключается. Сенсорный слой замечает, где палец меняет электрическое поле.",
  ],
  [
    "Рамка",
    "Держит экран, крышку и внутренние модули вместе. На боках видны кнопки. Они нажимают на крошечные переключатели внутри.",
  ],
  [
    "Системная плата",
    "Между чипами тянутся тонкие медные дорожки. По ним бегут сигналы. Например, снимок попадает с камеры в процессор, а затем в память.",
  ],
  [
    "Процессор",
    "Внутри этого чипа работают сразу несколько помощников. CPU выполняет команды приложений, GPU рисует объёмную графику, а отдельный блок обрабатывает снимки.",
  ],
  [
    "Память",
    "Здесь хранятся фото, игры и приложения даже после выключения. А для открытых прямо сейчас программ есть быстрая оперативная память.",
  ],
  [
    "Камеры",
    "Объектив собирает свет, а матрица превращает его в электрические сигналы. Сверхширокоугольная камера захватывает больше пространства, чем основная.",
  ],
  [
    "Аккумулятор",
    "Во время разрядки ионы лития движутся внутри батареи, а электроны проходят по внешней цепи и питают телефон. При зарядке процесс идёт в обратную сторону.",
  ],
  [
    "Катушка зарядки",
    "Подставка создаёт меняющееся магнитное поле. В медных витках телефона возникает напряжение. Электроника преобразует его для зарядки батареи.",
  ],
  [
    "Вибромотор",
    "Небольшой груз быстро движется туда и обратно. Ты чувствуешь короткий толчок, например при наборе текста на экранной клавиатуре.",
  ],
  [
    "Динамик",
    "Переменный ток в катушке заставляет тонкую мембрану колебаться. Она двигает воздух, и до уха доходят звуковые волны.",
  ],
  [
    "Разъём USB-C",
    "Через одни контакты поступает питание, через другие передаются данные. Штекер можно вставлять любой стороной.",
  ],
  [
    "Задняя крышка",
    "Закрывает электронику от пыли и прикосновений. Стекло пропускает магнитное поле беспроводной зарядки, а сплошной металл мешал бы ей.",
  ],
];
let p,
  index,
  selected,
  solo = false;
function norm(s) {
  return s
    .toLowerCase()
    .replace(/айфон/g, "iphone")
    .replace(/самсунг/g, "samsung")
    .replace(/пиксель/g, "pixel")
    .replace(/галакси/g, "galaxy")
    .replace(/про/g, "pro")
    .replace(/макс/g, "max")
    .replace(/ультра/g, "ultra")
    .replace(/\+/g, "plus")
    .replace(/плюс/g, "plus")
    .replace(/\s/g, "");
}
const manuals = [
  104901, 104859, 104873, 104918, 120648, 120665, 120805, 120821,
];
const fmt = (x) => x.toLocaleString("ru-RU");
phones.forEach((a, i) => {
  a.year = i < 4 || i >= 8 ? 2023 : 2024;
  a.usb = "USB-C";
  a.five = true;
  a.bat = [0, 0, 0, 0, 0, 0, 0, 0, 4575, 5050, 3900, 4700, 5000][i];
});
phones.push(...catalogRows.map((a) => ({ ...a, extra: true })));
phones.forEach((a, i) =>
  Object.assign(a, {
    system: i < 8 ? "iOS" : "Android",
    score: 0,
    v: "",
    group: "",
  }),
);
for (let a of weeklyData.models)
  phones.push({
    ...a,
    extra: true,
    system: a.b === "Apple" ? "iOS" : "Android",
    v: "",
    group: "",
    score: 0,
  });
for (let a of phones) {
  const rec = weeklyData.scores[a.n];
  if (rec) {
    Object.assign(a, rec);
    a.group = a.system + " " + a.v;
    a.fresh = true;
  }
}
$("lastCheck").textContent =
  "Проверено " +
  weeklyData.date +
  " · " +
  phones.length +
  " моделей · " +
  phones.filter((a) => a.score).length +
  " с AnTuTu";
function testLink(a) {
  if (!a.score)
    return (
      '<a target="_blank" rel="noopener" href="https://www.antutu.com/' +
      (a.system === "iOS" ? "ranking/ios" : "web/ranking") +
      '">AnTuTu ↗</a>'
    );
  return (
    '<a target="_blank" rel="noopener" href="' +
    a.testURL +
    '">' +
    a.origin +
    " ↗</a>"
  );
}
function testTitle(a) {
  return a.score ? a.group + (a.month ? " · " + a.month : "") : "";
}
const sourceDB =
  "https://www.kaggle.com/datasets/madajaswanth/phone-dataset-8461-phones";
let saved = new Set(),
  page = 0,
  matches = [];
try {
  saved = new Set(JSON.parse(localStorage.techStars || "[]"));
} catch {}
const aliases = {
  сяоми: "xiaomi",
  ксиаоми: "xiaomi",
  сяомии: "xiaomi",
  редми: "redmi",
  поко: "poco",
  хуавей: "huawei",
  хуавэй: "huawei",
  хонор: "honor",
  ванплас: "oneplus",
  ванплюс: "oneplus",
  оппо: "oppo",
  реалми: "realme",
  рилми: "realme",
  виво: "vivo",
  айку: "iqoo",
  натинг: "nothing",
  мейзу: "meizu",
  нубия: "nubia",
  редмэджик: "redmagic",
  редмеджик: "redmagic",
  инфиникс: "infinix",
  текно: "tecno",
  зте: "zte",
  снапдрагон: "snapdragon",
  ноут: "note",
  гугл: "google",
  эппл: "apple",
};
function key(s) {
  let a = s.toLowerCase().replace(/\s/g, "");
  for (let k in aliases) if (a.includes(k)) a = a.replaceAll(k, aliases[k]);
  return norm(a)
    .replace(/икс/g, "x")
    .replace(/эф/g, "f")
    .replace(/эс/g, "s")
    .replace(/джи/g, "g")
    .replace(/лайт/g, "lite")
    .replace(/мини/g, "mini")
    .replace(
      /ф|х|с|а|м|т|в|к|з|и|е|н|р|у|п|г|о|й|д|б|л/g,
      (l) =>
        ({
          ф: "f",
          х: "x",
          с: "s",
          а: "a",
          м: "m",
          т: "t",
          в: "v",
          к: "k",
          з: "z",
          и: "i",
          е: "e",
          н: "n",
          р: "r",
          у: "y",
          п: "p",
          г: "g",
          о: "o",
          й: "y",
          д: "d",
          б: "b",
          л: "l",
        })[l],
    )
    .replace(/[^a-zа-я0-9]/g, "")
    .replace(/^xiaomi(redmi|poco)/, "$1")
    .replace(/^vivo(iqoo)/, "$1")
    .replace(/^(zte)?nubiaredmagic/, "redmagic")
    .replace(/^ztenubia/, "nubia")
    .replace("samsunggalaxy", "samsung");
}
phones.forEach((a, i) => {
  a.id = i;
  a.key = key(a.n);
  a.words = [
    a.key,
    key(a.b + a.n),
    key(a.c),
    key(a.b + a.c),
    key(a.b),
    String(a.year || ""),
  ];
  if (!a.url) a.url = sourceDB;
});
function search(v) {
  const q = key(v),
    bits = v.trim().split(/\s+/).map(key).filter(Boolean);
  if (!q) return phones.slice();
  let result = phones.filter(
    (a) =>
      a.words.some((w) => w.includes(q)) ||
      bits.every((s) => a.words.some((w) => w.includes(s))),
  );
  return result.sort(
    (a, b) =>
      (b.key === q) - (a.key === q) ||
      b.key.startsWith(q) - a.key.startsWith(q) ||
      b.year - a.year ||
      b.score - a.score,
  );
}
function openPhone(i) {
  $("list").replaceChildren();
  $("q").value = "";
  $("q").blur();
  if ($("library").open) $("library").close();
  load(i);
  window.scrollTo(0, 0);
}
function list() {
  let l = $("list"),
    v = $("q").value,
    arr = v.trim()
      ? search(v)
      : [
          phones.find((x) => x.n === "RedMagic 10 Pro"),
          phones.find((x) => x.n === "Xiaomi 15 Ultra"),
          phones.find((x) => x.n === "Nothing Phone (3a)"),
          phones[2],
        ];
  l.replaceChildren();
  for (let a of arr.slice(0, 10)) {
    let btn = document.createElement("button");
    btn.innerHTML = a.n + "<span>" + a.c + "</span>";
    btn.onclick = () => openPhone(a.id);
    l.append(btn);
  }
  if (!arr.length) {
    l.innerHTML =
      '<p style="padding:10px">Модель не найдена. Попробуй часть названия.</p>';
  }
  let b = document.createElement("button");
  b.textContent =
    arr.length && v ? "Все совпадения · " + arr.length : "Открыть каталог";
  b.onclick = () => library(arr.length ? v : "");
  l.append(b);
}
function options(id, title, values) {
  let el = $(id);
  el.add(new Option(title, ""));
  values.forEach((v) => el.add(new Option(v, v)));
}
const unique = (k) => [...new Set(phones.map((a) => a[k]).filter(Boolean))];
options(
  "testVer",
  "Все версии AnTuTu",
  unique("group").sort(
    (a, b) =>
      a.split(" ")[0].localeCompare(b.split(" ")[0]) ||
      parseInt(b.split("V")[1]) - parseInt(a.split("V")[1]),
  ),
);
$("scored").parentElement.lastChild.textContent =
  " С AnTuTu (" + phones.filter((a) => a.score).length + ")";
options(
  "maker",
  "Все бренды",
  unique("b").sort((a, b) => a.localeCompare(b)),
);
options(
  "yr",
  "Все годы",
  unique("year").sort((a, b) => b - a),
);
$("yr").add(new Option("Год неизвестен", "0"));
options("cpu", "Все чипы", unique("c").sort());
$("total").textContent =
  phones.length + " моделей · " + unique("b").length + " брендов";
$("catalog").textContent = "Каталог · " + phones.length;
function renderPage() {
  const count = Math.max(1, Math.ceil(matches.length / 24));
  $("books").replaceChildren();
  $("found").textContent = "Найдено " + matches.length;
  $("pg").textContent = page + 1 + " / " + count;
  $("prev").disabled = !page;
  $("next").disabled = page + 1 >= count;
  for (let a of matches.slice(page * 24, page * 24 + 24)) {
    let btn = document.createElement("button");
    btn.innerHTML =
      "<small>" +
      a.b +
      " · " +
      (a.year || "год неизвестен") +
      (saved.has(a.n) ? " ★" : "") +
      "</small><b>" +
      a.n +
      "</b><span>" +
      a.c +
      "</span><span>" +
      a.d +
      "″ · " +
      (a.w ? a.w + " г" : "—") +
      (a.bat ? " · " + a.bat + " мА·ч" : "") +
      "</span>" +
      (a.score
        ? "<strong>AnTuTu " + a.group + " · " + fmt(a.score) + "</strong>"
        : "");
    btn.onclick = () => openPhone(a.id);
    $("books").append(btn);
  }
  if (!matches.length)
    $("books").innerHTML =
      "<p>Нет совпадений. Измени фильтры или нажми «Сбросить».</p>";
  $("books").scrollTop = 0;
}
function filter() {
  let sort = $("order").value;
  matches = search($("query").value).filter(
    (a) =>
      (!$("maker").value || a.b === $("maker").value) &&
      (!$("yr").value || a.year == +$("yr").value) &&
      (!$("cpu").value || a.c === $("cpu").value) &&
      (!$("scored").checked || a.score) &&
      (!$("testVer").value || a.group === $("testVer").value) &&
      (!$("favs").checked || saved.has(a.n)),
  );
  matches.sort((a, b) =>
    sort === "name"
      ? a.n.localeCompare(b.n, "ru", { numeric: true })
      : sort === "w"
        ? (a.w || 999) - (b.w || 999)
        : sort === "score"
          ? Number(!a.score) - Number(!b.score) ||
            a.system.localeCompare(b.system) ||
            Number(b.v.slice(1)) - Number(a.v.slice(1)) ||
            b.score - a.score
          : b[sort] - a[sort] || b.score - a.score,
  );
  page = 0;
  renderPage();
}
function library(v = "") {
  for (let id of ["maker", "yr", "cpu", "testVer"]) $(id).value = "";
  $("order").value = "year";
  $("favs").checked = $("scored").checked = false;
  $("query").value = v;
  $("list").replaceChildren();
  filter();
  if (!$("library").open) $("library").showModal();
}
for (let id of [
  "query",
  "maker",
  "yr",
  "cpu",
  "scored",
  "testVer",
  "favs",
  "order",
])
  $(id).oninput = filter;
$("clear").onclick = () => library();
$("prev").onclick = () => {
  page--;
  renderPage();
};
$("next").onclick = () => {
  page++;
  renderPage();
};
$("q").oninput = $("q").onfocus = list;
$("catalog").onclick = () => library();
document.onclick = (e) => {
  if (!e.target.closest("#search")) $("list").replaceChildren();
};
$("q").onkeydown = (e) => {
  if (e.key === "Enter") $("list").querySelector("button")?.click();
  if (e.key === "Escape") $("list").replaceChildren();
};
function star() {
  let on = saved.has(p.n);
  $("star").textContent = on ? "★ В избранном" : "☆ В избранное";
  $("star").classList.toggle("on", on);
}
$("star").onclick = () => {
  if (saved.has(p.n)) saved.delete(p.n);
  else saved.add(p.n);
  try {
    localStorage.techStars = JSON.stringify([...saved]);
  } catch {}
  star();
};
function peers() {
  let dist = (a) =>
    (a.group !== p.group ? 20 : 0) +
    (a.c === p.c ? 0 : 3) +
    (a.b === p.b ? 0 : 1) +
    Math.abs(a.d - p.d) * 3 +
    (a.year && p.year ? Math.abs(a.year - p.year) : 1) +
    (p.score && !a.score ? 5 : 0);
  return phones
    .filter((a) => a !== p)
    .sort((a, b) => dist(a) - dist(b))
    .slice(0, 8);
}
const fields = [
  ["Год", (a) => a.year || "—"],
  ["Чип", (a) => a.c],
  ["Экран", (a) => a.d + "″" + (a.h ? " · " + a.h + " Гц" : "")],
  ["Разрешение", (a) => a.res || "—"],
  ["Масса", (a) => (a.w ? a.w + " г" : "—")],
  ["Батарея", (a) => (a.bat ? a.bat + " мА·ч" : "—")],
  ["Камеры сзади", (a) => (a.mp?.length ? a.mp.join(" + ") + " Мп" : "—")],
  [
    "Телеобъектив",
    (a) =>
      a.extra && !a.z ? "—" : a.z === 10 ? "3× и 10×" : a.z ? a.z + "×" : "Нет",
  ],
  ["Связь", (a) => (a.five == null ? "—" : a.five ? "5G" : "Без 5G")],
  ["Разъём", (a) => a.usb || "—"],
  ["Размеры", (a) => (a.dim ? a.dim + " мм" : "—")],
];
function pairCompare() {
  let a = phones[$("other").value];
  if (!a) {
    $("result").textContent = "Выбери другую модель";
    return;
  }
  let why = [];
  if (a.score && p.score && a.group === p.group && a.score !== p.score)
    why.push(
      (a.score > p.score ? a : p).n +
        " набрал на " +
        fmt(Math.abs(a.score - p.score)) +
        " баллов больше в AnTuTu " +
        a.v +
        ". В отдельных играх разница может быть другой.",
    );
  else if (a.score && p.score && a.group === p.group)
    why.push("В этой версии AnTuTu баллы совпали.");
  else
    why.push(
      "Для сравнения скорости нужны результаты одной версии AnTuTu на одной платформе.",
    );
  if (a.h && p.h && a.h !== p.h)
    why.push(
      (a.h > p.h ? a : p).n +
        " чаще обновляет изображение. Это помогает сделать прокрутку плавнее.",
    );
  if ((!a.extra || a.z) && (!p.extra || p.z) && a.z !== p.z)
    why.push(
      (a.z > p.z ? a : p).n +
        " сильнее приближает далёкие объекты телеобъективом.",
    );
  if (a.bat && p.bat && a.bat !== p.bat)
    why.push(
      "У " +
        (a.bat > p.bat ? a : p).n +
        " ёмкость больше на " +
        Math.abs(a.bat - p.bat) +
        " мА·ч. Время работы зависит ещё от экрана, чипа и нагрузки.",
    );
  if (a.w && p.w && a.w !== p.w)
    why.push(
      (a.w < p.w ? a : p).n +
        " легче на " +
        Number(Math.abs(a.w - p.w).toFixed(2)) +
        " г.",
    );
  if (a.d !== p.d)
    why.push("У " + (a.d > p.d ? a : p).n + " больше диагональ экрана.");
  $("result").innerHTML =
    "<table>" +
    [
      ["Модель", (x) => "<b>" + x.n + "</b>"],
      [
        "AnTuTu",
        (x) =>
          x.score ? fmt(x.score) + " · " + x.group + "<br>" + testLink(x) : "—",
      ],
      ...fields,
      [
        "Данные",
        (x) => '<a target=_blank href="' + x.url + '">Источник ↗</a>',
      ],
    ]
      .filter(([n, f]) => f(a) !== "—" || f(p) !== "—")
      .map(
        ([n, f]) =>
          "<tr><td>" +
          n +
          "</td><td>" +
          f(p) +
          "</td><td>" +
          f(a) +
          "</td></tr>",
      )
      .join("") +
    "</table>" +
    why.map((t) => "<p>" + t + "</p>").join("") +
    "<small>Прочерк означает отсутствие данных. Результаты зависят от конфигурации и условий теста.</small>";
}
function choose(a) {
  let v = $("against").value,
    arr = v ? search(v).filter((x) => x !== p) : peers();
  $("other").replaceChildren();
  if (a) arr = [a, ...arr.filter((x) => x !== a)];
  arr.slice(0, 100).forEach((x) => $("other").add(new Option(x.n, x.id)));
  if (arr.length) compare();
  else $("result").textContent = "Нет совпадений. Измени запрос.";
}
function compareWith(id) {
  extras = [];
  $("against").value = "";
  choose(phones[id]);
  $("modal").showModal();
}
$("against").oninput = () => choose();
$("other").onchange = compare;
$("compare").onclick = () => compareWith();

function reference(i) {
  index = i;
  p = phones[i];
  $("brand").textContent = p.b + " / Смартфон";
  $("name").textContent = p.n;
  $("source").href = p.url;
  star();
  $("show2").hidden = !!p.extra;
  $("details").classList.remove("active");
  $("brand").textContent = p.b + " / " + (p.year || "Смартфон");
  if (p.extra) {
    $("display").replaceChildren();
    return;
  }
  let ios = i < 8,
    link = ios
      ? apple + manuals[i]
      : "https://www.ifixit.com/Device/" +
        [
          "Google_Pixel_8",
          "Google_Pixel_8_Pro",
          "Samsung_Galaxy_S23",
          "Galaxy_S23_Plus",
          "Galaxy_S23_Ultra",
        ][i - 8];
  $("display").innerHTML =
    "<section><h2>" +
    p.n +
    '</h2><a target="_blank" rel="noopener" href="' +
    link +
    '">' +
    (ios ? "Apple" : "iFixit") +
    " ↗</a></section>";
}
