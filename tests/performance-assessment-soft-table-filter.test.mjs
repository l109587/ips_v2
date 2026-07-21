import assert from "assert";
import { readFileSync } from "fs";

const source = readFileSync(
  "src/views/performance-assessment/components/PersonalPerformancePanel.vue",
  "utf8",
);

assert.match(
  source,
  /<div v-if="hasTypeFilter\(softTableDialogGroupKey\)" class="pp-soft-table-toolbar">[\s\S]*?类型筛选/,
  "Expected soft metric table dialog to expose the existing type filter UI",
);

assert.match(
  source,
  /<el-table[\s\S]*?:data="softTableDialogFilteredRows"/,
  "Expected soft metric table dialog to render filtered rows",
);

assert.match(
  source,
  /const softTableDialogFilteredRows = computed\(\(\) =>[\s\S]*?filterSoftMetricRecords\([\s\S]*?softTableDialogGroupKey\.value,[\s\S]*?softTableDialogRows\.value,[\s\S]*?softTableDialogSelectedTypes\.value[\s\S]*?\)/,
  "Expected soft metric table dialog to use its own type filter state",
);

assert.match(
  source,
  /const softTableDialogSelectedTypes = ref\(\[\]\);/,
  "Expected soft metric table dialog to maintain separate selected types from the outer list",
);
