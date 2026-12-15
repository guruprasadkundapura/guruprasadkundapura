# Animated GitHub Profile Cards

Edit only `profile/config.json` to change your name, role, location, about log, stack, projects and links. Your portrait is read from `assets/guru-pixel-portrait.jpg`.

The Node.js ES-module renderer builds paired light/dark animated SVG cards. GitHub Actions fetches real public GitHub metrics daily and regenerates README.md. If the token is unavailable locally, metrics are marked as sample data.

Run locally with Node.js 22+:

```bash
npm install
GITHUB_TOKEN=YOUR_TOKEN npm run build
```

The workflow uses GitHub's built-in token and needs Actions workflow permissions set to Read and write.
