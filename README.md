# Footprint Bench

Make KiCad footprints from the package dimensions in a component datasheet.

Enter the dimensions from the datasheet's package drawing, and Footprint Bench gives you two outputs:

1. **A KiCad footprint file (`.kicad_mod`)**, ready to add to a footprint library.
2. **Coordinates for manual design**: every pad's position, size and shape, plus the silkscreen, body outline, courtyard and text positions, so you can draw the footprint by hand in the KiCad footprint editor (or any other EDA tool). The pad table can be saved as a CSV file.

Each package type has a reference drawing that shows which datasheet measurement goes in which field.

![Footprint Bench screenshot](docs/screenshot.png)

## Supported packages

| Package type | Covers |
|---|---|
| Chip | 2-terminal chip parts: resistors, capacitors, inductors, LEDs (0402, 0603, 0805, 1206…) |
| SOIC / SOP | Gull-wing leads on 2 sides: SOIC, SOP, SSOP, TSSOP, MSOP, with or without an exposed pad |
| SOT-23 | SOT-23 with 3, 5 or 6 leads |
| QFP | Gull-wing leads on 4 sides: QFP, LQFP, TQFP |
| QFN / DFN | No-lead packages with an exposed pad: QFN, DFN, SON |
| BGA | Ball grid arrays, with missing balls |
| Through-hole | DIP packages and pin headers, 1 or 2 rows |

## How to use it

1. Open `index.html` in a web browser. No installation or internet connection is needed (the fonts load from Google Fonts when online and fall back to system fonts offline).
2. Pick the package type.
3. Enter the dimensions from the datasheet in millimetres. For min/max fields, use the datasheet's min and max columns. If the datasheet only gives one value, fill in one box.
4. Check the preview.
5. Under **Output**, either save the `.kicad_mod` file or switch to **Coordinates for manual design**.

### Adding the footprint to KiCad

1. Put the `.kicad_mod` file in a folder whose name ends in `.pretty` (for example `MyFootprints.pretty`).
2. In KiCad, open **Preferences → Manage Footprint Libraries** and add that folder.

The file format works with KiCad 8 and KiCad 9.

## How the pads are calculated

Pad sizes use the IPC-7351B land pattern formulas at nominal density. They take the min/max tolerances of the package into account and assume 0.05 mm fabrication and placement tolerance. Pads are trimmed when needed to keep at least 0.2 mm between neighbouring pads.

The footprints also include:

- silkscreen kept 0.2 mm away from pads, with a pin 1 marker
- the body outline on the fabrication layer (F.Fab), with a pin 1 chamfer
- a courtyard (F.CrtYd) around the pads and body
- split solder paste windows on exposed pads

Coordinates follow KiCad's convention: millimetres, X to the right, Y downwards, viewed from the top. Surface-mount footprints have their origin at the centre of the part; through-hole footprints at the centre of pin 1.

> **Always check the result against the manufacturer's recommended land pattern before ordering boards.** Datasheets don't all use the same letters for the same measurement, so compare the reference drawings with your datasheet's drawing.

## Publishing it with GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, and save.
4. After a minute the tool is live at `https://<your-username>.github.io/<repository-name>/`.

## Project structure

```
index.html          Page layout
css/style.css       Styles (light and dark mode)
js/engine.js        Package templates, IPC-7351B calculations, KiCad file writer
js/diagrams.js      Reference drawings for each package type
js/app.js           Form, preview, outputs, save and copy
docs/screenshot.png Screenshot for this README
```

It's plain HTML, CSS and JavaScript with no build step and no dependencies.

### Adding a package type

1. In `js/engine.js`, add an entry to `TPL` (its fields and default values) and a function to `GEN` that returns the pads and body size. Add the key to `TPL_ORDER` and a small icon to `PIC`.
2. In `js/diagrams.js`, add a reference drawing to `D` and its view box to `VB`. Use the field keys in `dH`/`dV` so the drawing links to the fields.

## License

[MIT](LICENSE)
