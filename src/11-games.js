const kinds = [
  ["assemble", "Собери телефон", "Размести модули в корпусе."],
  ["repair", "Найди неисправность", "Пойми, какой модуль проверить."],
  ["guess", "Угадай смартфон", "Вращай модель и ищи подсказки."],
  ["cpu", "Угадай чип", "Сопоставь телефон и процессор."],
  ["battle", "Битва смартфонов", "Предскажи победителя теста."],
  ["quiz", "Викторина", "Проверь, как всё работает."],
];
const repairs = [
  [
    "В наушниках звук есть, а нижний источник звука молчит. Какой модуль проверишь первым?",
    9,
  ],
  [
    "Телефон звонит и воспроизводит звуки. Тактильный отклик включён, но толчков нет.",
    8,
  ],
  [
    "При подключении кабеля нет зарядки, зато беспроводная работает. Кабель исправен.",
    10,
  ],
  ["На снимке экрана всё в порядке, но ты видишь полосу на самом телефоне.", 0],
  [
    "Заряд за минуты падает до нуля даже в режиме полёта. Какой модуль отвечает за запас энергии?",
    6,
  ],
  [
    "Вместо фотографии с заднего объектива получается чёрный кадр. Фронтальная съёмка работает.",
    5,
  ],
];
const quiz = [
  [
    "Где остаются снимки после выключения?",
    "Во флеш-памяти",
    "В оперативной памяти",
    "В шлейфе",
    "В динамике",
  ],
  [
    "Что означает 120 Гц у дисплея?",
    "До 120 обновлений экрана за секунду",
    "120 цветов",
    "120 кадров у любой игры",
    "120 минут работы",
  ],
  [
    "Что преобразует свет в электрические сигналы?",
    "Матрица камеры",
    "Динамик",
    "Аккумулятор",
    "Вибромотор",
  ],
  [
    "Зачем нужен GPU?",
    "Вычислять графику",
    "Копить заряд",
    "Измерять свет",
    "Подключать кабель",
  ],
  ["Что измеряют в ваттах?", "Мощность", "Массу", "Разрешение", "Громкость"],
  [
    "Что такое троттлинг?",
    "Снижение частоты под нагрузкой",
    "Оптический зум",
    "Быстрая зарядка",
    "Связь через Wi-Fi",
  ],
  [
    "Когда корректнее сравнивать баллы AnTuTu?",
    "На одной платформе в одной версии",
    "В любых версиях",
    "Только по цвету корпуса",
    "Если совпадает масса",
  ],
  [
    "Что хранит данные запущенной игры?",
    "Оперативная память",
    "Антенна",
    "Телеобъектив",
    "Линза",
  ],
  [
    "Зачем нужен телеобъектив?",
    "Укрупнять удалённые предметы",
    "Расширять поле зрения",
    "Быстрее заряжать",
    "Повышать громкость",
  ],
];
const shuffle = (xs) => {
  let a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[j], a[i]] = [a[i], a[j]];
  }
  return a;
};
let previousQuestion = "";
function games() {
  $("content").innerHTML =
    '<div class="row flash"><div><b>Уровень ' +
    (1 + Math.floor(progress.xp / 50)) +
    "</b> · " +
    progress.xp +
    ' опыта<div class=meter><div style="width:' +
    (progress.xp % 50) * 2 +
    '%"></div></div>До следующего уровня ' +
    (50 - (progress.xp % 50)) +
    "</div><div>Серия · " +
    progress.streak +
    "<br>Медали · " +
    progress.won.length +
    " / 6</div></div><div class=cards>" +
    kinds
      .map(
        ([id, n, d]) =>
          "<button onclick=\"game('" +
          id +
          "')\"><small>" +
          (progress.won.includes(id) ? "★ Медаль получена" : "＋10 опыта") +
          "</small><b>" +
          n +
          "</b>" +
          d +
          "</button>",
      )
      .join("") +
    "</div><p>За правильный ответ получаешь опыт и медаль за пройденный режим. Задания усложняются на следующих уровнях.</p>";
}
function reward(ok) {
  progress.streak = ok ? progress.streak + 1 : 0;
  if (ok) {
    progress.xp += 10;
    if (!progress.won.includes(gameKind)) progress.won.push(gameKind);
  }
  save("progress", progress);
}
function game(k) {
  gameKind = k;
  clearRig();
  $("content").innerHTML =
    "<div class=strip><button onclick=\"desk('play')\">← Все игры</button><strong>" +
    kinds.find((x) => x[0] === k)[1] +
    "</strong><span id=xp>" +
    progress.xp +
    " опыта</span></div><div id=task></div><div id=outcome role=status></div>";
  if (k === "assemble") return assembly();
  let count = progress.xp >= 50 ? 4 : 3,
    question,
    opts,
    why = "",
    pic;
  let pick = (arr) =>
    shuffle(arr).find((x) => String(x) !== previousQuestion) ?? arr[0];
  if (k === "repair") {
    let r = pick(repairs);
    previousQuestion = String(r);
    question = r[0];
    let idx = r[1];
    opts = [
      parts[idx][0],
      ...shuffle(parts.filter((x, i) => i !== idx && i !== 7).map((a) => a[0])),
    ];
    why =
      parts[idx][1] +
      " В реальном телефоне возможны другие причины. Это учебная задача.";
  } else if (k === "quiz") {
    let r = pick(progress.xp < 50 ? quiz.slice(0, 6) : quiz);
    previousQuestion = String(r);
    [question, ...opts] = r;
    why = "Правильный ответ — " + opts[0] + ".";
  } else if (k === "cpu") {
    let a = pick(
      phones.filter((x) => x.score && x.id !== Number(previousQuestion)),
    );
    previousQuestion = String(a.id);
    question = "Какой процессор у " + a.n + "?";
    opts = [a.c, ...shuffle(unique("c").filter((x) => x !== a.c))];
    why = a.n + " работает на " + a.c + ".";
  } else if (k === "battle") {
    let arr = shuffle(phones.filter((x) => x.group === "Android V12")),
      a = arr[0],
      b = arr.find((x) => x.score !== a.score);
    if (b.score > a.score) [a, b] = [b, a];
    question = "Кто набрал больше баллов AnTuTu V12 на Android?";
    opts = [a.n, b.n];
    why =
      [a, b].map((x) => x.n + " — " + fmt(x.score)).join(". ") +
      ". В другой конфигурации результат может отличаться.";
  } else {
    let pool = [
      phones[2],
      phones[9],
      phones[12],
      phones.find((a) => a.n === "RedMagic 10 Pro"),
      phones.find((a) => a.n === "Xiaomi 15 Ultra"),
    ].filter(Boolean);
    pic = shuffle(pool).find((a) => a.n !== previousQuestion);
    previousQuestion = pic.n;
    question =
      "Узнаешь модель? Подсказки — " + pic.c + " и экран " + pic.d + "″.";
    opts = [pic.n, ...shuffle(pool.filter((a) => a !== pic).map((a) => a.n))];
    why = pic.n + ". Расположение камер и цвет на макете условны.";
  }
  let right = opts[0];
  $("task").innerHTML =
    "<h3>" +
    question +
    "</h3>" +
    (pic ? "<div class=turntable id=rig></div>" : "") +
    "<div id=answers></div>";
  if (pic) rig("rig", [pic], null, true);
  shuffle(opts.slice(0, count)).forEach((n) => {
    let b = document.createElement("button");
    b.className = "answer";
    b.textContent = n;
    b.onclick = () => {
      let ok = n === right;
      reward(ok);
      for (let a of $("answers").children) {
        a.disabled = true;
        if (a.textContent === right) a.classList.add("good");
      }
      if (!ok) b.classList.add("bad");
      finishGame(ok, why);
    };
    $("answers").append(b);
  });
}
function finishGame(ok, why) {
  $("xp").textContent = progress.xp + " опыта";
  $("outcome").innerHTML =
    "<div class=flash><b>" +
    (ok ? "Верно! +10 опыта" : "Попробуй ещё") +
    "</b><p>" +
    why +
    '</p></div><button class=orange onclick="game(gameKind)">Ещё задание →</button>';
}
function assembly() {
  const slots = [
    [5, "Ловит свет"],
    [3, "Выполняет команды"],
    [6, "Хранит энергию"],
    [8, "Создаёт вибрацию"],
    [9, "Издаёт звук"],
    [10, "Подключает кабель"],
  ];
  let picked = null,
    done = 0;
  $("task").innerHTML =
    "<p>Перетяни деталь на её место или нажми сначала на деталь, затем на подсказку в корпусе. Это учебная головоломка.</p><div class=split><div id=pieces></div><div id=board></div></div>";
  function pick(i) {
    picked = i;
    for (let b of $("pieces").children)
      b.classList.toggle("chosen", +b.value === i);
  }
  for (let [id] of shuffle(slots)) {
    let b = document.createElement("button");
    b.draggable = true;
    b.value = id;
    b.className = "answer";
    b.textContent = parts[id][0];
    b.id = "piece" + id;
    b.onclick = () => pick(id);
    b.ondragstart = (e) => {
      pick(id);
      e.dataTransfer.setData("text/plain", String(id));
    };
    $("pieces").append(b);
  }
  for (let [id, hint] of slots) {
    let b = document.createElement("button");
    b.className = "slot";
    b.textContent = hint;
    b.ondragover = (e) => e.preventDefault();
    b.onclick = b.ondrop = (e) => {
      e.preventDefault();
      if (b.disabled) return;
      if (picked !== id) {
        $("outcome").textContent =
          picked == null
            ? "Сначала выбери деталь."
            : "Эта деталь выполняет другую работу. Попробуй ещё.";
        return;
      }
      b.disabled = true;
      b.classList.add("filled");
      b.textContent = parts[id][0];
      $("piece" + id).disabled = true;
      pick(null);
      $("outcome").textContent = "Готово " + ++done + " из " + slots.length;
      if (done === slots.length) {
        reward(true);
        finishGame(true, "Все модули на месте!");
      }
    };
    $("board").append(b);
  }
}

initLab();
const query = new URLSearchParams(location.search);
const startPhone = phones.find(a=>a.n===query.get("phone")) || phones.find(a=>a.n==="RedMagic 10 Pro");
load(startPhone.id);
const second = phones.find(a=>a.n===query.get("vs"));
if(second && second!==startPhone) compareWith(second.id);
if(renderer && ["5","6"].includes(query.get("part"))) $("parts").children[Number(query.get("part"))].click();
if (renderer) {
  resize();
  draw();
}
