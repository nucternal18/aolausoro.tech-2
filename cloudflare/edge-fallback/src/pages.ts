// Self-contained on purpose: these are served when the origin is down, so they
// cannot depend on any asset it hosts. Colours mirror app/globals.css.
function render(title: string, heading: string, message: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
:root { --paper: #fbfaf6; --ink: #0b1220; --ink-2: #3b4454; --accent: #00dcb3; --on-accent: #00261f; }
@media (prefers-color-scheme: dark) { :root { --paper: #0a0e14; --ink: #efece3; --ink-2: #c9c3b2; } }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--paper); color: var(--ink); font-family: system-ui, sans-serif; line-height: 1.6; }
main { max-width: 36rem; border: 2px solid var(--ink); padding: 32px; }
h1 { font-size: clamp(1.75rem, 6vw, 2.75rem); line-height: 1.15; margin-bottom: 16px; }
p { color: var(--ink-2); margin-bottom: 24px; }
a { display: inline-block; background: var(--accent); color: var(--on-accent); padding: 10px 20px; font-weight: 600; text-decoration: none; }
a:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
</style>
</head>
<body>
<main>
<h1>${heading}</h1>
<p>${message}</p>
<a href="">Try again</a>
</main>
</body>
</html>`
}

export const errorPage = render(
  'Temporarily unavailable — aolausoro.tech',
  'This site is temporarily unavailable',
  'Something on our side is not responding. Please try again in a few minutes.',
)

export const maintenancePage = render(
  'Maintenance — aolausoro.tech',
  'Down for maintenance',
  'Planned maintenance is in progress. The site will be back shortly.',
)
