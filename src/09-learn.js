function getSaved(k, d) {
  try {
    return JSON.parse(localStorage.getItem("scope." + k)) ?? d;
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("scope." + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
const topics = [
  [
    "Процессор",
    "CPU выполняет команды. Одни ядра экономят энергию, другие быстро решают сложные задачи. Частота в гигагерцах сама по себе не определяет скорость.",
    3,
  ],
  [
    "Графика · GPU",
    "Когда ты поворачиваешь 3D-телефон, графический процессор вычисляет цвета множества пикселей параллельно.",
    3,
  ],
  [
    "Оперативная память",
    "В RAM программы держат данные, которые нужны прямо сейчас. После выключения они там не сохраняются.",
    4,
  ],
  [
    "Флеш-память",
    "Даже когда телефон выключен, файлы остаются в ячейках памяти. UFS — один из стандартов для такого хранилища.",
    4,
  ],
  [
    "OLED и LCD",
    "В OLED каждый пиксель светится самостоятельно. В LCD свет от подсветки проходит сквозь жидкие кристаллы и цветовые фильтры.",
    0,
  ],
  [
    "Герцы и кадры",
    "Герцы показывают число обновлений экрана в секунду. Экран на 120 Гц может обновиться 120 раз, но игра должна успевать рисовать кадры.",
    0,
  ],
  [
    "Ниты",
    "Так часто называют канделы на квадратный метр. Это единица яркости. Пиковая яркость небольшой области и яркость всего экрана могут сильно отличаться.",
    0,
  ],
  [
    "Оптический зум",
    "У разных камер разный угол обзора. Длиннофокусный объектив показывает далёкий объект крупнее. Цифровой зум может просто вырезать часть кадра.",
    5,
  ],
  [
    "Мегапиксели",
    "Один мегапиксель — миллион точек изображения. На качество снимка также влияют свет, размер матрицы и обработка.",
    5,
  ],
  [
    "Стабилизация · OIS",
    "Подвижная линза или матрица компенсирует небольшую дрожь руки. Это помогает снять резкое фото в сумерках.",
    5,
  ],
  [
    "Ватты",
    "Мощность зарядки зависит от адаптера, кабеля и телефона. Ватты показывают мощность в данный момент. Ближе к концу зарядки она обычно падает.",
    10,
  ],
  [
    "Миллиампер-часы",
    "мА·ч — единица электрического заряда. При одинаковом напряжении большая ёмкость означает больше запасённой энергии. Время работы зависит и от расхода.",
    6,
  ],
  [
    "Троттлинг",
    "Когда чипу становится слишком жарко, система снижает частоту, чтобы уменьшить нагрев. Поэтому через полчаса игры скорость иногда падает.",
    3,
  ],
  [
    "Wi-Fi и 5G",
    "Wi-Fi соединяет телефон с ближайшей точкой доступа. 5G связывает его с мобильной сетью через базовую станцию.",
    1,
  ],
  [
    "NFC",
    "Две близко расположенные антенны обмениваются данными через магнитное поле. Так телефон может читать бесконтактные метки.",
    11,
  ],
  [
    "Защита IP",
    "Первая цифра обозначает защиту от твёрдых частиц, вторая — от воды. Условия испытаний задаёт производитель. Не проверяй защиту погружением.",
    1,
  ],
  [
    "Бенчмарки",
    "AnTuTu объединяет разные задачи. Geekbench CPU оценивает вычисления процессора, 3DMark проверяет графику. Сравнивай одинаковые тесты и версии.",
    3,
  ],
  [
    "Складной экран",
    "В гибком дисплее слои подобраны так, чтобы выдерживать изгиб. Шарнир задаёт радиус сгиба. Здесь показана обычная нескладная учебная схема.",
    0,
  ],
];
const sections = {
  learn: "Словарь",
  history: "История",
  chip: "Чипы",
  rank: "Рейтинги",
  news: "Новинки",
  odd: "Необычные",
  prices: "Цены",
  make: "Конструктор",
  play: "Игры",
  saved: "Коллекция",
};
let activeDesk;
function desk(k) {
  activeDesk = k;
  stopTalking();
  clearRig();
  $("studioName").textContent =
    k === "play"
      ? "Юный инженер"
      : k === "learn"
        ? "Как устроен смартфон"
        : sections[k];
  $("links").innerHTML = Object.entries(sections)
    .map(
      ([id, n]) =>
        '<button class="' +
        (id === k ? "active" : "") +
        '" onclick="desk(\'' +
        id +
        "')\">" +
        n +
        "</button>",
    )
    .join("");
  if (!$("studio").open) $("studio").showModal();
  $("studio").scrollTop = 0;
  const el = $("content");
  el.replaceChildren();
  if (k === "make") return maker();
  if (k === "play") return games();
  if (k === "learn") {
    el.innerHTML =
      '<input id=word placeholder="Найти термин, например OLED или мегапиксели"><div id=lex class=cards></div>';
    $("word").oninput = () => {
      $("lex").innerHTML =
        topics
          .map(([title, def, id], i) =>
            (title + " " + def)
              .toLowerCase()
              .includes($("word").value.toLowerCase())
              ? "<div><small>" +
                String(i + 1).padStart(2, "0") +
                " / " +
                parts[id][0] +
                "</small><b>" +
                title +
                "</b><p>" +
                def +
                '</p><div class=strip><button onclick="showPart(' +
                id +
                ')">К детали →</button><button onclick="narrate(' +
                i +
                ',this)">▷ Слушать</button></div></div>'
              : "",
          )
          .join("") || "Термин не найден.";
    };
    $("word").oninput();
  }
  if (k === "history") {
    let time = [
      [
        1876,
        "Передача голоса",
        "Александр Белл получает патент на телефон в США. Голос можно передать по проводу электрическим сигналом.",
      ],
      [
        1973,
        "Звонок с улицы",
        "Мартин Купер из Motorola звонит с переносного сотового телефона в Нью-Йорке.",
      ],
      [
        1983,
        "DynaTAC 8000X",
        "В США одобрен первый коммерческий портативный сотовый телефон Motorola.",
      ],
      [
        1994,
        "IBM Simon",
        "В одном устройстве объединены звонки, сенсорный экран, заметки и электронная почта.",
      ],
      [
        2007,
        "Первый iPhone",
        "Apple показывает телефон с управлением несколькими касаниями. Картинку можно масштабировать двумя пальцами.",
      ],
      [
        2008,
        "Android",
        "HTC Dream, известный как T-Mobile G1, выходит с Android и выдвижной клавиатурой.",
      ],
    ];
    el.innerHTML =
      "<div class=cards>" +
      time
        .map(
          ([y, t, d]) =>
            "<div><strong>" +
            y +
            "</strong><b>" +
            t +
            "</b><p>" +
            d +
            "</p></div>",
        )
        .join("") +
      "</div><h3>Открой год в каталоге</h3><div class=strip>" +
      unique("year")
        .sort((a, b) => a - b)
        .map(
          (y) =>
            "<button onclick=\"browseBy('yr','" +
            y +
            "')\">" +
            y +
            " · " +
            phones.filter((a) => a.year === y).length +
            "</button>",
        )
        .join("") +
      '</div><p><a target=_blank href="https://globalblog.motorola.com/blog/en-us/mototalks-episode-1">Motorola ↗</a> · <a target=_blank href="https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/">Apple ↗</a></p>';
  }
  if (k === "chip") {
    el.innerHTML =
      '<p>Выбери процессор, чтобы увидеть телефоны с этим чипом. В карточке показаны графический блок и число моделей в каталоге.</p><input id=chipQ placeholder="Snapdragon, Dimensity, A17…"><div class=cards id=chips></div><button id=moreChips>Показать ещё</button>';
    let chipMap = new Map();
    for (let a of phones) {
      if (!chipMap.has(a.c)) chipMap.set(a.c, []);
      chipMap.get(a.c).push(a);
    }
    let group = [...chipMap].sort((a, b) => b[1].length - a[1].length),
      limit = 30;
    function show() {
      let filtered = group.filter(([c]) =>
        key(c).includes(key($("chipQ").value)),
      );
      $("chips").innerHTML =
        filtered
          .slice(0, limit)
          .map(
            ([c, ls]) =>
              "<button onclick=\"browseBy('cpu',phones[" +
              ls[0].id +
              '].c)"><small>Моделей · ' +
              ls.length +
              "</small><b>" +
              c +
              "</b><p>" +
              (ls.find((a) => a.gpu)?.gpu || "Графика не указана") +
              "</p>" +
              ls[0].n +
              " →</button>",
          )
          .join("") || "Нет совпадений";
      $("moreChips").hidden = filtered.length <= limit;
    }
    $("chipQ").oninput = () => {
      limit = 30;
      show();
    };
    $("moreChips").onclick = () => {
      limit += 30;
      show();
    };
    show();
  }
  if (k === "rank") {
    el.innerHTML =
      '<div class=strip><select id=which></select><select id=whichBrand><option value="">Все бренды</option></select></div><p>Рейтинг моделей из каталога. Баллы из разных источников зависят от условий замера. Ёмкость не измеряет время работы, мощность не измеряет длительность зарядки.</p><div id=ranked></div>';
    for (let v of [
      ...unique("group").sort((a, b) =>
        b.localeCompare(a, "en", { numeric: true }),
      ),
      "Ёмкость",
      "Мощность зарядки",
      "Самые лёгкие",
    ])
      $("which").add(new Option(v, v));
    $("which").value = "Android V12";
    unique("b")
      .sort()
      .forEach((b) => $("whichBrand").add(new Option(b, b)));
    $("whichBrand").onchange = $("which").onchange = () => {
      let v = $("which").value,
        k =
          { Ёмкость: "bat", "Мощность зарядки": "watts", "Самые лёгкие": "w" }[
            v
          ] || "score",
        arr = phones
          .filter(
            (a) =>
              (!$("whichBrand").value || a.b === $("whichBrand").value) &&
              a[k] &&
              (k !== "score" || a.group === v),
          )
          .sort((a, b) => (b[k] - a[k]) * (k === "w" ? -1 : 1))
          .slice(0, 30);
      $("ranked").innerHTML =
        arr
          .map(
            (a, i) =>
              '<button style="width:100%;text-align:left;margin:3px 0" onclick="go(' +
              a.id +
              ')"><div class=row><b>' +
              (i + 1) +
              ". " +
              a.n +
              "</b><strong>" +
              fmt(a[k]) +
              ({ bat: " мА·ч", watts: " Вт", w: " г" }[k] || "") +
              '</strong></div><div class=meter><div style="width:' +
              (100 * a[k]) / Math.max(...arr.map((x) => x[k])) +
              '%"></div></div></button>',
          )
          .join("") || "<p>Для выбранного бренда нет данных в этой версии.</p>";
    };
    $("which").onchange();
  }
  if (k === "news" || k === "odd" || k === "saved") {
    let year = Math.max(...phones.map((a) => a.year || 0));
    let arr =
      k === "news"
        ? [
            ...new Set([
              ...weeklyData.models
                .slice()
                .reverse()
                .map((m) => phones.find((a) => a.n === m.n))
                .filter(Boolean),
              ...phones.filter((a) => a.year === year),
            ]),
          ]
        : k === "odd"
          ? phones.filter((a) =>
              /fold|flip|magic v\d|mix flex|phantom v|pocket|mate x|find n\d|oneplus open|redmagic|nothing phone|axon 20|wing 5g/i.test(
                a.n,
              ),
            )
          : phones.filter((a) => saved.has(a.n));
    if (k === "saved")
      el.innerHTML =
        "<h3>Мои проекты</h3><div id=myBuilds class=cards></div><h3>Избранные модели</h3>";
    if (k === "odd")
      el.innerHTML =
        "<p>Складные устройства, игровые телефоны и модели с необычными корпусами. В лаборатории их внутренности показаны на стандартной учебной схеме.</p>";
    if (k === "news")
      el.innerHTML =
        "<p>Официальные ленты производителей</p><div class=strip>" +
        [
          ["Apple", "https://www.apple.com/newsroom/"],
          ["Samsung", "https://news.samsung.com/global/"],
          ["Xiaomi", "https://www.mi.com/global/event/"],
          ["REDMAGIC", "https://global.redmagic.gg/blogs/product-information"],
        ]
          .map(([b, u]) => '<a target=_blank href="' + u + '">' + b + " ↗</a>")
          .join("") +
        "</div><h3>Последние добавленные и модели " +
        year +
        " года</h3>";
    el.insertAdjacentHTML(
      "beforeend",
      "<div class=cards>" +
        arr.map(card).join("") +
        "</div>" +
        (arr.length
          ? ""
          : "<p>Нажми звёздочку на странице телефона, чтобы сохранить его здесь.</p>"),
    );
    if (k === "saved") showBuilds();
  }
  if (k === "prices")
    el.innerHTML =
      "<h3>Цены на старте продаж · сентябрь 2023</h3><p>Базовые конфигурации iPhone 15 в двух странах. Нажми на цену для перехода к пресс-релизу. Это исторические цены в местных валютах, а не сегодняшние предложения магазинов.</p><table><tr><th>Модель</th><th>Великобритания</th><th>Индия</th></tr>" +
      phones
        .slice(0, 4)
        .map(
          (a) =>
            '<tr><td><button onclick="go(' +
            a.id +
            ')">' +
            a.n +
            "</button></td><td>" +
            priceOf(a, "uk") +
            "</td><td>" +
            priceOf(a, "in") +
            "</td></tr>",
        )
        .join("") +
      "</table>";
}
function card(a) {
  return (
    '<button onclick="go(' +
    a.id +
    ')"><small>' +
    a.b +
    " · " +
    (a.year || "—") +
    "</small><b>" +
    a.n +
    "</b>" +
    a.c +
    " · " +
    a.d +
    "″</button>"
  );
}
function browseBy(id, v) {
  $("studio").close();
  library();
  $(id).value = v;
  filter();
}
function showPart(id) {
  $("studio").close();
  switchView(true);
  cleanScene();
  if (solo) $("solo").click();
  $("parts").children[id].click();
}
function narrate(i, b) {
  if (b.textContent.includes("Стоп")) {
    stopTalking();
    b.textContent = "▷ Слушать";
    return;
  }
  tell(topics[i][0] + ". " + topics[i][1], true);
  if (utterance) {
    b.textContent = "Стоп";
    let end = utterance.onend;
    utterance.onend = (e) => {
      end(e);
      b.textContent = "▷ Слушать";
    };
  }
}
function go(i) {
  $("studio").close();
  openPhone(i);
}
function initLab() {
  enrich();
  labInit();
  $("studio").onclose = () => {
    stopTalking();
    clearRig();
  };
  $("modal").addEventListener("close", () => {
    if (!$("studio").open) clearRig();
  });
}
