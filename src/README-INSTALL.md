# Rutitas favicon

## Files
- `favicon.svg`: scalable modern favicon.
- `favicon.ico`: multi-size fallback (16, 32, 48 px).
- `favicon-16x16.png` and `favicon-32x32.png`: browser tab sizes.
- `apple-touch-icon.png`: 180 px icon for iOS home-screen bookmarks.
- `android-chrome-192x192.png` and `android-chrome-512x512.png`: Android/PWA-ready sizes.
- `favicon-html-snippet.html`: tags to add inside `<head>`.

## Install on Rutitas (GitHub Pages project site)
1. Copy all favicon files into the published root directory alongside the site's `index.html`.
2. Paste the contents of `favicon-html-snippet.html` inside the `<head>` of the main HTML page (and other pages if the site has multiple HTML entry points).
3. Commit and push. GitHub Pages will publish the assets with the next deployment.
4. Hard-refresh the site or open it in a private tab if the old favicon remains cached.

The snippet uses `/rutitas/` because the public site is hosted at `shamelessvibecoder.github.io/rutitas/`. If the repository's Pages base path changes, update that prefix accordingly.

This package only supplies favicon assets and HTML tags; it does not change the Rutitas repository or GitHub Pages configuration.
