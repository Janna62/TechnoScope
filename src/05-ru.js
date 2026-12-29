const words = [
  "ноль",
  "один",
  "два",
  "три",
  "четыре",
  "пять",
  "шесть",
  "семь",
  "восемь",
  "девять",
  "десять",
  "одиннадцать",
  "двенадцать",
  "тринадцать",
  "четырнадцать",
  "пятнадцать",
  "шестнадцать",
  "семнадцать",
  "восемнадцать",
  "девятнадцать",
  "двадцать",
  "тридцать",
  "сорок",
  "пятьдесят",
  "шестьдесят",
  "семьдесят",
  "восемьдесят",
  "девяносто",
];
function spoken(s) {
  let chunks = s
      .toLowerCase()
      .replace(/ё/g, "е")
      .replace(/[?!.,:;()«»–—-]/g, " ")
      .replace(/ред\s*м[еэ]джик/g, "redmagic")
      .replace(/р[еэ]д\s*ми/g, "redmi")
      .replace(/ван\s*пл[аоую]с/g, "oneplus")
      .replace(/ай\s*фон/g, "iphone")
      .replace(/ан\s*ту\s*ту|анту ту|антуту|antutu/g, "antutu")
      .replace(/самсунг\s+галакси/g, "галакси")
      .replace(/гугл\s+пиксель/g, "пиксель")
      .replace(/\s+/g, " ")
      .trim()
      .split(" "),
    out = [];
  for (let i = 0; i < chunks.length; i++) {
    let n = words.indexOf(chunks[i]);
    if (n >= 20) {
      n = (n - 18) * 10;
      let j = words.indexOf(chunks[i + 1]);
      if (j > 0 && j < 10) {
        n += j;
        i++;
      }
    }
    out.push(n >= 0 ? String(n) : chunks[i]);
  }
  return out
    .join(" ")
    .replace(/^(?:пожалуйста |можешь |давай |покажи мне |открой мне )+/, "")
    .replace(/ пожалуйста$/, "");
}
function lookup(s) {
  let q = s
    .replace(
      /^(?:(?:открой|найди|покажи|телефон|смартфон|модель|apple|эппл) )+/,
      "",
    )
    .replace(/^самсунг (эс|s|а|a)\s*(?=\d)/, "галакси $1");
  if (!q) return [];
  let arr = search(q),
    k = key(q),
    exact = arr.filter((a) => a.key === k);
  return exact.length ? exact : arr;
}
const partTests = [
  /экран|диспле/,
  /рамк/,
  /плат[уаые]/,
  /процессор|чип/,
  /памят|накопител/,
  /камер|объектив/,
  /аккумулятор|батаре/,
  /вентилятор|кулер|катушк|беспроводн/,
  /вибр/,
  /динамик/,
  /разъем|порт заряд|ю эс би|usb/,
  /крышк|задн.+панел/,
];
function command(raw) {
  let s = spoken(raw)
    .replace(/ван плюс/g, "oneplus")
    .replace(/ан туту/g, "antutu");
  if (!s) return;
  $("hints").hidden = true;
  $("heard").textContent = "«" + raw.slice(0, 110) + "»";
  $("heard").hidden = false;
  if (/^(стоп|тихо|хватит|замолчи)$/.test(s)) {
    stopTalking();
    feedback("Остановлено.");
    return;
  }
  if (/сравни/.test(s)) {
    let names = s
        .replace(/^.*?сравни(?:ть)? /, "")
        .split(/ (?:и|с|против|или) /),
      a = names.length > 1 ? lookup(names[0]) : [p],
      b = lookup(names.at(-1));
    if (a.length !== 1 || b.length !== 1 || a[0] === b[0])
      return tell(
        "Назови две разные модели полностью. Например, сравни айфон пятнадцать и айфон пятнадцать про.",
      );
    closeSheets();
    if (a[0] !== p) openPhone(a[0].id);
    compareWith(b[0].id);
    let x = b[0],
      summary = $("result").querySelectorAll("p");
    return tell(
      p.n +
        " и " +
        x.n +
        ". " +
        [...summary]
          .slice(0, 2)
          .map((el) => el.textContent)
          .join(" "),
    );
  }
  if (/antutu|балл|результат тест/.test(s)) {
    let name = s
        .split("antutu")
        .at(-1)
        .replace(/^(?:\s*(?:у|для|на)\s+)/, "")
        .trim(),
      a = name && s.includes("antutu") ? lookup(name) : [];
    if (a.length === 1) {
      closeSheets();
      openPhone(a[0].id);
    } else if (name && s.includes("antutu") && /\d/.test(name))
      return tell("Уточни модель телефона.");
    return tell(
      p.score
        ? p.n +
            ". Антуту, версия " +
            p.v.slice(1) +
            ". Результат " +
            p.score +
            " баллов."
        : "Для " + p.n + " пока нет проверенного результата.",
    );
  }
  if (/^(что ты умеешь|помощь|команды)/.test(s))
    return tell(
      "Я умею искать и сравнивать телефоны, показывать детали и читать объяснения. Скажи, например, покажи батарею.",
    );
  if (/^(назад|закрой|верни телефон)/.test(s)) {
    if ($("modal").open || $("library").open) closeSheets();
    else if (focused() && solo) $("solo").click();
    return tell("Готово.");
  }
  if (/характеристик|расскажи (?:про|о) телефон/.test(s)) {
    closeSheets();
    $("details").click();
    return tell(
      p.n +
        ". Процессор " +
        p.c +
        ". Диагональ " +
        String(p.d).replace(".", ",") +
        " дюйма. Вес " +
        p.w +
        " граммов." +
        (p.bat ? " Ёмкость батареи " + p.bat + " миллиампер-часов." : ""),
    );
  }
  if (
    /^(прочитай|озвучь|объясни|что это|зачем это)/.test(s) &&
    !partTests.some((r) => r.test(s))
  )
    return partRead();
  const id = partTests.findIndex((r) => r.test(s));
  if (id >= 0) {
    if (id === 7 && ((p.extra && !fan) || fan !== /вентилятор|кулер/.test(s)))
      return tell("Эта деталь не показана на схеме " + p.n + ".");
    if (!focused()) return;
    if (solo) $("solo").click();
    $("parts").children[id].click();
    if (/отдельно|поближе|увелич/.test(s)) $("solo").click();
    return partRead();
  }
  if (/разбер|разобра|собер|собра|внутри|открой корпус/.test(s)) {
    if (!focused()) return;
    let n = /разбер|разобра/.test(s)
      ? 2
      : /внутри|открой корпус/.test(s)
        ? 1
        : 0;
    document.querySelectorAll("nav button")[n].click();
    return tell(
      [
        "Телефон собран.",
        "Вот что внутри.",
        "Телефон разобран. Выбери деталь.",
      ][n],
    );
  }
  if (/приблиз|увелич|отдал|уменьш|повер|крути|сброс|покрути/.test(s)) {
    if (!focused()) return;
    if (/сброс/.test(s)) reset();
    else if (/повер|крути/.test(s)) {
      let d = /лево|вверх/.test(s) ? -1 : 1;
      root.rotation[/вверх|вниз/.test(s) ? "x" : "y"] += (d * Math.PI) / 4;
      dirty = true;
    } else viewer.scale(/отдал|уменьш/.test(s) ? 0.625 : 1.6);
    return tell("Готово.");
  }
  if (/каталог/.test(s)) {
    closeSheets();
    library();
    return tell("Каталог открыт. Назови телефон.");
  }
  let found = lookup(s);
  if (found.length === 1) {
    closeSheets();
    openPhone(found[0].id);
    return tell("Открываю " + p.n + ".");
  }
  if (found.length) {
    closeSheets();
    library(s.replace(/^(открой|найди|покажи) /, ""));
    return tell("Нашлось несколько вариантов. Назови модель полностью.");
  }
  tell(
    "Не получилось распознать команду. Попробуй сказать «Открой айфон пятнадцать про» или выбери пример.",
  );
}
