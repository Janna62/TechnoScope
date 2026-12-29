function command(raw) {
  const s = raw.toLowerCase().replace(/[?.!]/g, "").trim();
  $("hints").hidden = true;
  $("heard").textContent = raw.slice(0, 110);
  $("heard").hidden = false;
  if (s === "stop") return stopTalking();
  if (s.includes("antutu"))
    return tell(
      p.score ? p.n + " " + p.group + " " + p.score : "No verified score",
    );
  if (s.startsWith("compare ")) {
    const pair = s
      .slice(8)
      .split(/ and | with | versus /)
      .map((name) => search(name)[0]);
    if (pair.length === 2 && pair.every(Boolean)) {
      closeSheets();
      openPhone(pair[0].id);
      compareWith(pair[1].id);
      return;
    }
  }
  if (s.includes("catalog")) return library();
  if (!focused()) return;
  if (s.includes("zoom")) return viewer.scale(s.includes("out") ? 0.625 : 1.6);
  if (s.includes("rotate")) {
    root.rotation.y += Math.PI / 4;
    dirty = true;
    return;
  }
  if (s.includes("reset")) return reset();
  if (/assemble|inside|take apart/.test(s)) {
    mode(
      /disassemble|take apart/.test(s) ? 100 : s.includes("inside") ? 50 : 0,
    );
    return;
  }
  let i = [
    /screen|display/,
    /frame/,
    /board/,
    /processor|chip|cpu/,
    /storage|memory/,
    /camera/,
    /battery/,
    /fan|coil/,
    /vibration/,
    /speaker/,
    /port/,
    /cover/,
  ].findIndex((r) => r.test(s));
  if (i >= 0) {
    if (solo) $("solo").click();
    $("parts").children[i].click();
    if (s.includes("alone")) $("solo").click();
    return partRead();
  }
  let a = search(s.replace(/^(open|show|find) /, ""))[0];
  if (a) {
    openPhone(a.id);
    return tell(a.n);
  }
  tell("Try saying open iPhone 15 Pro.");
}
