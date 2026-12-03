# Hosted demo

**Status: not published or verified.** The proposed GitHub Pages project URL is
`https://danov1m.github.io/SignalLab/`. Use the [offline HTML](../web/portable/SignalLab.html)
or [local quick start](../README.md#quick-start) in the meantime.

## Prepare a deployment artifact locally

Run these commands in the repository root. They neither contact GitHub nor publish anything.

```sh
npm run build -- dist/pages/index.html
node -e "require('node:fs').writeFileSync('dist/pages/.nojekyll', '')"
```

The publish artifact is only `index.html` and `.nojekyll`; the current standalone build
embeds the styles, scripts and advanced lab. Preview it under the project subpath
with local HTTP before publishing, and verify both the main workbench and the embedded lab.

## Publish only after explicit approval

Use a dedicated `gh-pages` branch containing only those two files. In **Settings → Pages**,
select **Deploy from a branch**, `gh-pages`, and `/ (root)`. Do not publish the source
or review branch directly, add automatic deployments, or select a custom domain.
Verify the resulting HTTPS URL and the core workbench/advanced lab before adding a
live link to the README and repository About panel. A hosted microphone test additionally
needs explicit browser permission on a physical device.
