# PVPSE Client Website

Independent public website for the Minecraft Fabric client, deployed from this repository to Netlify. The client source and release assets remain in [PVPSE](https://github.com/superielYT/PVPSE).

## Pages
- `index.html`: Ignite landing page and illustrative HUD.
- `features.html`: filterable client features.
- `downloads.html`: official client and resource pack downloads, requirements and release links.
- `changelog.html`: recent releases.
- `support.html`: installation, FAQ and issue tracker.

## Design and preferences
`styles.css` provides responsive Ignite branding with pixel accents. `logo.png` is the unchanged official v5.1.1 client icon; its flame is framed using CSS without stretching.
`app.js` powers EN/NL/FR language preferences, mobile navigation, feature filters, scroll effects, and Calm / Smooth / Ignite FX motion modes. Reduced-motion system preferences are respected. Preferences are stored locally on the visitor's device.

## Netlify
Deploy the main branch. No build command, framework or dependencies are required. The publish directory is the repository root, configured in `netlify.toml`.

## Release updates
The site currently describes v5.1.1. Edit the version text, hardware/software requirements and asset URLs in the physical HTML pages as new releases appear. The latest release link always points to GitHub's latest release page.

Not affiliated with Mojang or Microsoft.

## Interactive Ignite experience
The homepage contains a HUD demonstration with three palettes and independent module switches. Its sample numbers are illustrative, not live Minecraft telemetry. Original Web Audio interface sounds are off until a visitor enables them or explicitly presses Test sound. The SFX toggle and volume preferences are stored locally. No external sound downloads or autoplay are used.

## Launcher preview
The launcher page links to the separate, original PVPSE desktop launcher source in the `launcher-preview` branch of the PVPSE repository and its successful GitHub Actions Windows preview build. The preview is not a production release: live Microsoft/Xbox/Minecraft account authentication and game launch still require validation. GitHub artifacts may require sign-in and expire; the website does not claim that a finished public launcher release exists.
