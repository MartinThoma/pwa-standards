# Tally

Count anything with one tap. The count is kept on your device, nothing is sent anywhere, and after
the first visit Tally works offline. It can be installed as an app on phones and desktops.

![Tally showing a count of 2](docs/screenshot.png)

## Features

- **Count** up and down with large buttons; the count is saved as you go.
- **Install** as an app (button in the top bar): opens in its own window and works without
  internet. Chrome, Edge and Android show their install prompt; on Safari and Firefox the button
  explains the steps.
- **Version and updates**: the same button shows which version runs and whether it is the latest.
  New versions are fetched on start, when the window comes back to the front, and hourly.
- **In your language**: English, German, French, Spanish, Indonesian or Chinese, following the
  browser's language settings; English for any other language.
- Light and dark mode, phone to desktop.

## Development

No build step: the files in this repository are the app. Node.js 22 or later is needed for the
development tools only.

| command             | does                                                               |
|---------------------|--------------------------------------------------------------------|
| `make run`          | serve the app at http://localhost:8000/ and on the local network   |
| `make test`         | unit tests                                                         |
| `make install`      | install Playwright (once), for the browser test and the icons      |
| `make test-browser` | end-to-end test in headless Chrome; updates the screenshots        |
| `make check`        | check the app against the PWA standards                            |
| `make manifest`     | rewrite `asset-manifest.js` after changing files                   |
| `make icons`        | render `icons/*.svg` into the PNG icons                            |

On another device in the network the app works over `http://`, but installing and offline use
need `https://` or `localhost`.

## Deploy

Copy the repository (without `node_modules/`) to any static web server with HTTPS, or enable GitHub
Pages for the default branch. No server configuration is needed: installed copies pick up a new
version even when a CDN still caches the old files.

## License

MIT
