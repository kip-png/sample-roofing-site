/* Wexley Roofing sample site: the price estimator.
 * Every number comes from Wexley.pricing in site.js. They are round, made-up
 * sample prices for a demo site, not real Huntsville prices.
 */
(function () {
  "use strict";
  var W = window.Wexley;
  var form = document.querySelector("[data-estimator]");
  if (!W || !form) return;

  var known = form.querySelector("#est-known");
  var knownBox = form.querySelector("[data-known-box]");
  var squaresInput = form.querySelector("#est-squares");
  var out = {
    range: document.querySelector("[data-est-range]"),
    sub: document.querySelector("[data-est-sub]"),
    lines: document.querySelector("[data-est-lines]"),
    book: document.querySelector("[data-est-book]")
  };

  function val(name) {
    var c = form.querySelector('input[name="' + name + '"]:checked');
    return c ? c.value : null;
  }
  function read() {
    return {
      size: val("size") || "m",
      squares: known.checked ? squaresInput.value : "",
      stories: val("stories") || "1",
      pitch: val("pitch") || "med",
      material: val("material") || "arch",
      layers: val("layers") || "1"
    };
  }
  function row(dt, dd) {
    var d = document.createElement("div");
    var a = document.createElement("dt"); a.textContent = dt;
    var b = document.createElement("dd"); b.textContent = dd;
    d.appendChild(a); d.appendChild(b);
    return d;
  }

  var last = null;
  function update() {
    var e = W.pricing.estimate(read());
    last = e;
    out.range.innerHTML = "";
    out.range.appendChild(document.createTextNode(W.fmt.money(e.low)));
    var to = document.createElement("span"); to.className = "to"; to.textContent = " to ";
    out.range.appendChild(to);
    out.range.appendChild(document.createTextNode(W.fmt.money(e.high)));
    out.sub.textContent = e.fromHome
      ? "Figured for about " + e.squares + " squares of roof. A square is 100 square feet."
      : "Figured for the " + e.squares + " squares you entered. A square is 100 square feet.";
    out.lines.innerHTML = "";
    out.lines.appendChild(row("House", e.fromHome ? e.labels.size : e.squares + " squares (your number)"));
    out.lines.appendChild(row("Stories", e.labels.stories));
    out.lines.appendChild(row("Pitch", e.labels.pitch));
    out.lines.appendChild(row("Material", e.labels.material));
    out.lines.appendChild(row("Old layers", e.labels.layers));
    var err = document.getElementById("err-squares");
    if (known.checked && squaresInput.value && (+squaresInput.value < 5 || +squaresInput.value > 120)) {
      err.textContent = "Enter a number from 5 to 120. Until then the range uses the house size.";
      squaresInput.setAttribute("aria-invalid", "true");
    } else {
      err.textContent = "";
      squaresInput.removeAttribute("aria-invalid");
    }
  }

  known.addEventListener("change", function () {
    knownBox.hidden = !known.checked;
    form.classList.toggle("uses-squares", known.checked);
    if (known.checked) squaresInput.focus();
    update();
  });
  form.addEventListener("change", update);
  form.addEventListener("input", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); update(); });

  out.book.addEventListener("click", function () {
    if (!last) update();
    W.store.set(W.KEYS.estimate, {
      squares: last.squares, fromHome: last.fromHome, low: last.low, high: last.high,
      input: last.input, labels: last.labels, savedAt: new Date().toISOString()
    });
  });

  form.querySelector("[data-est-reset]").addEventListener("click", function () {
    form.reset();
    knownBox.hidden = true;
    form.classList.remove("uses-squares");
    W.store.remove(W.KEYS.estimate);
    update();
    form.querySelector('input[name="size"]:checked').focus();
  });

  update();
})();
