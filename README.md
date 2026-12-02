# a11yscan

Paste a page's HTML. A11yScan finds missing alt text and form labels, unnamed buttons and links, skipped headings, low colour contrast and more, with a score.

Accessible interfaces are faster to use for everyone. Paste a page or component's HTML and A11yScan checks the common failures: images without alt text, inputs without labels, buttons and links with no name, skipped heading levels, a missing language or main landmark, positive tab indexes, vague link text and inline colours that fail WCAG contrast. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Checks the HTML you paste. It cannot see styles from external stylesheets, so contrast is checked on inline colours only.
