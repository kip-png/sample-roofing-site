/* Wexley Roofing sample site: the owner view (a demonstration).
 * It reads the booking made on the home page (localStorage, or the #b= link)
 * and writes three drafts from it with plain templates in this file. In a real
 * setup an AI assistant would write the drafts. Either way, nothing goes out
 * until a person checks it and presses approve. Here nothing goes out at all.
 */
(function () {
  "use strict";
  var W = window.Wexley;
  var app = document.querySelector("[data-owner]");
  if (!W || !app) return;

  function $(sel, ctx) { return (ctx || app).querySelector(sel); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "className") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(name) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", "icon"); s.setAttribute("aria-hidden", "true");
    var u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#i-" + name); s.appendChild(u);
    return s;
  }

  /* ---------- which booking? ---------- */
  var booking = null, isSample = false;
  var m = window.location.hash.match(/#b=([^&]+)/);
  if (m) booking = W.decode(m[1]);
  if (!booking) booking = W.store.get(W.KEYS.booking);
  if (!booking || !booking.day || !W.PROBLEMS[booking.problem]) {
    isSample = true;
    var d = new Date(); d.setDate(d.getDate() + 2); if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    var made = new Date(); made.setMinutes(made.getMinutes() - 6);
    booking = {
      ref: "WX-2047", createdAt: made.toISOString(), problem: "storm", day: W.fmt.iso(d), win: "am",
      name: "Lorna Pickett", phone: "(256) 555-0187", email: "", street: "1418 Example Ridge Dr", zip: "35801",
      contact: "text", notes: "Back gate sticks. Dog is friendly.",
      estimate: null
    };
  }
  var est = booking.estimate || null;
  var first = booking.name.split(/\s+/)[0];
  var visit = W.fmt.fromIso(booking.day);
  var win = W.WINDOWS[booking.win];
  var created = new Date(booking.createdAt);
  var inArea = /^35(7\d\d|8\d\d|61[1-4])$/.test(booking.zip);

  /* ---------- header + banner ---------- */
  $("[data-sample-flag]").hidden = !isSample;
  $("[data-o-title]").textContent = isSample ? "Sample booking: " + booking.name : "New booking: " + booking.name;
  $("[data-o-meta]").textContent = "Came in " + (sameDay(created, new Date()) ? "today" : W.fmt.dayShort(created)) + " at " + W.fmt.time(created) + ". Reference " + booking.ref + ".";
  function sameDay(a, b) { return a.toDateString() === b.toDateString(); }

  /* ---------- job card ---------- */
  var job = $("[data-job]");
  function jrow(k, v, node) {
    return el("div", null, [el("dt", { text: k }), node ? el("dd", null, [node]) : el("dd", { text: v })]);
  }
  job.appendChild(jrow("Problem", W.PROBLEMS[booking.problem].long));
  job.appendChild(jrow("Visit", W.fmt.dayLong(visit) + ", " + win.range));
  job.appendChild(jrow("Address", booking.street + ", " + booking.zip + (inArea ? "" : " (outside usual area)")));
  job.appendChild(jrow("Phone", "", el("a", { href: "tel:" + booking.phone.replace(/\D/g, ""), text: booking.phone })));
  job.appendChild(jrow("Email", booking.email || "Not given"));
  job.appendChild(jrow("Prefers", W.CONTACT[booking.contact] || "Text"));
  job.appendChild(jrow("Notes", booking.notes ? "\u201C" + booking.notes + "\u201D" : "None"));
  job.appendChild(jrow("Estimate", est ? W.fmt.money(est.low) + " to " + W.fmt.money(est.high) + ", " + est.labels.material.toLowerCase() + ", about " + est.squares + " sq" : "Did not use the online estimate"));

  /* ---------- questions the drafts could not answer ---------- */
  var qs = [];
  if (booking.problem === "leak") qs.push("Is water coming in right now? If yes, call today about a tarp instead of waiting for the visit.");
  if (booking.problem === "storm") { qs.push("Has an insurance claim been opened? No claim number was given."); qs.push("What day was the storm? The insurer will ask."); }
  if (booking.problem === "replace") qs.push(est ? "Material: picked " + est.labels.material.toLowerCase() + " online. Confirm at the inspection." : "No material picked yet. Bring samples.");
  if (booking.problem === "check") qs.push("Is this for a home sale? If so, what is the closing date?");
  if (!booking.notes) qs.push("No access notes. Ask about gates and dogs when they reply.");
  else qs.push("Read their note before the visit: \u201C" + booking.notes + "\u201D");
  if (!booking.email) qs.push("No email given. Send the report by text, or ask for an email address.");
  if (!inArea) qs.push("ZIP " + booking.zip + " is outside the usual area. Decide if you will take it before confirming.");
  var ql = $("[data-questions]");
  qs.forEach(function (q) { ql.appendChild(el("li", null, [icon("alert-triangle"), el("span", { text: q })])); });

  /* ---------- activity log ---------- */
  var log = $("[data-log]");
  function addLog(when, what, strong) {
    log.appendChild(el("li", strong ? { className: "is-now" } : null, [el("span", { className: "log-time mono", text: when }), el("span", { text: what })]));
  }
  addLog(W.fmt.time(created), "Booking came in from the website.");
  addLog(W.fmt.time(created), "Three drafts written from the booking: a text, a quote and a follow-up.");
  addLog("Now", "Waiting on you. Nothing goes out until you approve it.", true);
  function logNow(what) {
    var now = log.querySelector(".is-now");
    var li = el("li", null, [el("span", { className: "log-time mono", text: W.fmt.time(new Date()) }), el("span", { text: what })]);
    log.insertBefore(li, now);
    refreshCount();
  }

  /* ---------- draft 1: confirmation message ---------- */
  var viaEmail = booking.contact === "email" && booking.email;
  var msg = "Hi " + first + ", this is Wexley Roofing. Your free roof inspection is set for " + W.fmt.dayShort(visit) +
    ", arrival window " + win.range + ", at " + booking.street + ". You don't need to be home. We'll text when we're on the way. " +
    (viaEmail ? "Reply to this email or call (256) 555-0142 to change it." : "Reply YES to confirm, or call (256) 555-0142 to change it.");
  $("[data-t-kind]").textContent = viaEmail ? "Draft 1 of 3. Email to " + first : "Draft 1 of 3. Text message to " + first;
  var ta = $("#draft-msg");
  ta.value = msg;
  var count = $("[data-t-count]");
  function countMsg() {
    var n = ta.value.length;
    count.textContent = viaEmail ? n + " characters" : n + " characters, sends as " + Math.max(1, Math.ceil(n / 153)) + " texts";
  }
  ta.addEventListener("input", countMsg); countMsg();
  var tChecks = [
    "Name is right: " + booking.name,
    "Day and window match the booking: " + W.fmt.dayShort(visit) + ", " + win.range,
    "Address matches: " + booking.street,
    "No prices or promises we can't keep"
  ];
  var tBox = $("[data-t-checks]");
  tChecks.forEach(function (c, i) {
    var id = "tc-" + i;
    tBox.appendChild(el("div", { className: "check" }, [el("input", { type: "checkbox", id: id }), el("label", { "for": id, text: c })]));
  });
  wireApproval("text", tBox, $("[data-t-approve]"), $("[data-t-status]"), function () {
    ta.readOnly = true;
    logNow((viaEmail ? "Email" : "Text") + " approved by you. Demo only, nothing was sent.");
    return "Approved. In a real setup this goes out now. Demo: nothing was sent.";
  });

  /* ---------- draft 2: quote ---------- */
  var lines = buildQuote();
  var qBody = $("[data-q-body]");
  var qFlags = $("[data-q-flags]");
  var qTitle = $("[data-q-title]");
  qTitle.textContent = { leak: "Leak repair, first draft", storm: "Storm repair or replacement, first draft", replace: "Roof replacement, first draft", check: "Tune-up, only if the inspection finds something" }[booking.problem];
  $("[data-q-kind]").textContent = "Draft 2 of 3. Quote for " + first + ", to send after the inspection";
  lines.flags.forEach(function (f) { qFlags.appendChild(el("li", null, [icon("alert-triangle"), el("span", { text: f })])); });

  lines.items.forEach(function (it, i) {
    var qtyId = "q-qty-" + i, priceId = "q-price-" + i, okId = "q-ok-" + i;
    var qty = el("input", { type: "number", id: qtyId, min: "0", step: "1", value: String(it.qty), inputmode: "numeric", className: "qnum" });
    var price = el("input", { type: "number", id: priceId, min: "0", step: "5", value: String(it.price), inputmode: "numeric", className: "qnum qnum-price" });
    var ok = el("input", { type: "checkbox", id: okId });
    var total = el("td", { className: "q-total mono" });
    var tr = el("tr", null, [
      el("th", { scope: "row" }, [el("span", { className: "q-item", text: it.label }), it.note ? el("span", { className: "q-note", text: it.note }) : null]),
      el("td", { "data-label": "Qty" }, [el("label", { "for": qtyId, className: "visually-hidden", text: "Quantity for " + it.label }), qty, el("span", { className: "q-unit", text: " " + it.unit })]),
      el("td", { "data-label": "Each" }, [el("label", { "for": priceId, className: "visually-hidden", text: "Price each for " + it.label }), el("span", { className: "q-dollar", "aria-hidden": "true", text: "$" }), price]),
      total,
      el("td", { className: "q-ok" }, [ok, el("label", { "for": okId, text: "Checked" })])
    ]);
    it.row = tr; it.qtyEl = qty; it.priceEl = price; it.okEl = ok; it.totalEl = total;
    function changed() { ok.checked = false; tr.classList.remove("is-ok"); recalc(); }
    qty.addEventListener("input", changed);
    price.addEventListener("input", changed);
    ok.addEventListener("change", function () { tr.classList.toggle("is-ok", ok.checked); recalc(); });
    qBody.appendChild(tr);
  });
  var qSum = $("[data-q-sum]"), qRange = $("[data-q-range]"), qProgress = $("[data-q-progress]"), qApprove = $("[data-q-approve]"), qStatus = $("[data-q-status]");
  var quoteApproved = false;
  function recalc() {
    var sum = 0, checked = 0;
    lines.items.forEach(function (it) {
      var t = (+it.qtyEl.value || 0) * (+it.priceEl.value || 0);
      it.totalEl.textContent = W.fmt.money(t);
      sum += t;
      if (it.okEl.checked) checked++;
    });
    qSum.textContent = W.fmt.money(sum);
    if (est && booking.problem !== "leak" && booking.problem !== "check") {
      var inside = sum >= est.low && sum <= est.high;
      qRange.textContent = "The homeowner saw " + W.fmt.money(est.low) + " to " + W.fmt.money(est.high) + " online. This draft is " +
        (inside ? "inside that range." : (sum > est.high ? "above it. Explain why before sending." : "below it. Check nothing is missing."));
      qRange.classList.toggle("is-off", !inside);
    } else {
      qRange.textContent = booking.problem === "leak" || booking.problem === "check"
        ? "Repair prices are set after the inspection. These are starting numbers."
        : "No online estimate to compare against.";
    }
    qProgress.textContent = checked + " of " + lines.items.length + " lines checked";
    if (!quoteApproved) qApprove.disabled = checked !== lines.items.length;
  }
  recalc();
  qApprove.addEventListener("click", function () {
    if (qApprove.disabled) return;
    quoteApproved = true;
    qApprove.disabled = true;
    qApprove.textContent = "Quote approved";
    lines.items.forEach(function (it) { it.qtyEl.readOnly = true; it.priceEl.readOnly = true; it.okEl.disabled = true; });
    setChip("quote", true);
    qStatus.textContent = "Approved at " + W.fmt.time(new Date()) + " for " + qSum.textContent + ". In a real setup it would go out after the inspection. Demo: nothing was sent.";
    logNow("Quote approved by you at " + qSum.textContent + ". Demo only, nothing was sent.");
  });

  function buildQuote() {
    var flags = [], items = [];
    var sq = est ? est.squares : 24;
    var material = est ? est.input.material : "arch";
    var steep = est && est.input.pitch === "steep";
    var twoLayers = est && est.input.layers === "2";
    if (booking.problem === "replace" || booking.problem === "storm") {
      flags.push(est
        ? "Roof size (" + sq + " squares) is the homeowner's own online estimate, not a measurement. Measure it at the inspection and fix the quantities."
        : "No online estimate, so 24 squares is a placeholder. Measure the roof at the inspection and fix the quantities.");
      if (booking.problem === "storm") flags.push("Storm job: the final scope should follow the adjuster's approved items. Claim number not given yet.");
      flags.push("Unit prices are this demo's sample price list. Check them against current supplier prices.");
      items.push({ label: "Tear off old roof and haul it away", qty: sq, unit: "sq", price: 60 });
      if (twoLayers) items.push({ label: "Second layer tear-off", qty: sq, unit: "sq", price: 75 });
      items.push({ label: "Synthetic underlayment, ice and water shield in valleys", qty: sq, unit: "sq", price: 45 });
      if (material === "metal") items.push({ label: "Standing-seam metal panels, installed", qty: sq, unit: "sq", price: 880 });
      else if (material === "impact") items.push({ label: "Impact-rated shingles, installed", qty: sq, unit: "sq", price: 440 });
      else items.push({ label: "Architectural shingles, installed", qty: sq, unit: "sq", price: 330 });
      var matPrice = material === "metal" ? 880 : material === "impact" ? 440 : 330;
      var stories = est ? Number(est.input.stories) : 1;
      if (steep) items.push({ label: "Steep roof setup and safety", qty: sq, unit: "sq", price: Math.round(matPrice * 0.15 / 5) * 5 });
      if (stories > 1) items.push({ label: (stories === 2 ? "Two" : "Three") + "-story setup and safety", qty: sq, unit: "sq", price: Math.round(matPrice * 0.05 * (stories - 1) / 5) * 5 });
      items.push(material === "metal"
        ? { label: "Trim, closures and ridge", qty: 1, unit: "lot", price: 1600 }
        : { label: "Drip edge, starter strip, hip and ridge caps", qty: 1, unit: "lot", price: 900 });
      items.push({ label: "Ridge vent", qty: 1, unit: "lot", price: 450 });
      items.push({ label: "Pipe boots, replace all", qty: 3, unit: "ea", price: 85, note: "Count them on site" });
      items.push({ label: "Decking allowance, only if needed", qty: 3, unit: "sheets", price: 95, note: "Bill only what is used" });
      items.push({ label: "Permit, dumpster and cleanup", qty: 1, unit: "lot", price: 650 });
      if (booking.problem === "storm") items.push({ label: "Photo report for the insurer", qty: 1, unit: "ea", price: 0, note: "Included" });
    } else if (booking.problem === "leak") {
      flags.push("Cause not confirmed yet. Hold this draft until the inspector's notes and photos are in.");
      flags.push("Unit prices are this demo's sample price list. Check them before sending.");
      items.push({ label: "Find and repair the leak, labor up to 3 hours", qty: 1, unit: "ea", price: 325 });
      items.push({ label: "Pipe boot replacement", qty: 1, unit: "ea", price: 85, note: "Only if that is the cause" });
      items.push({ label: "Shingle replacement, up to 1 square", qty: 1, unit: "ea", price: 275 });
      items.push({ label: "Flashing reseal at chimney or wall", qty: 1, unit: "ea", price: 150 });
      items.push({ label: "Decking allowance, only if needed", qty: 1, unit: "sheets", price: 95, note: "Bill only what is used" });
    } else {
      flags.push("Only send this if the inspection finds something. If the roof is fine, send the all-clear report instead.");
      flags.push("Unit prices are this demo's sample price list. Check them before sending.");
      items.push({ label: "Tune-up: reseal flashing, secure loose shingles", qty: 1, unit: "ea", price: 295 });
      items.push({ label: "Pipe boots, replace if cracked", qty: 2, unit: "ea", price: 85 });
      items.push({ label: "Gutter clean-out and downspout check", qty: 1, unit: "ea", price: 175 });
    }
    return { flags: flags, items: items };
  }

  /* ---------- draft 3: follow-up reminder ---------- */
  var fDate = new Date(visit); fDate.setDate(fDate.getDate() + 2); if (fDate.getDay() === 0) fDate.setDate(fDate.getDate() + 1);
  var jobWord = { leak: "repair", storm: "roof", replace: "roof", check: "tune-up" }[booking.problem];
  $("[data-f-when]").textContent = W.fmt.dayLong(fDate);
  $("[data-f-name]").textContent = first;
  $("#draft-follow").value = "Hi " + first + ", it's Wexley Roofing checking in on the " + jobWord + " quote we sent. Happy to walk through it line by line or answer any questions. No rush.";
  var fBtn = $("[data-f-approve]"), fStatus = $("[data-f-status]");
  fBtn.addEventListener("click", function () {
    fBtn.disabled = true;
    fBtn.textContent = "Reminder set";
    $("#draft-follow").readOnly = true;
    setChip("follow", true);
    fStatus.textContent = "Reminder set for " + W.fmt.dayLong(fDate) + ". It drafts the text and asks you first. Demo: nothing is scheduled.";
    logNow("Follow-up reminder set for " + W.fmt.dayShort(fDate) + ". You still press send.");
  });

  /* ---------- shared approval wiring ---------- */
  function wireApproval(key, box, btn, status, onApprove) {
    var boxes = box.querySelectorAll('input[type="checkbox"]');
    function sync() {
      var all = Array.prototype.every.call(boxes, function (b) { return b.checked; });
      if (!btn.hasAttribute("data-done")) btn.disabled = !all;
    }
    Array.prototype.forEach.call(boxes, function (b) { b.addEventListener("change", sync); });
    ta.addEventListener("input", function () {
      if (btn.hasAttribute("data-done")) return;
      Array.prototype.forEach.call(boxes, function (b) { b.checked = false; });
      sync();
    });
    btn.addEventListener("click", function () {
      if (btn.disabled) return;
      btn.setAttribute("data-done", "1"); btn.disabled = true;
      Array.prototype.forEach.call(boxes, function (b) { b.disabled = true; });
      setChip(key, true);
      btn.textContent = "Approved";
      status.textContent = onApprove();
    });
    sync();
  }

  function setChip(key, done) {
    var chip = app.querySelector('[data-chip="' + key + '"]');
    if (!chip) return;
    chip.textContent = done ? "Approved" : "Needs your OK";
    chip.classList.toggle("is-done", done);
    refreshCount();
  }
  function refreshCount() {
    var waiting = app.querySelectorAll(".chip:not(.is-done)").length;
    $("[data-o-waiting]").textContent = waiting === 0 ? "All three drafts approved" : waiting + (waiting === 1 ? " draft needs" : " drafts need") + " your OK";
    $("[data-o-waiting]").classList.toggle("is-done", waiting === 0);
    var now = log.querySelector(".is-now span:last-child");
    if (now) now.textContent = waiting === 0 ? "Everything approved. In a real setup the text goes out now and the quote after the inspection." : "Waiting on you. Nothing goes out until you approve it.";
  }
  refreshCount();

  /* ---------- reset ---------- */
  $("[data-o-reset]").addEventListener("click", function () { window.location.reload(); });
  var clr = $("[data-o-clear]");
  if (isSample) clr.hidden = true;
  clr.addEventListener("click", function () {
    W.store.remove(W.KEYS.booking);
    W.store.remove(W.KEYS.estimate);
    window.location.href = "owner.html";
  });
})();
