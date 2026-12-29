let draft = {
    title: "Орбита 01",
    body: 0,
    color: "#ed7540",
    soc: 1,
    ram: 1,
    cell: 1,
    screen: 1,
    lens: 1,
    cool: 1,
    sound: 1,
  },
  projects = getSaved("projects", []),
  progress = getSaved("progress", { xp: 0, won: [], streak: 0 }),
  gameKind = "";
const optionsLab = [
  ["body", "Корпус", "Пластик", "Алюминий", "Сталь"],
  ["soc", "Чип", "Экономичный", "Универсальный", "Игровой"],
  ["ram", "Память", "4 ГБ", "8 ГБ", "16 ГБ"],
  ["cell", "Батарея", "3 500 мА·ч", "5 000 мА·ч", "7 000 мА·ч"],
  ["screen", "Экран", "6″ · 60 Гц", "6,5″ · 90 Гц", "6,9″ · 120 Гц"],
  ["lens", "Камеры", "Основная", "+ широкий угол", "+ телеобъектив", "+ макро"],
  [
    "cool",
    "Охлаждение",
    "Графит",
    "Испарительная камера",
    "Камера и вентилятор",
  ],
  ["sound", "Динамики", "Моно", "Стерео"],
];
function escapeText(x) {
  let a = document.createElement("span");
  a.textContent = x;
  return a.innerHTML;
}
function maker() {
  $("content").innerHTML =
    "<div class=split><section><small>Свой смартфон</small><label>Название<input id=titleLab maxlength=32></label><label>Цвет<input id=colorLab type=color></label>" +
    optionsLab
      .map(
        ([k, label, ...values]) =>
          "<label>" +
          label +
          '<select id="edit' +
          k +
          '">' +
          values
            .map((v, i) => '<option value="' + i + '">' + v + "</option>")
            .join("") +
          "</select></label>",
      )
      .join("") +
    "<div class=strip><button class=orange id=saveProject>Сохранить в коллекцию</button><button onclick=\"desk('saved')\">Коллекция</button></div><p id=saveLog role=status></p></section><div><div id=constructor class=turntable></div><p>Потяни для вращения. 3D-эскиз показывает корпус, камеры и вентиляционные отверстия.</p><section id=checkBuild></section></div></div>";
  $("titleLab").value = draft.title;
  $("titleLab").oninput = (e) => (draft.title = e.target.value);
  $("colorLab").value = draft.color;
  $("colorLab").oninput = (e) => {
    draft.color = e.target.value;
    preview();
  };
  for (let [k] of optionsLab) {
    let el = $("edit" + k);
    el.value = draft[k];
    el.onchange = () => {
      draft[k] = +el.value;
      preview();
    };
  }
  $("saveProject").onclick = () => {
    let title = draft.title.trim();
    if (!title) {
      $("saveLog").textContent = "Придумай имя телефона.";
      return;
    }
    if (projects.some((a) => a.title === title)) {
      $("saveLog").textContent =
        "Это имя уже занято. Задай другое для новой версии.";
      return;
    }
    projects.unshift({ ...draft, title });
    $("saveLog").textContent = save("projects", projects)
      ? "Сохранено на этом устройстве."
      : "Проект доступен до закрытия страницы.";
  };
  preview();
}
function preview() {
  let a = draft,
    tips = [];
  rig(
    "constructor",
    [
      {
        dim: [
          [139, 67],
          [151, 72],
          [162, 78],
        ][a.screen]
          .concat(7 + a.cell + a.cool * 0.5)
          .join(" x "),
        b: "Lab",
        n: "Lab",
      },
    ],
    {
      tint: parseInt(a.color.slice(1), 16),
      round: [0.56, 0.38, 0.16][a.body],
      lenses: a.lens + 1,
      cool: a.cool,
    },
  );
  if (a.soc > a.cool)
    tips.push(
      "Для долгих игр стоит усилить охлаждение. Иначе под нагрузкой чип может снижать частоту.",
    );
  else if (a.cool === 2)
    tips.push(
      "Вентилятор отводит тепло, но занимает место, шумит и расходует заряд.",
    );
  else
    tips.push("Для выбранного типа чипа охлаждение выглядит сбалансированным.");
  if (a.cell === 2)
    tips.push(
      "Ёмкая батарея добавляет массу и толщину. В компактном корпусе места для камер остаётся меньше.",
    );
  if (a.screen > a.cell || a.soc > a.cell)
    tips.push(
      "Батарея сравнительно мала для этой нагрузки. Попробуй увеличить ёмкость или снизить частоту экрана.",
    );
  if (!a.ram)
    tips.push(
      "При переключении между большими играми приложения могут перезапускаться из-за нехватки RAM.",
    );
  if (a.lens > 1)
    tips.push(
      "Телеобъектив пригодится для съёмки вдали, но добавит объём блоку камер.",
    );
  tips.push(
    a.sound
      ? "Стереопара разделяет звук на левый и правый каналы."
      : "Один динамик экономит место, но не даёт стереоэффекта.",
  );
  let metrics = [
    [
      "Масса",
      2 +
        a.cell * 2 +
        a.screen +
        a.cool +
        a.body +
        a.lens * 0.5 +
        a.sound * 0.5,
      14,
    ],
    [
      "Расход энергии",
      2 + 2 * a.soc + 2 * a.screen + a.sound + (a.cool === 2 ? 1 : 0),
      12,
    ],
    ["Запас охлаждения", 4 + a.cool * 2 - a.soc * 1.5, 8],
  ];
  $("checkBuild").innerHTML =
    "<small>Учебная оценка · условные шкалы</small><h3>" +
    ["Компактный", "Универсальный", "Большой"][a.screen] +
    " корпус</h3>" +
    metrics
      .map(
        ([n, v, m]) =>
          "<div class=row>" +
          n +
          "<b>" +
          (n === "Масса"
            ? ["Низкая", "Средняя", "Высокая"]
            : ["Низкий", "Средний", "Высокий"])[
            v / m > 0.69 ? 2 : v / m > 0.4 ? 1 : 0
          ] +
          '</b></div><div class=meter><div style="width:' +
          (v / m) * 100 +
          '%"></div></div>',
      )
      .join("") +
    tips.map((t) => "<p>" + t + "</p>").join("");
}
function showBuilds() {
  $("myBuilds").innerHTML =
    projects
      .map(
        (a, i) =>
          "<div><small>Проект " +
          (i + 1) +
          "</small><b>" +
          escapeText(a.title) +
          "</b><p>" +
          optionsLab.map(([k, n, ...items]) => items[a[k]]).join(" · ") +
          '</p><button onclick="draft={...projects[' +
          i +
          "]};desk('make')\">Открыть в конструкторе</button></div>",
      )
      .join("") ||
    "<button onclick=\"desk('make')\">＋ Собрать первый телефон</button>";
}
