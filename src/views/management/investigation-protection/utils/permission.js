const DEFAULT_PERMISSION = {
  canDelete: false,
  canEditBasic: false,
  canEditAssign: false,
  canEditReport: false,
  canEditSatisfaction: false,
  canEditScore: false,
  canViewScore: false,
  canHold: false,
  canEditAll: false,
  canDoTask: false,
};

export function normalizeInvestigationPermission(permission) {
  if (!permission || typeof permission !== "object") {
    return { ...DEFAULT_PERMISSION };
  }
  return Object.keys(DEFAULT_PERMISSION).reduce((result, key) => {
    result[key] = key === "canHold"
      ? permission.canHold === true || permission.canhold === true
      : permission[key] === true;
    return result;
  }, {});
}

export function hasInvestigationPermission(permission, key) {
  const normalized = normalizeInvestigationPermission(permission);
  return normalized.canEditAll || normalized[key] === true;
}

export function canDoInvestigationTask(permission) {
  return normalizeInvestigationPermission(permission).canDoTask === true;
}

const toComparable = (value) => String(value ?? "").trim();

const collectCurrentUserKeys = (currentUser = {}) => [
  currentUser.userId,
  currentUser.id,
  currentUser.userCode,
  currentUser.account,
  currentUser.name,
  currentUser.userName,
  currentUser.fullname,
  currentUser.fullName,
  currentUser.nickName,
].map(toComparable).filter(Boolean);

const collectTaskOwnerKeys = (task = {}) => [
  task.createUserId,
  task.assignedUserId,
  task.createUserCode,
  task.assignedUserCode,
  task.createUserIdStr,
  task.assignedBy,
  task.createUserName,
  task.creatorName,
].map(toComparable).filter(Boolean);

export function canDeleteDraftInvestigationTask(task = {}, currentUser = {}) {
  const safeTask = task || {};
  const status = toComparable(safeTask.taskStatus || safeTask.status);
  const node = toComparable(safeTask.processNode || safeTask.wfStatus);
  if (status !== "待提交" && node !== "待提交") {
    return false;
  }

  const currentUserKeys = collectCurrentUserKeys(currentUser);
  const taskOwnerKeys = collectTaskOwnerKeys(safeTask);
  if (!currentUserKeys.length || !taskOwnerKeys.length) {
    return false;
  }

  return taskOwnerKeys.some((key) => currentUserKeys.includes(key));
}

export function canDeleteInvestigationTask(task = {}, currentUser = {}, hasDeletePermission = false) {
  return hasDeletePermission === true || canDeleteDraftInvestigationTask(task || {}, currentUser);
}
