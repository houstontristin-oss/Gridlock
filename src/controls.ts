export const controlsMarkup = `
<dialog id="controls" aria-labelledby="controls-title">
  <form method="dialog">
    <header><h2 id="controls-title">Controls</h2><button aria-label="Close controls" autofocus>×</button></header>
    <h3>Build</h3>
    <dl>
      <dt>Place a building</dt><dd>Card, then tile</dd>
      <dt>Lay roads</dt><dd><kbd>R</kbd> Click or drag</dd>
      <dt>Demolish</dt><dd><kbd>X</kbd> Click a piece</dd>
      <dt>Undo</dt><dd><kbd>⌘ / Ctrl</kbd> + <kbd>Z</kbd></dd>
      <dt>Cancel selection</dt><dd><kbd>Esc</kbd></dd>
    </dl>
    <h3>Camera &amp; menu</h3>
    <dl>
      <dt>Turn 90°</dt><dd>Middle-drag or Q / E</dd>
      <dt>Pan</dt><dd>WASD, arrows or right-drag</dd>
      <dt>Zoom</dt><dd>Scroll or <kbd>−</kbd> <kbd>+</kbd></dd>
      <dt>Reset view</dt><dd><kbd>0</kbd> or ◎</dd>
      <dt>Toggle controls</dt><dd><kbd>?</kbd></dd>
      <dt>Open with no selection</dt><dd><kbd>Esc</kbd></dd>
    </dl>
    <h3>Placement guide</h3>
    <div class="legend"><span>Available</span><span>Blocked</span><span>Synergy</span></div>
    <button class="primary">Resume<span>Esc</span></button>
  </form>
</dialog>`;
