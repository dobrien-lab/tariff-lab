import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [html, app, css] = await Promise.all([
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../js/app.js", import.meta.url), "utf8"),
  readFile(new URL("../styles.css", import.meta.url), "utf8"),
]);

test("site uses only relative local source and asset paths", () => {
  assert.match(html, /src="js\/app\.js"/);
  assert.match(html, /href="styles\.css"/);
  assert.doesNotMatch(html + app + css, /(?:src|href)=["']https?:\/\//);
});

test("all seven chapters and both modes are present", () => {
  for (let chapter = 1; chapter <= 7; chapter += 1) {
    assert.match(app, new RegExp(`renderChapter${chapter}`));
  }
  assert.match(app, /Student mode/);
  assert.match(app, /Teacher mode/);
});

test("the twenty-point investigation and ten-point FRQ remain separate", () => {
  assert.match(app, /First-attempt investigation/);
  assert.match(app, /\/20/);
  assert.match(app, /FRQ · teacher review/);
  assert.match(app, /\/10/);
});

test("print and progress recovery features are included", () => {
  assert.match(css, /@media print/);
  assert.match(app, /localStorage/);
  assert.match(app, /Export progress/);
  assert.match(app, /Import progress/);
});
