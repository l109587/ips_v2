let softMetricTableRowSeed = 0;

const normalizeText = (value) => {
  if (value == null) return "";
  const text = String(value).trim();
  if (!text) return "";
  const lower = text.toLowerCase();
  if (lower === "null" || lower === "undefined") return "";
  return text;
};

const nextSoftMetricTableRowKey = () => {
  softMetricTableRowSeed += 1;
  return `soft-metric-table-row-${softMetricTableRowSeed}`;
};

export function createEmptySoftMetricTableRow() {
  return {
    localKey: nextSoftMetricTableRowKey(),
    id: "",
    type: "",
    occurredDate: "",
    content: "",
    createTime: "",
    originalType: "",
    autoAdd: 0,
    isDirty: true,
    isNew: true,
  };
}

export function createSoftMetricTableRow(record = {}, options = {}) {
  const resolveTypeLabel = options.resolveTypeLabel || ((value) => value);
  const resolvedType = normalizeText(resolveTypeLabel(record.type));
  const originalType = normalizeText(record.originalType || record.type);

  return {
    localKey: normalizeText(record.localKey) || nextSoftMetricTableRowKey(),
    id: normalizeText(record.id),
    type: resolvedType,
    occurredDate: normalizeText(record.occurredDate),
    content: normalizeText(record.content),
    createTime: normalizeText(record.createTime || record.createDate),
    originalType,
    autoAdd: record.autoAdd === 1 ? 1 : 0,
    isDirty: false,
    isNew: !normalizeText(record.id),
  };
}

export function cloneSoftMetricTableRows(records = [], options = {}) {
  return (Array.isArray(records) ? records : []).map((record) =>
    createSoftMetricTableRow(record, options),
  );
}

export function getSoftMetricDraftRowIndex(rows = []) {
  return (Array.isArray(rows) ? rows : []).findIndex((row) => !normalizeText(row?.id));
}

export function replaceSoftMetricTableRowWithSavedRecord(
  rows = [],
  rowIndex,
  serverRecord = {},
  options = {},
) {
  if (!Array.isArray(rows) || rowIndex < 0 || rowIndex >= rows.length) {
    return Array.isArray(rows) ? [...rows] : [];
  }

  const currentRow = rows[rowIndex] || {};
  const nextRows = [...rows];
  const nextRow = createSoftMetricTableRow(
    {
      ...serverRecord,
      localKey: currentRow.localKey,
      originalType: normalizeText(serverRecord.type) || currentRow.originalType,
    },
    options,
  );
  nextRows[rowIndex] = nextRow;
  return nextRows;
}

export function buildSoftMetricTableSaveQueues(rows = []) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const updateRows = safeRows.filter(
    (row) => normalizeText(row?.id) && row?.isDirty,
  );
  const draftCandidates = safeRows.filter(
    (row) =>
      !normalizeText(row?.id) &&
      (normalizeText(row?.type) || normalizeText(row?.occurredDate) || normalizeText(row?.content)),
  );

  return {
    updateRows,
    draftRow: draftCandidates.length ? draftCandidates[draftCandidates.length - 1] : null,
  };
}
