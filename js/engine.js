// Package templates, IPC-7351B calculations and KiCad file writer.
// Placeholder implementation: extend PACKAGES to add new package types.

const PACKAGES = {
  chip: {
    name: 'Chip (2-terminal)',
    fields: ['bodyLength', 'bodyWidth', 'terminalLength'],
  },
};

// Simplified land pattern: toe, heel and side goals for a nominal density level.
function calcChipLand(p, goals) {
  const toe = goals.toe;
  const heel = goals.heel;
  const side = goals.side;
  const padLength = p.terminalLength + toe + heel;
  const padWidth = p.bodyWidth + 2 * side;
  const centre = (p.bodyLength - p.terminalLength + toe - heel) / 2;
  return { padLength: padLength, padWidth: padWidth, centre: centre };
}

function writeKicadFootprint(name, land) {
  const x = land.centre.toFixed(3);
  const size = land.padLength.toFixed(3) + ' ' + land.padWidth.toFixed(3);
  return [
    '(footprint "' + name + '" (layer "F.Cu")',
    '  (pad "1" smd roundrect (at -' + x + ' 0) (size ' + size + ') (layers "F.Cu" "F.Paste" "F.Mask"))',
    '  (pad "2" smd roundrect (at ' + x + ' 0) (size ' + size + ') (layers "F.Cu" "F.Paste" "F.Mask"))',
    ')',
    ].join('\n');
}
