# Prism Path

A mind, body and spirit reflection site: a nine-step questionnaire, a personal one-page reading with a geometric mandala and hidden suns, a question box, donations and follow-up call requests.

Hosted free on GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

## Settings (top of the script in `index.html`)

- `FORM_ENDPOINT`: your Formspree URL, e.g. `https://formspree.io/f/abcdwxyz`. Every reading, question and follow-up request (with the visitor's email) is sent there and emailed to you.
- `DONATE_BASE`: your PayPal.me link (amount is added automatically) or a Stripe Payment Link (set `DONATE_ADDS_AMOUNT` to `false`).
