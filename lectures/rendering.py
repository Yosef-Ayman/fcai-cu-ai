"""Single markdown pipeline used by the editor preview AND the public pages."""
import markdown

EXTENSIONS = [
    "extra",             # tables, fenced code, attr_list, footnotes, md_in_html ...
    "admonition",        # !!! note "Title"
    "sane_lists",
    "toc",
    "pymdownx.arithmatex",
]
CONFIGS = {
    "toc": {"toc_depth": "2-3", "permalink": "#", "permalink_class": "headerlink",
            "permalink_title": "Link to this section"},
    # generic=True -> emits \( ... \) and \[ ... \] which MathJax typesets.
    # Understands $x$, $$x$$, \(x\), \[x\] and \begin{align}...\end{align}
    "pymdownx.arithmatex": {"generic": True},
}


def _md() -> markdown.Markdown:
    return markdown.Markdown(extensions=EXTENSIONS, extension_configs=CONFIGS)


def _flatten(tokens):
    for t in tokens:
        yield {"level": t["level"], "id": t["id"], "name": t["name"]}
        yield from _flatten(t["children"])


def render_markdown(text: str) -> str:
    """Used by Martor's live preview."""
    return _md().convert(text or "")


def render_with_toc(text: str):
    md = _md()
    html = md.convert(text or "")
    return html, list(_flatten(md.toc_tokens))
