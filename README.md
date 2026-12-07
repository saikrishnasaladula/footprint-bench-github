# footprint-bench-github

A browser-based PCB footprint generator. Pick a package type, enter the dimensions, and get an IPC-7351B footprint as a KiCad file.

## How to use

Open index.html in a browser, choose a package template, fill in the form, check the preview, then save or copy the generated KiCad footprint.

## How to publish it

Push the repository to GitHub, then enable GitHub Pages from the main branch. The .nojekyll file makes Pages serve the files as they are.

## How to add packages

Add a new package template in js/engine.js and a matching reference drawing in js/diagrams.js.

## Licence

MIT, see LICENSE.
