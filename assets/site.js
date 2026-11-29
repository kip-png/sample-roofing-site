/* Wexley Roofing sample site: shared helpers.
 * Nothing here talks to a server. Bookings and estimates are kept in this
 * browser's localStorage only, so the owner view page can show them.
 */
(function () {
  "use strict";
  var W = (window.Wexley = window.Wexley || {});

  W.PHONE_DISPLAY = "(256) 555-0142";
  W.PHONE_TEL = "+12565550142";

  /* ---------- storage (localStorage, with an in-memory fallback) ---------- */
  var memory = {};
  W.store = {
    get: function (key) {
      try {
        var v = window.localStorage.getItem(key);
        return v ? JSON.parse(v) : null;
      } catch (e) {
        return memory[key] || null;
      }
    },
    set: function (key, value) {
      memory[key] = value;
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: memory only */ }
    },
    remove: function (key) {
      delete memory[key];
      try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
  };
  W.KEYS = { booking: "wexley-sample-booking", estimate: "wexley-sample-estimate", owner: "wexley-sample-owner-state" };

  /* Pass a booking to the owner view in the URL hash too, in case storage is blocked. */
  W.encode = function (obj) {
    try { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); } catch (e) { return ""; }
  };
  W.decode = function (str) {
    try { return JSON.parse(decodeURIComponent(escape(atob(str)))); } catch (e) { return null; }
  };

  /* ---------- formatting ---------- */
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  W.fmt = {
    money: function (n) { return "$" + Math.round(n).toLocaleString("en-US"); },
    dayLong: function (d) { return DAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); },
    dayShort: function (d) { return DAYS[d.getDay()].slice(0, 3) + ", " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getDate(); },
    wd: function (d) { return DAYS[d.getDay()].slice(0, 3); },
    mon: function (d) { return MONTHS[d.getMonth()].slice(0, 3); },
    time: function (d) {
      var h = d.getHours(), m = d.getMinutes();
      var ap = h < 12 ? "am" : "pm";
      h = h % 12 || 12;
      return h + ":" + (m < 10 ? "0" : "") + m + " " + ap;
    },
    phone: function (digits) {
      var d = String(digits || "").replace(/\D/g, "");
      if (d.length === 11 && d[0] === "1") d = d.slice(1);
      if (d.length !== 10) return digits;
      return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
    },
    iso: function (d) {
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
    },
    fromIso: function (s) {
      var p = String(s).split("-");
      return new Date(+p[0], +p[1] - 1, +p[2]);
    }
  };

  W.PROBLEMS = {
    leak: { label: "Leak", long: "Roof leak" },
    storm: { label: "Storm damage", long: "Storm damage" },
    replace: { label: "Replacement", long: "Thinking about a new roof" },
    check: { label: "Just checking", long: "General check-up" }
  };
  W.WINDOWS = {
    am: { label: "Morning", range: "8 to 11 am", start: 8, end: 11 },
    mid: { label: "Midday", range: "11 am to 2 pm", start: 11, end: 14 },
    pm: { label: "Afternoon", range: "2 to 5 pm", start: 14, end: 17 }
  };
  W.CONTACT = { text: "Text", call: "Call", email: "Email" };

  /* ---------- sample pricing (illustrative round numbers, not real prices) ---------- */
  W.pricing = {
    sizes: {
      s: { label: "Under 1,500 sq ft", sqft: 1300 },
      m: { label: "1,500 to 2,200 sq ft", sqft: 1850 },
      l: { label: "2,200 to 3,000 sq ft", sqft: 2600 },
      xl: { label: "Over 3,000 sq ft", sqft: 3400 }
    },
    stories: { "1": { label: "1 story", factor: 1 }, "2": { label: "2 stories", factor: 1.05 }, "3": { label: "3 stories", factor: 1.1 } },
    pitch: {
      low: { label: "Low, easy to walk", area: 1.12, labor: 1 },
      med: { label: "Medium, most homes", area: 1.22, labor: 1 },
      steep: { label: "Steep", area: 1.4, labor: 1.15 }
    },
    materials: {
      arch: { label: "Architectural shingles", low: 450, high: 600 },
      impact: { label: "Impact-rated shingles", low: 550, high: 750 },
      metal: { label: "Standing-seam metal", low: 1000, high: 1400 }
    },
    layers: { "1": { label: "One layer", low: 0, high: 0 }, "2": { label: "Two layers", low: 75, high: 75 }, unsure: { label: "Not sure", low: 0, high: 75 } },

    /* input: { size, squares (optional number), stories, pitch, material, layers } */
    estimate: function (input) {
      var P = W.pricing;
      var size = P.sizes[input.size] || P.sizes.m;
      var st = P.stories[input.stories] || P.stories["1"];
      var pi = P.pitch[input.pitch] || P.pitch.med;
      var mat = P.materials[input.material] || P.materials.arch;
      var lay = P.layers[input.layers] || P.layers["1"];
      var squares, fromHome = true;
      if (input.squares && +input.squares >= 5 && +input.squares <= 120) {
        squares = Math.round(+input.squares);
        fromHome = false;
      } else {
        var footprint = size.sqft / Number(input.stories || 1);
        squares = Math.ceil((footprint * pi.area) / 100);
      }
      var mult = st.factor * pi.labor;
      var low = squares * (mat.low * mult + lay.low);
      var high = squares * (mat.high * mult + lay.high);
      low = Math.floor(low / 500) * 500;
      high = Math.ceil(high / 500) * 500;
      return {
        squares: squares, fromHome: fromHome, low: low, high: high,
        input: input,
        labels: { size: size.label, stories: st.label, pitch: pi.label, material: mat.label, layers: lay.label }
      };
    }
  };

  /* ---------- header menu ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    if (btn && nav) {
      btn.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
          btn.focus();
        }
      });
    }
    var y = document.querySelectorAll("[data-year]");
    for (var i = 0; i < y.length; i++) y[i].textContent = new Date().getFullYear();
  });
})();
