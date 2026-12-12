# Kickoff prompt — web capture

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../web-capture.md`](../web-capture.md).

```text
Capture <URL or subject> as markdown evidence using ~/.config/opencode/cookbook/web-capture.md — read that recipe first; it is the source of truth.

Context: <what question the capture must answer and where it will be cited>. Target: ~/work/research/subjects/<slug>/note.md with sources under sources/<host>/.

1. Probe $ORIGIN/llms.txt and llms-full.txt first; check the first bytes for <!doctype> so an SPA 404 is not mistaken for content. If the full corpus is offered, use it instead of per-page fetching.
2. Discover pages with crawlberg map "$URL" --limit 200 -q. If it returns one URL on a marketing site, do not assume that is all there is.
3. Fetch with curl -sSL using a current desktop Chrome UA, then html-to-markdown --preprocess --preset standard --inline-data-media alt-text-only --skip-images. Add --hidden-content reachable when panels are part of the evidence. Never use pandoc on a JS-rendered site, and never use webfetch for capture — a silent cookie-footer success disqualifies a tool for the whole run.
4. Use crawlberg scrape --format json for metadata, images and json_ld, and check js_render_hint before reaching for a renderer. Take images from images[] when an image is the evidence; --skip-images also removes alt text.
5. Measure coverage and noise with measure.py; anchor on a known string (price, version, sentence seen in the browser). Below ~90% coverage or above ~100 noise words, stop and fix the fetch, not the note.
6. Write a dated note.md and a source.json recording URL, fetch time, tool versions, hash, coverage and noise. Extract <pre> separately when code blocks matter; screenshot inline SVG.

Report the coverage/noise numbers and the anchor string found. Do not commit or push until I ask.
```
