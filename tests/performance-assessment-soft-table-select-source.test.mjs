import assert from "assert";
import { readFileSync } from "fs";

const source = readFileSync(
  "src/views/performance-assessment/components/PersonalPerformancePanel.vue",
  "utf8",
);

assert.match(
  source,
  /<el-table-column label="类型"[\s\S]*?<el-select[\s\S]*?<el-option[\s\S]*?<\/el-select>/,
  "Expected soft metric table type column to use el-select with el-option",
);
