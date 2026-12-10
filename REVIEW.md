# Code Review Guidelines

Short, repo-specific review checklist for `tofusito/review-replies`. Focus on browser-only privacy, DOM safety, 1-2 star reply guardrails, and ES/EN parity rather than style nits.

## Always block on

- **External dependencies or network calls:** adding remote scripts, web fonts, analytics, backend calls, or AI API integrations. This demo must run 100% locally in the browser with zero network requests.
- **XSS / unsafe DOM rendering in `app.js`:** interpolating user input (review text, customer name, business name) into `innerHTML` instead of using `textContent` and safe DOM nodes.
- **Negative-review guardrail regressions (1-2 stars):** hiding the "Review before publishing" warning, or generating drafts that argue, admit liability, or promise refunds/compensation instead of inviting a calm private conversation.
- **Broken ES/EN parity:** missing keys in `I18N`, `TOPICS`, `NOUN`, `PHRASE`, `RETURN`, `TYPES`, or `EXAMPLE_LABELS`, or breaking `?lang=en` URL state and the ES/EN toggle.
- **Broken core interactions:** empty review failing to show `#reviewError`, or breaking the Clipboard API copy button and its non-secure/older-browser fallback.

## Repo-specific checks

- Star rating (`4-5` positive, `3` mixed, `1-2` negative) stays the source of reply sentiment unless a PR explicitly changes that documented behavior.
- Spanish formal tone (`formalize()` *tú* -> *usted*) produces grammatical text without broken pronouns or punctuation across all 3 examples and star bands.
- Responsive layout works on mobile and desktop without horizontal overflow.

## Ignore / do not flag

- Literal keyword detection not understanding negation or sarcasm (documented limitation in `README.md`).
- Lack of a build step, TypeScript, test runner, or ES6+ syntax modernization (`var` / IIFE style in `app.js` is intentional).
- Minor wording preferences in template replies or pre-existing code outside the PR diff.
