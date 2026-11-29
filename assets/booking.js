/* Wexley Roofing sample site: the booking flow.
 * Works entirely in the browser. On "Book my inspection" the booking is saved to
 * localStorage (so the owner view can show it) and nothing is sent anywhere.
 */
(function () {
  "use strict";
  var W = window.Wexley;
  var form = document.querySelector("[data-booking]");
  if (!W || !form) return;

  var state = { problem: null, day: null, win: null };
  var steps = form.querySelectorAll("[data-step]");
  var progress = document.querySelectorAll("[data-prog]");
  var daysBox = form.querySelector("[data-days]");
  var winBox = form.querySelector("[data-windows]");
  var current = "1";

  function $(sel, ctx) { return (ctx || form).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || form).querySelectorAll(sel)); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "icon"); s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#i-" + name);
    s.appendChild(u);
    return s;
  }

  /* ---------- step navigation ---------- */
  function show(step, opts) {
    current = String(step);
    steps.forEach(function (s) { s.hidden = s.getAttribute("data-step") !== current; });
    var n = current === "done" ? 4 : +current;
    progress.forEach(function (p) {
      var i = +p.getAttribute("data-prog");
      p.classList.toggle("is-done", i < n);
      p.classList.toggle("is-current", i === n);
      if (i === n) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
    });
    if (!opts || opts.focus !== false) {
      var t = $('[data-step="' + current + '"] .step-title');
      if (t) t.focus({ preventScroll: true });
      var card = document.getElementById("book");
      if (card) {
        var r = card.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.5) card.scrollIntoView({ block: "start" });
      }
    }
  }

  /* ---------- step 1: problem ---------- */
  $all('input[name="problem"]').forEach(function (r) {
    r.addEventListener("change", function () {
      state.problem = r.value;
      $all("[data-note]").forEach(function (n) { n.hidden = n.getAttribute("data-note") !== r.value; });
      setErr("err-problem", "");
    });
  });

  /* ---------- step 2: day + window ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }
  function availability(d) {
    var iso = W.fmt.iso(d);
    var sat = d.getDay() === 6;
    var out = {};
    Object.keys(W.WINDOWS).forEach(function (k) {
      if (sat && k !== "am") { out[k] = "closed"; return; }
      out[k] = hash(iso + k) % 4 === 0 ? "full" : "open";
    });
    if (!Object.keys(out).some(function (k) { return out[k] === "open"; })) out.am = "open";
    return out;
  }
  var dayList = [];
  (function buildDays() {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    while (dayList.length < 10) {
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
      if (d.getDay() === 0) continue;
      dayList.push(d);
    }
    dayList.forEach(function (day, i) {
      var iso = W.fmt.iso(day);
      var input = el("input", { type: "radio", name: "day", value: iso, id: "day-" + i,
        "aria-label": W.fmt.dayLong(day) + (day.getDay() === 6 ? ", mornings only" : "") });
      var lab = el("label", { "class": "day", "for": "day-" + i }, [
        input,
        el("span", { "class": "dw", "aria-hidden": "true", text: W.fmt.wd(day) }),
        el("span", { "class": "dn", "aria-hidden": "true", text: String(day.getDate()) }),
        el("span", { "class": "dm", "aria-hidden": "true", text: W.fmt.mon(day) })
      ]);
      input.addEventListener("change", function () { state.day = iso; state.win = null; buildWindows(day); setErr("err-when", ""); });
      daysBox.appendChild(lab);
    });
  })();

  function buildWindows(day) {
    winBox.innerHTML = "";
    var av = availability(day);
    Object.keys(W.WINDOWS).forEach(function (k) {
      var w = W.WINDOWS[k];
      var status = av[k];
      var sub = status === "open" ? w.range : status === "full" ? "Full" : "Closed Sat";
      var input = el("input", { type: "radio", name: "win", value: k, id: "win-" + k,
        "aria-label": w.label + ", " + w.range + (status === "open" ? "" : status === "full" ? ", full" : ", closed on Saturday") });
      if (status !== "open") input.disabled = true;
      input.addEventListener("change", function () { state.win = k; setErr("err-when", ""); });
      winBox.appendChild(el("label", { "class": "win", "for": "win-" + k }, [
        input, el("b", { "aria-hidden": "true", text: w.label }), el("span", { "aria-hidden": "true", text: sub })
      ]));
    });
  }
  winBox.appendChild(el("p", { "class": "windows-empty", text: "Pick a day first, then a window." }));

  /* ---------- errors ---------- */
  function setErr(id, msg, input) {
    var e = document.getElementById(id);
    if (e) e.textContent = msg;
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    }
  }

  /* ---------- step 3: details ---------- */
  var f = {
    name: $("#bk-name"), phone: $("#bk-phone"), email: $("#bk-email"),
    street: $("#bk-street"), zip: $("#bk-zip"), notes: $("#bk-notes")
  };
  f.phone.addEventListener("blur", function () {
    var d = f.phone.value.replace(/\D/g, "");
    if (d.length === 10 || (d.length === 11 && d[0] === "1")) f.phone.value = W.fmt.phone(d);
  });
  f.zip.addEventListener("input", function () {
    var z = f.zip.value.replace(/\D/g, "").slice(0, 5);
    var hint = document.getElementById("hint-zip");
    if (z.length === 5 && !inArea(z)) hint.textContent = "That ZIP is outside our usual area. Book anyway and we will call you about it.";
    else hint.textContent = "";
  });
  function inArea(z) { return /^35(7\d\d|8\d\d|61[1-4])$/.test(z); }
  Object.keys(f).forEach(function (k) {
    f[k].addEventListener("input", function () {
      if (f[k].getAttribute("aria-invalid") === "true") validateField(k);
    });
  });
  function validateField(k) {
    var v = f[k].value.trim();
    var msg = "";
    if (k === "name" && v.length < 2) msg = "Enter your name so the inspector knows who to ask for.";
    if (k === "phone") {
      var d = v.replace(/\D/g, "");
      if (d.length === 11 && d[0] === "1") d = d.slice(1);
      if (d.length !== 10) msg = "Enter a 10-digit phone number, like 256-555-0123.";
    }
    if (k === "email") {
      var pref = (form.querySelector('input[name="contact"]:checked') || {}).value;
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "That email address looks incomplete.";
      else if (!v && pref === "email") msg = "Add an email address, or pick text or call instead.";
    }
    if (k === "street" && v.length < 4) msg = "Enter the street address of the house.";
    if (k === "zip" && !/^\d{5}$/.test(v)) msg = "Enter a 5-digit ZIP code.";
    if (k === "notes") return true;
    setErr("err-" + k, msg, f[k]);
    return !msg;
  }
  $all('input[name="contact"]').forEach(function (r) {
    r.addEventListener("change", function () { if (f.email.getAttribute("aria-invalid") === "true" || r.value === "email") validateField("email"); });
  });

  function fillSummary() {
    var d = state.day ? W.fmt.fromIso(state.day) : null;
    $("[data-sum-problem]").textContent = state.problem ? W.PROBLEMS[state.problem].long : "";
    $("[data-sum-when]").textContent = d && state.win ? W.fmt.dayShort(d) + ", " + W.WINDOWS[state.win].range : "";
  }

  /* ---------- buttons ---------- */
  form.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.hasAttribute("data-next")) {
      if (current === "1") {
        if (!state.problem) { setErr("err-problem", "Pick the one that fits best. You can explain more on step 3."); $('input[name="problem"]').focus(); return; }
        show(2);
      } else if (current === "2") {
        if (!state.day) { setErr("err-when", "Pick a day."); $('input[name="day"]').focus(); return; }
        if (!state.win) { setErr("err-when", "Pick a time window for that day."); var w = $('input[name="win"]:not(:disabled)'); if (w) w.focus(); return; }
        fillSummary();
        show(3);
      }
    }
    if (t.hasAttribute("data-back")) show(Math.max(1, +current - 1));
    if (t.hasAttribute("data-edit")) { fillSummary(); show(3); }
    if (t.hasAttribute("data-clear")) {
      W.store.remove(W.KEYS.booking); W.store.remove(W.KEYS.owner);
      form.removeAttribute("data-editing"); booking = null;
      form.reset(); state = { problem: null, day: null, win: null };
      $all("[data-note]").forEach(function (n) { n.hidden = true; });
      winBox.innerHTML = ""; winBox.appendChild(el("p", { "class": "windows-empty", text: "Pick a day first, then a window." }));
      show(1);
    }
    if (t.hasAttribute("data-ics")) downloadIcs();
  });

  /* ---------- submit ---------- */
  var booking = null;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (current !== "3") return;
    var order = ["name", "phone", "email", "street", "zip"];
    var firstBad = null;
    order.forEach(function (k) { if (!validateField(k) && !firstBad) firstBad = f[k]; });
    if (firstBad) { firstBad.focus(); return; }
    var prev = W.store.get(W.KEYS.booking);
    var sameRef = prev && prev.ref && form.getAttribute("data-editing") === "1";
    booking = {
      ref: sameRef ? prev.ref : "WX-" + (1000 + Math.floor(Math.random() * 9000)),
      createdAt: new Date().toISOString(),
      problem: state.problem,
      day: state.day,
      win: state.win,
      name: f.name.value.trim(),
      phone: W.fmt.phone(f.phone.value),
      email: f.email.value.trim(),
      street: f.street.value.trim(),
      zip: f.zip.value.trim(),
      contact: (form.querySelector('input[name="contact"]:checked') || { value: "text" }).value,
      notes: f.notes.value.trim(),
      estimate: W.store.get(W.KEYS.estimate) || null
    };
    W.store.set(W.KEYS.booking, booking);
    W.store.remove(W.KEYS.owner);
    form.setAttribute("data-editing", "1");
    renderDone(booking);
    show("done");
  });

  function renderDone(b) {
    var d = W.fmt.fromIso(b.day);
    var w = W.WINDOWS[b.win];
    var first = b.name.split(/\s+/)[0];
    $("[data-done-name]").textContent = first;
    $("[data-done-when]").textContent = W.fmt.dayLong(d);
    $("[data-done-window]").textContent = "Arrival window: " + w.range;
    $("[data-done-address]").textContent = b.street + ", " + b.zip;
    $("[data-done-problem]").textContent = W.PROBLEMS[b.problem].long;
    $("[data-done-contact]").textContent = W.CONTACT[b.contact] + " " + (b.contact === "email" ? b.email : b.phone);
    $("[data-done-ref]").textContent = b.ref;
    var how = b.contact === "email" ? "email" : b.contact === "call" ? "call" : "text";
    $("[data-done-dayb4]").textContent = "We " + how + " you the day before to confirm.";
    var link = $("[data-owner-link]");
    link.setAttribute("href", "owner.html#b=" + W.encode(b));
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function downloadIcs() {
    var b = booking || W.store.get(W.KEYS.booking);
    if (!b) return;
    var d = W.fmt.fromIso(b.day);
    var w = W.WINDOWS[b.win];
    var ymd = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + "00Z";
    var esc = function (s) { return String(s).replace(/[\\;,]/g, function (m) { return "\\" + m; }).replace(/\n/g, "\\n"); };
    var ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wexley Roofing sample site//EN", "BEGIN:VEVENT",
      "UID:" + b.ref + "@wexley-sample.invalid",
      "DTSTAMP:" + stamp,
      "DTSTART:" + ymd + "T" + pad(w.start) + "0000",
      "DTEND:" + ymd + "T" + pad(w.end) + "0000",
      "SUMMARY:" + esc("Free roof inspection window (Wexley Roofing, sample)"),
      "LOCATION:" + esc(b.street + ", " + b.zip),
      "DESCRIPTION:" + esc("Sample booking " + b.ref + " from a portfolio demo site. Wexley Roofing is a made-up company and nobody is coming."),
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    var blob = new Blob([ics], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wexley-inspection-" + b.ref + ".ics";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- prefill from a link like index.html?need=replace#book ---------- */
  var need = new URLSearchParams(window.location.search).get("need");
  if (need && W.PROBLEMS[need]) {
    var r = form.querySelector('input[name="problem"][value="' + need + '"]');
    if (r) { r.checked = true; r.dispatchEvent(new Event("change")); }
  }
  show(1, { focus: false });
})();
