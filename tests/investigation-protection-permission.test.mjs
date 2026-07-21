import assert from "assert";
import { readFileSync } from "fs";

const source = readFileSync("src/views/management/investigation-protection/utils/permission.js", "utf8");
const moduleSource = source
  .replace(/export function\s+([A-Za-z0-9_$]+)\s*\(/g, "function $1(")
  .replace(/export const\s+([A-Za-z0-9_$]+)\s*=/g, "const $1 =");

const factory = new Function(`${moduleSource}
return {
  canDeleteDraftInvestigationTask,
};
`);

const { canDeleteDraftInvestigationTask } = factory();

assert.equal(
  canDeleteDraftInvestigationTask(
    { taskStatus: "待提交", createUserId: 7, createUserIdStr: "张三" },
    { userId: "7", name: "张三" },
  ),
  true,
);

assert.equal(
  canDeleteDraftInvestigationTask(
    { taskStatus: "待提交", createUserId: 7, createUserIdStr: "张三" },
    { userId: "8", name: "李四" },
  ),
  false,
);

assert.equal(
  canDeleteDraftInvestigationTask(
    { taskStatus: "待分配", createUserId: 7, createUserIdStr: "张三" },
    { userId: "7", name: "张三" },
  ),
  false,
);

assert.equal(
  canDeleteDraftInvestigationTask(
    { processNode: "待提交", assignedUserId: "u-1", assignedBy: "王五" },
    { id: "u-1", fullName: "王五" },
  ),
  true,
);

assert.equal(
  canDeleteDraftInvestigationTask(null, { userId: "7", name: "张三" }),
  false,
);
