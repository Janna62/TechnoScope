const speech = window.speechSynthesis,
  Hearing = window.SpeechRecognition || window.webkitSpeechRecognition;
let ear = null,
  consent = false,
  voiceTimer,
  utterance = null;
const dock = $("talk"),
  homeDock = $("talkHome");
function dockAt(el) {
  el.append(dock);
}
function placeVoice() {
  dockAt(
    $("modal").open
      ? $("compareVoice")
      : $("library").open
        ? $("libraryVoice")
        : $("stage").classList.contains("full")
          ? $("stage")
          : homeDock,
  );
}
for (const id of ["modal", "library"]) {
  const dlg = $(id),
    show = dlg.showModal.bind(dlg);
  dlg.showModal = () => {
    show();
    placeVoice();
  };
  dlg.addEventListener("close", placeVoice);
  dlg.addEventListener("cancel", stopTalking);
}
new MutationObserver(placeVoice).observe($("stage"), {
  attributes: true,
  attributeFilter: ["class"],
});
function stopTalking() {
  utterance = null;
  speech?.cancel();
  $("silence").hidden = true;
}
function cancelEar() {
  const prev = ear;
  ear = null;
  clearTimeout(voiceTimer);
  if (prev) prev.abort();
  $("speak").classList.remove("waiting");
  $("micText").textContent = "Говорить";
  $("speak").setAttribute("aria-pressed", "false");
}
function feedback(t) {
  $("vtext").textContent = t;
}
function tell(t, force = false) {
  stopTalking();
  feedback(t);
  if (!speech) {
    if (force) feedback(t + " В этом браузере озвучка недоступна.");
    return;
  }
  if (!force && !$("sound").checked) return;
  const u = new SpeechSynthesisUtterance(t);
  utterance = u;
  u.lang = "ru-RU";
  u.rate = 0.97;
  const voices = speech.getVoices().filter((v) => /^ru/i.test(v.lang));
  if (voices.length) u.voice = voices.find((v) => v.localService) || voices[0];
  $("silence").hidden = false;
  u.onend = u.onerror = (e) => {
    if (utterance === u) {
      $("silence").hidden = true;
      utterance = null;
      if (e.type === "error")
        feedback(
          t +
            " Озвучка недоступна. Проверь русский голос в настройках устройства.",
        );
    }
  };
  speech.speak(u);
}
$("silence").onclick = stopTalking;
$("sound").onchange = () => {
  if (!$("sound").checked) stopTalking();
};
function closeSheets() {
  for (let id of ["modal", "library"]) if ($(id).open) $(id).close();
  placeVoice();
}
function partRead(force = false) {
  tell($("part").textContent + ". " + $("info").textContent, force);
}
function focused() {
  closeSheets();
  if (!renderer) {
    tell("Для просмотра модели нужен WebGL.");
    return false;
  }
  switchView(true);
  if (!$("stage").classList.contains("full") && innerWidth < 721)
    $("stage").scrollIntoView({ block: "center" });
  return true;
}
