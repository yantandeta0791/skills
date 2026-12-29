---
name: writing-docs
description: Use when the user asks for documentation of a project, system, service, pipeline or process and does not say which format or tool to use. Triggers on "document this", "write documentation", "add docs for X", "create a runbook", "update the docs", "I need docs on how this works". Takes priority over general document, page and artifact tools for these requests. Not when the user names another format or destination (Word, PDF, Google Docs, Confluence, Notion, README only), and not for docstrings, code comments, ADRs, specs, changelogs or an explanation in chat.
---

# Writing docs

Project documentation is a MkDocs Material site in the repo, with the house theme and interactive Archify diagrams. Do not ask which format to use.

## 1. Read before you write

Read the code, config and pipelines that the page describes. Each command, path, name and number on a page comes from a file or from output you saw. If you cannot confirm a fact, leave it out and report the gap. Never copy secret values, only their names.

## 2. Set up the site

Copy the files in [template/](template/) to the repo root, then set `site_name` and `nav`, and write `docs/index.md`. Add `site/` and `.archify/` to `.gitignore`. Do not overwrite a file that exists: merge into it. In an existing `requirements-docs.txt`, keep every line and add `mkdocs-material` only if it is missing.

If the repo already has `mkdocs.yml`, keep its pages, nav, plugins, extensions and URL style. A change to `use_directory_urls` breaks existing links. The theme depends on what is there:

- **No colours or CSS of its own:** merge in the template palette, fonts, `extra_css` and `pymdownx.highlight` settings.
- **Its own colours or CSS:** that is a brand. Keep it, and replace it only when the user asks for the house theme. Add only the `.archify` rules from the template CSS to the site's `docs/stylesheets/extra.css`, and use `theme=light` in the embed if the site is light. For a site in Backstage TechDocs, the portal decides the diagram theme, not the site.

If `catalog-info.yaml` has the annotation `backstage.io/techdocs-ref`, Backstage TechDocs publishes the site. The portal removes iframes and custom CSS, so each diagram also needs a PNG: see [Diagrams in TechDocs](#diagrams-in-techdocs).

## 3. Write the pages

One page answers one question. Update an existing page before you add a new one.

- Start with the conclusion: one bold sentence, then at most one or two plain ones.
- Use a table to compare things, a numbered list for steps, and bullets with a bold lead word for facts.
- Give each command its own fenced block with a language. After a procedure, write `**Done:**` and the result that proves it worked.
- Put names, paths and values in inline code.

## 4. Add the diagrams

Each component, flow or data model that a page explains gets one diagram. A page with none of these needs no diagram. The site needs at least one.

Follow the **archify** skill to choose the type and write the JSON. Its advice to export a static SVG for a README does not apply here: embed the interactive HTML.

1. Keep the source in `diagrams/<name>.<type>.json`, with `meta.output` set to `<name>.html`. Cite source lines if the repo has an `origin` remote. If not, omit `meta.repository` and the citations.
2. Run `finalize` with the output in `.archify/<name>/`, not in a timestamped folder. Repair the JSON until the receipt says `"status":"pass"`, then look at the diagram: a passing receipt does not catch a badly split label.
3. Copy only the HTML to `docs/diagrams/<name>.html`.
4. Embed it:

```html
<figure class="archify">
<iframe src="diagrams/order-flow.html?embed=1&theme=dark" title="How an order is processed" style="aspect-ratio: 904 / 430" loading="lazy" allowfullscreen></iframe>
<figcaption><a href="diagrams/order-flow.html?theme=dark" target="_blank">Open the full viewer</a> for zoom, search and export.</figcaption>
</figure>
```

- **`src` and `href`:** relative to the built page. MkDocs does not rewrite them. Add `../` for a page in a subfolder, and one more `../` when `use_directory_urls` is on, except on `index.md` pages.
- **`aspect-ratio`:** the diagram SVG has `viewBox="0 0 W H"`. Use `W / (H + 22)`, and set it again after each new render.

### Diagrams in TechDocs

Use this embed. The site shows the viewer. The portal removes the iframe, so it shows the PNG and the download link:

```html
<figure class="archify">
<iframe src="diagrams/order-flow.html?embed=1&theme=dark" title="How an order is processed" style="aspect-ratio: 904 / 430" loading="lazy" allowfullscreen></iframe>
<img src="diagrams/order-flow.png" alt="The API checks the stock, takes the payment and queues the order. Without stock, it returns 409.">
<figcaption><a href="diagrams/order-flow.html?theme=dark" target="_blank" hidden>Open the full viewer</a><a href="diagrams/order-flow.html" download>Download the interactive diagram</a> for zoom, search and export.</figcaption>
</figure>
```

- **PNG:** make it again after each render, with Chrome or Chromium and the `W,H` of the `viewBox`:

    ```bash
    google-chrome --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=W,H --virtual-time-budget=4000 --screenshot="$PWD/docs/diagrams/order-flow.png" "file://$PWD/docs/diagrams/order-flow.html?embed=1&theme=dark"
    ```

- **Theme:** use the theme of the portal for the viewer and the PNG, even when the site has the other one. A PNG cannot follow the reader's theme, and a light PNG is a white box in a dark portal. If you cannot see the portal, ask which theme it has.
- **`alt`:** say what the diagram shows, with the failure path. It is the only text version.
- **CSS:** the `.archify` rules from the template hide the PNG while the iframe is there.

If the receipt reports an Archify update, the full viewer can show that notice to readers. Ask the user whether to update Archify or render with `--no-update-notice`.

If the archify skill is not installed, say so and stop before this step. Do not replace the diagrams with Mermaid without asking.

## 5. Prove it

```bash
uv run --no-project --with-requirements requirements-docs.txt mkdocs build --strict
python3 tests/check_docs.py
```

The second command matters: a strict build passes even when an embedded diagram is missing. Then replace `build --strict` with `serve` and open each new page:

- **Desktop width:** you can read every diagram label. If not, use fewer nodes or split the diagram.
- **Phone width:** the page does not scroll sideways. Small diagram labels are acceptable here, because the full viewer can zoom.
- **Click one node:** it stays bright and the unrelated nodes fade.

- **TechDocs:** after the merge, open the pages in the portal. Until then, report the portal view as not checked.

Stop the server afterwards. If you cannot render the pages, report the look as not checked.

Finish with the page paths, the serve command and any gaps from step 1. Commit, push or publish only when the user asks.
