/* Typesets math inside Martor's live preview (and re-typesets every time it refreshes). */
(function () {
  window.MathJax = {
    tex: { inlineMath: [["\\(", "\\)"]], displayMath: [["\\[", "\\]"]], processEscapes: true, tags: "ams" },
    options: { skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"] },
    startup: { typeset: false }
  };

  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js";
  s.async = true;
  s.onload = schedule;
  document.head.appendChild(s);

  var timer = null;
  var RAW_MATH = /\\\(|\\\[|\\begin\{/;      // raw delimiters are gone once MathJax has processed a node

  function typeset() {
    if (!window.MathJax || !window.MathJax.typesetPromise) return;
    var pending = Array.prototype.filter.call(document.querySelectorAll(".martor-preview"), function (n) {
      return RAW_MATH.test(n.textContent);
    });
    if (pending.length) window.MathJax.typesetPromise(pending).catch(function (e) { console.error(e); });
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(typeset, 120); }

  // Martor swaps the preview HTML after each request; watching the DOM needs no jQuery coupling.
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
})();
