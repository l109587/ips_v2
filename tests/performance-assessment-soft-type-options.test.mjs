import assert from "assert";
import { readFileSync } from "fs";

const source = readFileSync(
  "src/views/performance-assessment/components/PersonalPerformancePanel.vue",
  "utf8",
);

function extractSnippet(pattern, label) {
  const match = source.match(pattern);
  assert.ok(match, `Expected to find ${label} in PersonalPerformancePanel.vue`);
  return match[0];
}

const normalizeSnippet = extractSnippet(
  /const normalizeTypeText = \(value\) => \{[\s\S]*?\n\};/,
  "normalizeTypeText",
);
const typeMapSnippet = extractSnippet(
  /const softDialogTypeMap = \{[\s\S]*?\n\};/,
  "softDialogTypeMap",
);
const getTypeOptionsSnippet = extractSnippet(
  /const getTypeOptionsFromApi = \(groupKey\) => \{[\s\S]*?\n\};/,
  "getTypeOptionsFromApi",
);
const softDialogTypeOptionsSnippet = extractSnippet(
  /const softDialogTypeOptions = computed\(\(\) => \{[\s\S]*?\n\}\);/,
  "softDialogTypeOptions",
);

function createHarness(props, softDialogGroupKey) {
  const factory = new Function(
    "props",
    "softDialogGroupKey",
    "computed",
    `${normalizeSnippet}
${typeMapSnippet}
${getTypeOptionsSnippet}
${softDialogTypeOptionsSnippet}
return { getTypeOptionsFromApi, softDialogTypeOptions };`,
  );

  return factory(props, softDialogGroupKey, (getter) => ({ value: getter() }));
}

const noApiHarness = createHarness(
  { performance: { typeOptionsByMetricKey: {} } },
  { value: "publicity" },
);

assert.deepEqual(
  noApiHarness.getTypeOptionsFromApi("publicity"),
  [],
  "Expected getTypeOptionsFromApi to return [] when queryClass has no options",
);

const withApiHarness = createHarness(
  {
    performance: {
      typeOptionsByMetricKey: {
        publicity: ["接口类型A", "接口类型B"],
      },
    },
  },
  { value: "publicity" },
);

assert.deepEqual(
  withApiHarness.softDialogTypeOptions.value,
  ["接口类型A", "接口类型B"],
  "Expected add-dialog type options to come directly from queryClass data",
);
