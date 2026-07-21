import assert from "assert";
import {
  buildSoftMetricTableSaveQueues,
  cloneSoftMetricTableRows,
  createEmptySoftMetricTableRow,
  getSoftMetricDraftRowIndex,
  replaceSoftMetricTableRowWithSavedRecord,
} from "../src/views/performance-assessment/softMetricTableUtils.mjs";

const rows = cloneSoftMetricTableRows(
  [
    {
      id: 11,
      type: "外部课题",
      content: "已有记录",
      occurredDate: "2026-06-01",
      originalType: "3001",
      autoAdd: 0,
    },
  ],
  {
    resolveTypeLabel: (value) => value,
  },
);

assert.equal(rows.length, 1);
assert.equal(rows[0].id, "11");
assert.equal(rows[0].isDirty, false);

const draftRow = createEmptySoftMetricTableRow();
draftRow.type = "对外发文";
draftRow.content = "新增草稿";
draftRow.occurredDate = "2026-06-24";

const rowsWithDraft = [...rows, draftRow];
assert.equal(
  getSoftMetricDraftRowIndex(rowsWithDraft),
  1,
  "Expected last draft row index to be found",
);

const replacedRows = replaceSoftMetricTableRowWithSavedRecord(rowsWithDraft, 1, {
  id: 22,
  type: "5008",
  content: "后端返回的新记录",
  occurredDate: "2026-06-24",
  autoAdd: 0,
}, {
  resolveTypeLabel: (value) => value === "5008" ? "对外发文" : value,
});

assert.equal(replacedRows[1].id, "22");
assert.equal(replacedRows[1].type, "对外发文");
assert.equal(replacedRows[1].content, "后端返回的新记录");
assert.equal(replacedRows[1].originalType, "5008");
assert.equal(replacedRows[1].isDirty, false);
assert.equal(replacedRows[1].isNew, false);

replacedRows[0].isDirty = true;

const saveQueues = buildSoftMetricTableSaveQueues([
  replacedRows[0],
  replacedRows[1],
  {
    ...createEmptySoftMetricTableRow(),
    type: "外部荣誉",
    content: "最后一条草稿",
    occurredDate: "2026-06-25",
  },
]);

assert.equal(saveQueues.updateRows.length, 1);
assert.equal(saveQueues.updateRows[0].id, "11");
assert.equal(saveQueues.draftRow?.content, "最后一条草稿");
