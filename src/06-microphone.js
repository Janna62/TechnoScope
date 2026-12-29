function listen() {
  if (ear) {
    cancelEar();
    feedback("Микрофон выключен.");
    return;
  }
  stopTalking();
  if (!Hearing) {
    feedback(
      "Браузер не поддерживает голосовой ввод. Попробуй Chrome или нажми на пример команды.",
    );
    $("hints").hidden = false;
    return;
  }
  if (!consent) {
    $("privacy").hidden = false;
    return;
  }
  const r = new Hearing();
  ear = r;
  r.lang = "ru-RU";
  r.continuous = false;
  r.interimResults = false;
  r.maxAlternatives = 1;
  $("speak").classList.add("waiting");
  $("micText").textContent = "Стоп";
  $("speak").setAttribute("aria-pressed", "true");
  $("heard").hidden = true;
  feedback("Включаю микрофон…");
  r.onstart = () => {
    if (ear === r) feedback("Слушаю одну команду…");
  };
  r.onresult = (e) => {
    if (ear !== r) return;
    const phrase = e.results[0][0].transcript;
    cancelEar();
    command(phrase);
  };
  r.onerror = (e) => {
    if (ear !== r) return;
    cancelEar();
    feedback(
      {
        "not-allowed":
          "Микрофон недоступен. Проверь разрешение в браузере и настройках устройства.",
        "service-not-allowed":
          "Браузер запретил распознавание речи. Попробуй Chrome.",
        "audio-capture": "Не удалось включить микрофон.",
        network:
          "Распознавание недоступно. Проверь интернет или выбери команду ниже.",
        "no-speech": "Не услышал команду. Нажми и повтори.",
      }[e.error] || "Не удалось распознать речь. Попробуй ещё раз.",
    );
    $("hints").hidden = false;
  };
  r.onend = () => {
    if (ear === r) {
      cancelEar();
      feedback("Не услышал команду. Попробуй ещё раз.");
    }
  };
  try {
    r.start();
    voiceTimer = setTimeout(() => {
      if (ear === r) {
        cancelEar();
        feedback("Микрофон выключен. Нажми, чтобы повторить.");
      }
    }, 15000);
  } catch {
    cancelEar();
    feedback("Микрофон недоступен. Попробуй Chrome.");
  }
}
$("speak").onclick = listen;
$("allowVoice").onclick = () => {
  consent = true;
  $("privacy").hidden = true;
  listen();
};
$("later").onclick = () => ($("privacy").hidden = true);
$("helpVoice").onclick = () => ($("hints").hidden = !$("hints").hidden);
$("readPart").onclick = () => {
  cancelEar();
  partRead(true);
};
for (const t of [
  "Открой айфон 15 про",
  "Покажи процессор отдельно",
  "Зачем нужна батарея?",
  "Разбери телефон",
  "Приблизь",
  "Сколько баллов Антуту?",
  "Сравни POCO F8 Ultra и OnePlus 15",
]) {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = () => {
    cancelEar();
    command(t);
  };
  $("hints").append(b);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelEar();
    stopTalking();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cancelEar();
    stopTalking();
    $("privacy").hidden = true;
    $("hints").hidden = true;
  }
});
