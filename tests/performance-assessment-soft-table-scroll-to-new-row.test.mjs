import assert from "assert";
import { readFileSync } from "fs";

const source = readFileSync(
  "src/views/performance-assessment/components/PersonalPerformancePanel.vue",
  "utf8",
);

assert.match(
  source,
  /ref="softTableScrollRef"/,
  "Expected soft metric table scroll container to expose a ref for auto-scrolling",
);

assert.match(
  source,
  /:row-class-name="getSoftMetricTableRowClassName"/,
  "Expected soft metric table to mark the newly-added row for scrolling",
);

assert.match(
  source,
  /await scrollToSoftMetricTableRow\(newRow\.localKey\);/,
  "Expected appendSoftMetricTableRow to scroll to the newly-added blank row",
);
