/* Color tokens: defaults live here, user overrides live in localStorage. */
(function () {
  "use strict";
  var KEY = "lecture.theme.tokens.v1";

  var TOKENS = [
    ["--c-bg", "Page background"],
    ["--c-surface", "Hover and panels"],
    ["--c-text", "Body text"],
    ["--c-heading", "Headings and titles"],
    ["--c-muted", "Secondary text, icons"],
    ["--c-border", "Borders and dividers"],
    ["--c-accent", "Links, active items"],
    ["--c-accent-soft", "Callouts, active background"],
    ["--c-code-bg", "Code block background"],
    ["--c-code-text", "Code block text"]
  ];

  var DEFAULTS = {
    light: {
      "--c-bg": "#ffffff", "--c-surface": "#f5f5f5", "--c-text": "#262626", "--c-heading": "#000000",
      "--c-muted": "#737373", "--c-border": "#e5e5e5", "--c-accent": "#171717", "--c-accent-soft": "#f0f0f0",
      "--c-code-bg": "#24292e", "--c-code-text": "#d4d4d4"
    },
    dark: {
      "--c-bg": "#000000", "--c-surface": "#141414", "--c-text": "#e5e5e5", "--c-heading": "#ffffff",
      "--c-muted": "#a3a3a3", "--c-border": "#262626", "--c-accent": "#ffffff", "--c-accent-soft": "#262626",
      "--c-code-bg": "#24292e", "--c-code-text": "#d4d4d4"
    }
  };

  var PRESETS = [
    {
      id: "ocean",
      label: "🌊 Ocean",
      light: {
        "--c-bg": "#f4fafb", "--c-surface": "#e3f1f4", "--c-text": "#1f3a44", "--c-heading": "#0b2530",
        "--c-muted": "#5f7f8a", "--c-border": "#cfe3e8", "--c-accent": "#0e7490", "--c-accent-soft": "#d5eef4",
        "--c-code-bg": "#12303a", "--c-code-text": "#cfe8ee"
      },
      dark: {
        "--c-bg": "#071a21", "--c-surface": "#0d2832", "--c-text": "#d3e6ec", "--c-heading": "#ffffff",
        "--c-muted": "#8fb0ba", "--c-border": "#17404d", "--c-accent": "#38bdd8", "--c-accent-soft": "#0f3a47",
        "--c-code-bg": "#04111a", "--c-code-text": "#bfe3ec"
      }
    },
    {
      id: "rose",
      label: "🌹 Rose",
      light: {
        "--c-bg": "#fff8f9", "--c-surface": "#fdecef", "--c-text": "#3b2a2f", "--c-heading": "#2a1217",
        "--c-muted": "#8a6a72", "--c-border": "#f3d9de", "--c-accent": "#e11d48", "--c-accent-soft": "#fde3e9",
        "--c-code-bg": "#2b1a20", "--c-code-text": "#f1d5db"
      },
      dark: {
        "--c-bg": "#1a0d11", "--c-surface": "#2a161c", "--c-text": "#f1dde1", "--c-heading": "#ffffff",
        "--c-muted": "#c49ba5", "--c-border": "#43222b", "--c-accent": "#fb7185", "--c-accent-soft": "#4a1b27",
        "--c-code-bg": "#12080b", "--c-code-text": "#f1d5db"
      }
    },
    {
      id: "forest",
      label: "🌲 Forest",
      light: {
        "--c-bg": "#f6faf5", "--c-surface": "#e8f1e6", "--c-text": "#243428", "--c-heading": "#12231a",
        "--c-muted": "#6a8070", "--c-border": "#d5e4d2", "--c-accent": "#15803d", "--c-accent-soft": "#dcf1e0",
        "--c-code-bg": "#1b2a21", "--c-code-text": "#d3e8d8"
      },
      dark: {
        "--c-bg": "#0a140e", "--c-surface": "#12221a", "--c-text": "#dcebdf", "--c-heading": "#ffffff",
        "--c-muted": "#92b09a", "--c-border": "#1f3a2a", "--c-accent": "#4ade80", "--c-accent-soft": "#14391f",
        "--c-code-bg": "#060e09", "--c-code-text": "#cfe6d5"
      }
    },
    {
      id: "violet",
      label: "🔮 Violet",
      light: {
        "--c-bg": "#faf8ff", "--c-surface": "#efeafc", "--c-text": "#2c2745", "--c-heading": "#1a1433",
        "--c-muted": "#756f95", "--c-border": "#e1daf5", "--c-accent": "#6d28d9", "--c-accent-soft": "#e9e0fb",
        "--c-code-bg": "#221b3d", "--c-code-text": "#ddd6f5"
      },
      dark: {
        "--c-bg": "#0f0b1e", "--c-surface": "#1a1433", "--c-text": "#e4def7", "--c-heading": "#ffffff",
        "--c-muted": "#a59fc9", "--c-border": "#2c2450", "--c-accent": "#a78bfa", "--c-accent-soft": "#2a1f56",
        "--c-code-bg": "#090614", "--c-code-text": "#ddd6f5"
      }
    }
  ];

  var known = {};
  TOKENS.forEach(function (t) { known[t[0]] = true; });

  /* ---------- storage ---------- */
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" ? v : {}; }
    catch (e) { return {}; }
  }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }

  /* ---------- parse / serialize ---------- */
  // Accepts "--c-accent: #e11d48;" lines (newline or ; separated). Unknown tokens and invalid colors are reported.
  function parse(text) {
    var ok = {}, bad = [];
    String(text || "").split(/\n|;/).forEach(function (line) {
      line = line.replace(/\/\*[\s\S]*?\*\//g, "").trim();
      if (!line) return;
      var m = line.match(/^(--[\w-]+)\s*:\s*(.+)$/);
      var value = m && m[2].trim();
      if (m && known[m[1]] && CSS.supports("color", value)) ok[m[1]] = value;
      else bad.push(line);
    });
    return { ok: ok, bad: bad };
  }
  function serialize(map) {
    return TOKENS.map(function (t) { return t[0] + ": " + map[t[0]] + ";"; }).join("\n");
  }

  /* ---------- apply ---------- */
  function styleEl(id) {
    var el = document.getElementById(id);
    if (!el) { el = document.createElement("style"); el.id = id; document.head.appendChild(el); }
    return el;
  }
  function block(sel, map) {
    return sel + "{" + Object.keys(map).map(function (k) { return k + ":" + map[k] + ";"; }).join("") + "}\n";
  }
  function apply(drafts) {
    // defaults first, user overrides second (same selectors, later wins)
    styleEl("theme-defaults").textContent = block(":root", DEFAULTS.light) + block(":root.dark", DEFAULTS.dark);
    styleEl("theme-user").textContent = block(":root", parse(drafts.light).ok) + block(":root.dark", parse(drafts.dark).ok);
  }

  apply(read()); // runs in <head>, before first paint

  /* ---------- panel ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var dlg = document.getElementById("theme-dialog");
    if (!dlg) return;
    var html = document.documentElement;
    var ta = document.getElementById("theme-text");
    var status = document.getElementById("theme-status");
    var legend = document.getElementById("theme-legend");
    var presetsBox = document.getElementById("theme-presets");
    if (!presetsBox && ta && ta.parentNode) {
      presetsBox = document.createElement("div");
      presetsBox.id = "theme-presets";
      presetsBox.className = "flex flex-wrap gap-2 mb-3";
      ta.parentNode.insertBefore(presetsBox, ta);
    }
    var tabs = dlg.querySelectorAll("[data-mode]");
    var mode = "light", drafts = {}, wasDark = false;

    legend.innerHTML = "";
    TOKENS.forEach(function (t) {
      var li = document.createElement("li");
      li.className = "flex items-center gap-2";
      var sw = document.createElement("span");
      sw.className = "inline-block h-3.5 w-3.5 rounded-sm border border-line shrink-0";
      sw.style.background = "var(" + t[0] + ")";
      li.appendChild(sw);
      li.appendChild(document.createTextNode(t[1]));
      legend.appendChild(li);
    });

    function setStatus(msg) { status.textContent = msg; }
    function validate() {
      var r = parse(ta.value), n = Object.keys(r.ok).length;
      setStatus(n + " token" + (n === 1 ? "" : "s") + " applied" +
        (r.bad.length ? ". Ignored: " + r.bad.join(" | ") : ""));
    }
    function showMode(m) {
      mode = m;
      ta.value = drafts[m];
      html.classList.toggle("dark", m === "dark");  // preview the mode being edited (not persisted)
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.mode === m)); });
      validate();
    }

    if (presetsBox) {
      presetsBox.innerHTML = "";
      PRESETS.forEach(function (p) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.preset = p.id;
        btn.textContent = p.label;
        btn.addEventListener("click", function () {
          drafts[mode] = serialize(p[mode]);
          ta.value = drafts[mode];
          apply(drafts);
          validate();
        });
        presetsBox.appendChild(btn);
      });
    }

    function open() {
      var saved = read();
      drafts = {
        light: saved.light != null ? saved.light : serialize(DEFAULTS.light),
        dark: saved.dark != null ? saved.dark : serialize(DEFAULTS.dark)
      };
      wasDark = html.classList.contains("dark");
      showMode(wasDark ? "dark" : "light");
      dlg.showModal();
    }

    document.querySelectorAll("[data-theme-open]").forEach(function (b) { b.addEventListener("click", open); });
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { drafts[mode] = ta.value; showMode(t.dataset.mode); });
    });
    ta.addEventListener("input", function () { drafts[mode] = ta.value; apply(drafts); validate(); });

    document.getElementById("theme-save").addEventListener("click", function () {
      drafts[mode] = ta.value;
      setStatus(write(drafts) ? "Saved in this browser." : "Could not save (localStorage is blocked).");
    });
    document.getElementById("theme-reset").addEventListener("click", function () {
      clear();
      drafts = { light: serialize(DEFAULTS.light), dark: serialize(DEFAULTS.dark) };
      ta.value = drafts[mode];
      apply({});
      setStatus("Reset to defaults.");
    });
    document.getElementById("theme-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    // closing discards anything that was not saved, and restores the page's own light/dark mode
    dlg.addEventListener("close", function () { html.classList.toggle("dark", wasDark); apply(read()); });
  });
})();