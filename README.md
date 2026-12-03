# Mohammadreza Torkashvand · Developer Portfolio

A dark, terminal and VS Code inspired portfolio for a Backend Developer.
Built with plain **HTML5, CSS3 and Vanilla JavaScript**: no frameworks, no build step, no backend.

## Run it

Open `index.html` in any modern browser. That's it.

For the best result (clipboard API, correct relative paths), serve the folder locally:

```bash
# Python
python3 -m http.server 8080
# or Node.js
npx serve .
```

Then visit http://localhost:8080.

## Structure

```text
portfolio/
├── index.html        # All sections, semantic markup, SEO meta and JSON-LD
├── css/style.css     # Design tokens (CSS variables), layout, components, responsive rules
├── js/main.js        # Terminal animation, navigation, reveal, copy, form, back-to-top
├── assets/
│   ├── icons/        # Technology icons (Simple Icons, CC0) + favicon
│   └── images/
└── README.md
```

Technology icons are inlined in `index.html` as SVG so they can be tinted with each brand color;
the original files are kept in `assets/icons/`.

## Features

- Animated Ubuntu-style terminal with typing effect, syntax highlighting, blinking cursor and a replay button
- Smooth scrolling and an active-section indicator in the navigation
- Mobile navigation menu (closes on link click, outside click or Escape)
- Scroll reveal animations (disabled automatically with `prefers-reduced-motion`)
- Copy email to clipboard with a toast message
- Back-to-top button
- Subtle cursor glow on mouse devices only
- Accessible: skip link, focus styles, ARIA labels, live regions for form errors

## Contact form

The site has no backend, so the form validates input in the browser and then opens the visitor's
email app with the message pre-filled (a `mailto:` link). To deliver messages directly, connect the
form to a backend endpoint or a form service (for example Formspree or a small Node.js/Express API)
in the `submit` handler at the bottom of `js/main.js`.

## Customizing

- **Colors and fonts:** edit the variables in `:root` at the top of `css/style.css`.
- **Projects:** each project's GitHub button currently opens the repositories list at
  https://github.com/sudopip?tab=repositories. Replace it with the project's own repository URL, and add a
  `Live Demo` button only when a real URL exists. Technology tags can be updated in the same cards.
- **Terminal text:** edit the `script` array in `js/main.js`.

## Browser support

Latest Chrome, Edge, Firefox and Safari. `color-mix()` is used for skill card brand tints; older browsers
fall back to the default accent styling.
