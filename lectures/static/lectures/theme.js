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