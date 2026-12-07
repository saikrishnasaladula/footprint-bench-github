// Form, preview, outputs, save and copy.

document.addEventListener('DOMContentLoaded', function () {
  const output = document.getElementById('output');
  const diagram = document.getElementById('diagram');

                          diagram.innerHTML = DIAGRAMS.chip();

                          const land = calcChipLand(
                            { bodyLength: 1.6, bodyWidth: 0.8, terminalLength: 0.3 },
                            { toe: 0.35, heel: 0.05, side: 0.03 }
                            );
  output.textContent = writeKicadFootprint('R_0603_example', land);
});
