# DSH Plugin Hub Index

This repository publishes the DSH Plugin Hub catalog as a DeepSeek Harness
format-1 plugin index. The published index URL is:

`https://raw.githubusercontent.com/High-cla/dsh-plugin-index/main/public/index.json`

The daily GitHub Actions workflow reads the verified catalog from
`https://api.dsh-plugin.org/plugins.zh.json`, selects installable npm package
names as input for DeepSeek Harness's reference generator, then
commits the generated `index.json` and any icon files to this public repository.
GitHub Raw serves the file directly over HTTPS. The workflow reuses both the
pnpm package store and generator source cache between runs.
Only published npm bundles accepted by DSH are listed; packages missing a
valid install source, version, or DSH compatibility declaration are omitted.

To publish immediately, run **Actions → Publish plugin index → Run workflow**.
The workflow can also be run on demand with `workflow_dispatch`.

In DeepSeek Harness, enable **Experimental plugins → Custom plugin indexes**,
open **Discover → Add index source**, and enter the URL above. The index is
updated by the scheduled workflow; it is not the original DSH Plugin Hub API
response. GitHub Pages is not required.

The index contains third-party plugin metadata and install sources. Review each
plugin's source in DeepSeek Harness before installing.
