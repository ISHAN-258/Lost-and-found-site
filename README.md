# Campus Lost & Found (demo)

Four pages: home, report an item, gallery with search and filter, and an enquiry form.
Live: https://ishan-258.github.io/Lost-and-found-site/

**This is a demo without a server.**

- A report is saved in the browser it was written in (localStorage) and appears in the gallery there. Nobody else can see it.
- The name and phone number are checked but never saved.
- The enquiry form sends nothing, and the page says so.
- The eight sample items and the contact details are not real.

## Files

- `index.html`, `report.html`, `gallery.html`, `enquiry.html`
- `site.css`: styles used by all pages
- `site.js`: sample items, cards, search, saving and the forms

No build step. Open `index.html`, or run `npx serve`.

## Before a real college uses it

It needs a database, a login for the office, and a check on every report before it is shown.

The older one-page version, [Reunite](https://github.com/ISHAN-258/Reunite), is no longer updated.
