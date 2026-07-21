import assert from "assert";
import { readFileSync } from "fs";

const styles = readFileSync("src/views/performance-assessment/styles.scss", "utf8");

assert.match(
  styles,
  /\.pp-soft-table\s+\.cell\s*\{[\s\S]*overflow:\s*visible;/,
  "Expected soft metric table cells to allow dropdown overflow",
);

assert.match(
  styles,
  /\.pp-soft-table-select-popper\s*\{[\s\S]*z-index:\s*[^;]+;/,
  "Expected soft metric table select popper to have explicit z-index",
);

assert.match(
  styles,
  /\.pp-soft-table-dialog\s*\{[\s\S]*height:\s*[^;]+;/,
  "Expected soft metric table dialog to keep a fixed height",
);

assert.match(
  styles,
  /\.pp-soft-table-scroll\s*\{[\s\S]*overflow:\s*auto;/,
  "Expected soft metric table scroll area to handle overflow with its own scrollbar",
);
