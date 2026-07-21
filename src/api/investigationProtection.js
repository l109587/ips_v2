import {
  investigationProtectionMockList,
  investigationProtectionOptions,
} from "@/mock/investigationProtection/data";
import request from "@/utils/request";
import ipServiceApi from "@/api/ipServiceApi.config.js";
import { getToken } from "@/utils/auth";
import { queryUserAll } from "@/api/caseList";
import { queryZZWorkGroupUrl } from "@/api/billApi";

export function queryInvestigationProtectionList(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionList,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionDetail(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionDetail,
    method: "post",
    data,
    ...config,
  }).then((res) => ({
    ...res,
    data: adaptInvestigationProtectionDetail(res.data),
  }));
}

export function getInvestigationProtectionCaseInfo(data, config = {}) {
  return request({
    url: ipServiceApi.getInvestigationProtectionCaseInfo,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionScoreTypeTree(data = {}, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionScoreTypeTree,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionTaskRecord(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionTaskRecord,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionCommunicationList(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionCommunicationList,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionCommunicationRelatedUsers(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionCommunicationRelatedUsers,
    method: "post",
    data: {
      tokenID: getToken(),
      ...data,
    },
    ...config,
  });
}

export function createInvestigationProtectionCommunication(data, config = {}) {
  return request({
    url: ipServiceApi.createInvestigationProtectionCommunication,
    method: "post",
    data,
    ...config,
  });
}

export function updateInvestigationProtectionCommunication(data, config = {}) {
  return request({
    url: ipServiceApi.updateInvestigationProtectionCommunication,
    method: "post",
    data,
    ...config,
  });
}

export function deleteInvestigationProtectionCommunication(data, config = {}) {
  return request({
    url: ipServiceApi.deleteInvestigationProtectionCommunication,
    method: "post",
    data,
    ...config,
  });
}

export function saveInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.saveInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function deleteInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.deleteInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function submitInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.submitInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function viewInvestigationProtectionMaterialPdf(data, config = {}) {
  return request({
    url: ipServiceApi.viewPdf,
    method: "post",
    data,
    ...config,
  });
}

export function recordInvestigationProtectionOnlineEdit(data, config = {}) {
  return request({
    url: ipServiceApi.recordOnlienEdit,
    method: "post",
    data,
    ...config,
  });
}

export function assignInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.assignInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function acceptInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.acceptInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function holdInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.holdInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function completeInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.completeInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function evaluateInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.evaluateInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function scoreInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.scoreInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function scoreAuditInvestigationProtectionTaskApi(data, config = {}) {
  return request({
    url: ipServiceApi.scoreAuditInvestigationProtectionTask,
    method: "post",
    data,
    ...config,
  });
}

export function copyInvestigationProtectionByManagementApi(data, config = {}) {
  return request({
    url: ipServiceApi.copyInvestigationProtectionByManagement,
    method: "post",
    data,
    ...config,
  });
}

export function queryInvestigationProtectionClass(classId, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionClass,
    method: "get",
    params: { classId },
    ...config,
  });
}

export function queryInvestigationProtectionRegion(data, config = {}) {
  return request({
    url: ipServiceApi.queryInvestigationProtectionRegion,
    method: "post",
    data,
    ...config,
  });
}

export function uploadInvestigationProtectionMaterial(file, extraData = {}, config = {}) {
  const formData = new FormData();
  formData.append("tokenID", getToken());
  Object.keys(extraData || {}).forEach((key) => {
    if (extraData[key] !== undefined && extraData[key] !== null) {
      formData.append(key, extraData[key]);
    }
  });
  formData.append("attachFile", file);
  return request({
    url: ipServiceApi.createInvestigationProtectionMaterial,
    method: "post",
    data: formData,
    headers: {
      "Content-Type": "multipart/form-data",
    },
    ...config,
  });
}

const statusNodeMap = {
  待提交: "待提交",
  待分配: "下达指令",
  待接受: "分配任务",
  执行中: "接受任务",
  已搁置: "接受任务",
  搁置: "接受任务",
  待评估: "生成报告",
  质量评估: "质量评估",
  绩效调整: "绩效调整",
  绩效审核: "绩效审核",
  已结案: "已结案",
};

const toArray = (value) => (Array.isArray(value) ? value : []);
const normalizeBizFileType = (value) => (Number(value) === 2 ? 2 : 1);
const normalizeSpecialCase = (value) => value === true || value === "true" || Number(value) === 1;

const formatFileType = (fileName = "") => {
  const index = fileName.lastIndexOf(".");
  return index > -1 ? fileName.slice(index + 1).toUpperCase() : "附件";
};

const buildTimeline = (detail) => {
  const list = [];
  if (detail.submitDate) {
    list.push({
      title: "下达指令",
      user: detail.createUserIdStr || "创建人",
      time: detail.submitDate,
      status: "success",
      desc: "客户组提交调查保护任务。",
    });
  }
  if (detail.assignTime) {
    list.push({
      title: "分配任务",
      user: "调查保护管理小组",
      time: detail.assignTime,
      status: "success",
      desc: "已完成任务分配。",
    });
  }
  if (detail.acceptTime) {
    list.push({
      title: "接受任务",
      user: toArray(detail.assignees).map((item) => item.userName).filter(Boolean).join("、") || "调查员",
      time: detail.acceptTime,
      status: "success",
      desc: "调查员已接受任务。",
    });
  }
  if (detail.finishTime) {
    list.push({
      title: "生成报告",
      user: "调查员",
      time: detail.finishTime,
      status: "success",
      desc: "调查报告已生成。",
    });
  }
  if (!list.length) {
    list.push({
      title: detail.wfStatus || detail.status || "下达指令",
      user: detail.createUserIdStr || "系统",
      time: detail.createDate || "",
      status: "process",
      desc: "等待下一步流程处理。",
    });
  }
  return list;
};

const adaptInvestigationProtectionDetail = (detail = {}) => {
  if (!detail) {
    return null;
  }

  const assignees = toArray(detail.assignees);
  const rights = toArray(detail.rights);
  const infringers = toArray(detail.infringers);
  const attachments = toArray(detail.attachments);
  const report = detail.report || {};
  const score = detail.score || {};
  const reportFiles = toArray(report.fileList);
  const instructionAttachmentRows = attachments.filter(
    (item) => normalizeBizFileType(item.bizFileType) === 1,
  );
  const reportAttachmentRows = attachments.filter(
    (item) => normalizeBizFileType(item.bizFileType) === 2,
  );
  const investigators = assignees.map((item) => item.userName).filter(Boolean);
  const personScores = assignees.map((item) => ({
    name: item.userName,
    autoScore: score.autoScore ?? score.baseScore ?? detail.finalScore ?? 0,
    adjustedScore: item.assigneeScore ?? score.finalScore ?? detail.finalScore ?? 0,
    addedDate: item.addDate || detail.assignTime || "",
  }));
  const processNode = statusNodeMap[detail.wfStatus] ||
    statusNodeMap[detail.status] ||
    detail.wfStatus ||
    detail.status ||
    "下达指令";

  return {
    ...detail,
    taskStatus: detail.status || detail.taskStatus || "",
    processNode,
    customer: detail.custName || detail.customer || "",
    customerGroup: detail.custGroupName || detail.custGroupIdStr || detail.custGroup || detail.customerGroup || "",
    undertakingGroup: detail.workGroupNames || detail.undertakingGroup || "",
    rightType: detail.rightType || "",
    province: detail.provinceName || detail.province || "",
    city: detail.cityName || detail.city || "",
    deadline: detail.taskLimitDate || detail.deadline || "",
    workCategory: detail.categoryName || detail.workCategory || "",
    investigators,
    specialCase: normalizeSpecialCase(detail.isSpecial) || normalizeSpecialCase(detail.specialCase),
    source: detail.caseSource || detail.source || "",
    instructionSummary: detail.summary || detail.instructionSummary || "",
    background: detail.backgroundInfo || detail.background || "",
    requirement: detail.taskRequire || detail.requirement || "",
    refinedRequirement: detail.taskRequireDetail || detail.refinedRequirement || "",
    satisfaction: detail.satisfaction || score.satisfaction || "待评价",
    qualityRemark: detail.evaluateComment || score.evaluateComment || "",
    performanceScore: detail.finalScore ?? score.finalScore ?? 0,
    baseScore: score.baseScore ?? detail.baseScore ?? 0,
    assignedBy: detail.createUserIdStr || detail.assignedBy || "",
    assignedUserId: detail.createUserId || detail.assignedUserId || "",
    assignedDate: detail.submitDate || detail.assignedDate || "",
    completedDate: detail.finishTime || detail.completedDate || "",
    rightsInfo: rights.map((item) => ({
      name: item.rightName,
      number: item.rightNo,
      className: item.tmCategory,
    })),
    infringers: infringers.map((item) => ({
      name: item.infringerName,
      address: item.infringerAddress,
    })),
    instructionAttachments: instructionAttachmentRows.map((item) => ({
      uid: item.attachmentId || item.materialId || item.address,
      name: item.fileName || item.name || item.address || "附件",
      type: item.fileType || formatFileType(item.fileName || item.address),
      fileName: item.fileName || item.name || "",
      fileSize: item.fileSize || item.size || "",
      fileType: item.fileType || formatFileType(item.fileName || item.address),
      bizFileType: normalizeBizFileType(item.bizFileType),
      uploadTime: item.createDate || item.modifyDate || "",
      creater: item.creater || item.createUserName || item.uploadUser || "",
      address: item.address,
      materialId: item.materialId,
      uploadUser: item.createUserName || item.uploadUser || "",
    })),
    reportAttachments: reportAttachmentRows.map((item) => ({
      uid: item.attachmentId || item.materialId || item.address,
      attachmentId: item.attachmentId,
      materialId: item.materialId,
      address: item.address,
      name: item.fileName || item.name || item.address || "附件",
      type: item.fileType || formatFileType(item.fileName || item.address),
      fileName: item.fileName || item.name || "",
      fileSize: item.fileSize || item.size || "",
      fileType: item.fileType || formatFileType(item.fileName || item.address),
      bizFileType: 2,
      uploadTime: item.createDate || item.modifyDate || "",
      creater: item.creater || item.createUserName || item.uploadUser || "",
      uploadUser: item.createUserName || item.uploadUser || "",
    })),
    assigneeList: assignees.map((item) => ({
      assigneeId: item.assigneeId,
      userId: item.userId,
      userName: item.userName,
      name: item.userName,
      workGroupId: item.workGroupId,
      workGroupName: item.workGroupName,
      score: item.assigneeScore,
      addDate: item.addDate || detail.assignTime || "",
    })),
    reports: {
      briefSubmitted: Boolean(detail.summary || report.summaryContent || detail.summaryContent),
      brief: detail.summary || report.summaryContent || detail.summaryContent || "",
      formalReport: report.processContent || report.suggestionContent || "",
      attachments: (reportAttachmentRows.length ? reportAttachmentRows : reportFiles).map((item) => ({
        name: item.fileName || item.filePath || "附件",
        type: item.fileType || formatFileType(item.fileName || item.filePath),
        fileName: item.fileName || item.filePath || "",
        fileSize: item.fileSize || item.size || "",
        fileType: item.fileType || formatFileType(item.fileName || item.filePath),
        bizFileType: normalizeBizFileType(item.bizFileType || 2),
        uploadUser: item.createUserName || item.uploadUser || "",
        uploadTime: item.createDate || "",
        address: item.address || item.filePath,
        path: item.filePath,
        materialId: item.materialId,
      })),
    },
    score: {
      autoScore: score.autoScore ?? 0,
      baseScore: score.baseScore ?? 0,
      extraScore: score.extraScore ?? 0,
      finalScore: score.finalScore ?? detail.finalScore ?? 0,
      adjustReason: score.adjustReason || "",
      scoreTime: score.scoreTime || "",
      scoreStatus: score.scoreStatus || "",
      auditUserName: score.auditUserName || "",
    },
    // 兼容旧页面字段，后续可删除
    scoring: {
      autoScore: score.autoScore ?? 0,
      baseScore: score.baseScore ?? 0,
      extraScore: score.extraScore ?? 0,
      adjustedScore: score.finalScore ?? detail.finalScore ?? 0,
      adjustmentReason: score.adjustReason || "",
      adjustmentDate: score.scoreTime || "",
      extraHandlers: assignees.filter((item) => Number(item.isAddedLater) === 1).map((item) => item.userName),
      personScores,
      auditStatus: score.scoreStatus || "",
      auditUser: score.auditUserName || "",
    },
    limitFeedbacks: toArray(detail.holdList).map((item) => ({
      remindDate: item.holdTime || "",
      remindType: item.holdStatus || "搁置记录",
      feedbackUser: item.holdUserName || "",
      feedbackTime: item.releaseTime || item.holdTime || "",
      progress: item.holdReason || "",
      nextAction: item.releaseTime ? "已恢复" : "待恢复",
    })),
    timeline: detail.timeline || buildTimeline(detail),
    operationLogs: detail.operationLogs || [],
    parallelTasks: detail.parallelTasks || [],
  };
};

// 使用模块级变量保存当前会话中的模拟数据。
// 这样界面内的新增、编辑、复制可以立即反馈，后续替换为接口时也只需替换这些函数。
let taskStore = JSON.parse(JSON.stringify(investigationProtectionMockList)).map((item, index) => ({
  ...item,
  invtId: item.invtId ?? index + 1,
  invtNo: item.invtNo || item.taskId,
  taskId: typeof item.taskId === "number" ? item.taskId : index + 1001,
}));

const clone = (data) => JSON.parse(JSON.stringify(data));

const wait = (data, timeout = 160) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(clone(data)), timeout);
  });

const includesText = (target, keyword) =>
  `${target || ""}`.toLowerCase().includes(`${keyword || ""}`.toLowerCase());

const sortByAssignedDateDesc = (list) =>
  [...list].sort(
    (a, b) => new Date(b.assignedDate || "1900-01-01") - new Date(a.assignedDate || "1900-01-01"),
  );

const normalizeClassRows = (source = [], classId) => {
  const list = Array.isArray(source)
    ? source
    : source?.[classId] || source?.[String(classId)] || source?.data || [];
  return (Array.isArray(list) ? list : []).map((item) =>
    item.typeName ||
    item.label ||
    item.name ||
    item.className ||
    item.codeName ||
    item.value ||
    item.itemName ||
    "",
  ).filter(Boolean);
};

const normalizeRegionRows = (list = [], preferAbbrName = false) =>
  (Array.isArray(list) ? list : []).map((item) => ({
    name: (preferAbbrName ? item.abbrName : "") ||
      item.regionName ||
      item.name ||
      item.label ||
      item.regName ||
      item.areaName ||
      "",
    code: item.regionCode || item.code || item.value || item.regCode || item.areaCode || "",
  })).filter((item) => item.name);

const normalizeInvestigatorRows = (source = []) => {
  const list = Array.isArray(source) ? source : source?.data || [];
  return (Array.isArray(list) ? list : [])
    .map((item) => {
      if (typeof item === "string") {
        return {
          userId: item,
          userName: item,
          name: item,
          workGroupId: "",
          workGroupName: "",
        };
      }
      const userId = item.userId ?? item.id ?? item.value ?? item.user_id ?? "";
      const userName = item.fullname ||
        item.fullName ||
        item.userName ||
        item.userIdStr ||
        item.name ||
        item.realName ||
        item.nickName ||
        item.employeeName ||
        item.staffName ||
        item.label ||
        item.value ||
        "";
      return {
        ...item,
        userId,
        userName,
        name: userName,
        workGroupId: item.workGroupId || item.wkgId || item.workgroupId || "",
        workGroupName: item.workGroupName || item.groupName || item.wkgName || item.workgroupName || "",
      };
    })
    .filter((item) => item.userId || item.userName);
};

const normalizeWorkGroupRows = (source = []) => {
  const list = Array.isArray(source)
    ? source
    : Array.isArray(source?.data)
      ? source.data
      : Array.isArray(source?.groups)
        ? source.groups
      : Array.isArray(source?.rows)
        ? source.rows
        : Array.isArray(source?.list)
          ? source.list
          : Array.isArray(source?.records)
            ? source.records
            : [];
  return (Array.isArray(list) ? list : [])
    .map((item) => {
      if (typeof item === "string") {
        return {
          workGroupId: item,
          workGroupName: item,
        };
      }
      return {
        ...item,
        workGroupId: item.workGroupId || item.wkgId || item.wkgid || item.wkgID || item.id || item.value || "",
        workGroupName: item.workGroupName || item.groupName || item.wkgName || item.name || item.label || "",
      };
    })
    .filter((item) => item.workGroupId || item.workGroupName);
};

const normalizeScoreTypeTree = (list = [], level = 0) =>
  (Array.isArray(list) ? list : []).map((item) => {
    const children = normalizeScoreTypeTree(item.children || [], level + 1);
    const scoreTypeId = item.scoreTypeId ?? (children.length ? undefined : item.value);
    const label = item.label || item.subCategoryName || item.categoryName || "";
    return {
      ...item,
      value: scoreTypeId || item.categoryName || label,
      label,
      originLabel: item.originLabel || label,
      scoreTypeId,
      baseScore: item.baseScore ?? item.score ?? 0,
      disabled: Boolean(item.disabled),
      children,
    };
  }).filter((item) => item.label);

const flattenScoreTypeTree = (list = [], parentLabels = []) =>
  (Array.isArray(list) ? list : []).reduce((rows, item) => {
    const currentLabels = item.label ? parentLabels.concat(item.label) : parentLabels;
    if (item.scoreTypeId) {
      rows.push({
        value: item.scoreTypeId,
        label: currentLabels.join("/"),
        scoreTypeId: item.scoreTypeId,
        score: item.baseScore ?? item.score ?? 0,
        baseScore: item.baseScore ?? item.score ?? 0,
        categoryName: item.categoryName || parentLabels[parentLabels.length - 1] || "",
        subCategoryName: item.subCategoryName || item.label,
        categoryPath: currentLabels,
        workContentDesc: item.workContentDesc,
      });
    }
    return rows.concat(flattenScoreTypeTree(item.children || [], currentLabels));
  }, []);

const buildFallbackScoreTypeTree = () =>
  normalizeScoreTypeTree([
    {
      label: "调查保护",
      categoryName: "调查保护",
      children: investigationProtectionOptions.workCategoryList || [],
    },
  ]);

export function fetchInvestigationProtectionOptions() {
  return Promise.all([
    queryInvestigationProtectionClass(1020).then((res) => res.data || []).catch(() => []),
    queryInvestigationProtectionClass(1203).then((res) => res.data || []).catch(() => []),
    queryInvestigationProtectionRegion({ regionLevel: 1 }).then((res) => res.data || []).catch(() => []),
    queryInvestigationProtectionScoreTypeTree().then((res) => res.data || []).catch(() => []),
    queryUserAll({}).then((res) => res.data || []).catch(() => []),
    queryZZWorkGroupUrl({}).then((res) => res.data || []).catch(() => []),
  ])
    .then(([rightTypeList, sourceList, provinceRows, scoreTypeRows, investigatorRows, workGroupRows]) => {
      const provinceList = normalizeRegionRows(provinceRows);
      const scoreTypeTree = normalizeScoreTypeTree(scoreTypeRows);
      const investigatorOptions = normalizeInvestigatorRows(investigatorRows);
      const workGroupOptions = normalizeWorkGroupRows(workGroupRows);
      return {
        ...investigationProtectionOptions,
        rightTypeList: normalizeClassRows(rightTypeList, 1020),
        sourceList: normalizeClassRows(sourceList, 1203),
        scoreTypeTree,
        workCategoryList: flattenScoreTypeTree(scoreTypeTree),
        investigatorOptions,
        investigatorList: investigatorOptions.map((item) => item.userName).filter(Boolean),
        workGroupOptions,
        provinceList: provinceList.map((item) => item.name),
        provinceCodeMap: provinceList.reduce((map, item) => {
          map[item.name] = item.code;
          return map;
        }, {}),
        cityMap: {},
        cityCodeMap: {},
      };
    })
    .catch(() => {
      const scoreTypeTree = buildFallbackScoreTypeTree();
      const investigatorOptions = normalizeInvestigatorRows(investigationProtectionOptions.investigatorList || []);
      return wait({
        ...investigationProtectionOptions,
        scoreTypeTree,
        workCategoryList: flattenScoreTypeTree(scoreTypeTree),
        investigatorOptions,
        investigatorList: investigatorOptions.map((item) => item.userName).filter(Boolean),
        workGroupOptions: normalizeWorkGroupRows(investigationProtectionOptions.workGroupOptions || []),
        cityMap: {},
        cityCodeMap: {},
      });
    });
}

export function fetchInvestigationProtectionCities(parentCode, config = {}) {
  if (!parentCode) {
    return Promise.resolve([]);
  }
  return queryInvestigationProtectionRegion(
    {
      regionLevel: 2,
      parentCode,
    },
    config,
  ).then((res) => normalizeRegionRows(res.data || [], true));
}

export function fetchInvestigationProtectionList(params = {}) {
  const {
    keyword = "",
    taskStatus,
    satisfaction,
    province,
    city,
    investigator,
    workCategory,
    specialCase,
  } = params;

  let list = sortByAssignedDateDesc(taskStore).filter((item) => {
    const hitKeyword =
      !keyword ||
      [
        item.taskId,
        item.agentNum,
        item.caseName,
        item.customer,
        item.customerGroup,
        item.undertakingGroup,
      ].some((field) => includesText(field, keyword));

    const hitStatus = !taskStatus || item.taskStatus === taskStatus;
    const hitSatisfaction = !satisfaction || item.satisfaction === satisfaction;
    const hitProvince = !province || item.province === province;
    const hitCity = !city || item.city === city;
    const hitCategory = !workCategory || item.workCategory === workCategory;
    const hitInvestigator =
      !investigator || item.investigators.includes(investigator);
    const hitSpecial =
      specialCase === undefined || specialCase === "" || item.specialCase === specialCase;

    return (
      hitKeyword &&
      hitStatus &&
      hitSatisfaction &&
      hitProvince &&
      hitCity &&
      hitCategory &&
      hitInvestigator &&
      hitSpecial
    );
  });

  return wait({
    list,
    total: list.length,
    summary: buildSummary(list),
  });
}

export function fetchInvestigationProtectionDetail(invtId) {
  return queryInvestigationProtectionDetail(
    { invtId },
    { isLoading: true },
  ).then((res) => res.data);
}

export function submitInvestigationProtectionWorkflowAction(taskId, payload = {}) {
  const target = taskStore.find((item) => item.taskId === taskId);
  if (!target) {
    return wait({ success: false });
  }

  const nowDate = new Date().toISOString().slice(0, 10);
  const nowTime = `${nowDate} 10:00`;
  const actionType = payload.actionType;

  // 这里集中维护模拟流程流转，后续接入接口时可整体替换。
  if (actionType === "submit_instruction") {
    target.taskStatus = "待分配";
    target.processNode = "下达指令";
    pushTimeline(target, "下达指令", payload.operator || "下达人", nowTime, "success", "调查保护指令已提交，待管理小组分配。");
    pushLog(target, "提交指令", payload.operator || "下达人", nowTime, "提交调查保护任务");
  }

  if (actionType === "assign_task") {
    target.workCategory = payload.workCategory || target.workCategory;
    target.refinedRequirement = payload.refinedRequirement || target.refinedRequirement;
    target.investigators = payload.investigators?.length
      ? payload.investigators
      : target.investigators;
    target.taskStatus = "待接受";
    target.processNode = "分配任务";
    pushTimeline(target, "分配任务", payload.operator || "管理小组", nowTime, "success", "已完成任务分配并指定调查员。");
    pushLog(target, "分配任务", payload.operator || "管理小组", nowTime, `工作类别：${target.workCategory}`);
  }

  if (actionType === "copy_parallel_task") {
    pushTimeline(target, "复制并行任务", payload.operator || "管理小组", nowTime, "process", "已发起并行任务复制。");
    pushLog(target, "复制并行任务", payload.operator || "管理小组", nowTime, "复制并行任务");
  }

  if (actionType === "accept_task") {
    target.taskStatus = "执行中";
    target.processNode = "接受任务";
    pushTimeline(target, "接受任务", payload.operator || "调查员", nowTime, "success", "调查员已接受任务，进入执行中。");
    pushLog(target, "接受任务", payload.operator || "调查员", nowTime, "确认接受任务");
  }

  if (actionType === "pause_task") {
    target.taskStatus = "已搁置";
    target.pauseReason = payload.pauseReason || "";
    pushTimeline(target, "任务搁置", payload.operator || "承办组组长", nowTime, "warning", payload.pauseReason || "任务已搁置。");
    pushLog(target, "搁置任务", payload.operator || "承办组组长", nowTime, payload.pauseReason || "任务搁置");
  }

  if (actionType === "resume_task") {
    target.taskStatus = "执行中";
    pushTimeline(target, "恢复任务", payload.operator || "承办组组长", nowTime, "success", "任务已恢复执行。");
    pushLog(target, "恢复任务", payload.operator || "承办组组长", nowTime, "恢复办理");
  }

  if (actionType === "submit_brief") {
    target.reports.briefSubmitted = true;
    target.reports.brief = payload.brief || target.reports.brief;
    pushTimeline(target, "提交概要", payload.operator || "调查员", nowTime, "process", "已提交概要。");
    pushLog(target, "提交概要", payload.operator || "调查员", nowTime, "概要已更新");
  }

  if (actionType === "submit_formal_report") {
    target.reports.formalReport = payload.formalReport || target.reports.formalReport;
    if (payload.attachmentName) {
      target.reports.attachments.unshift({
        name: payload.attachmentName,
        type: "正式报告",
        uploadUser: payload.operator || "调查员",
        uploadTime: nowTime,
      });
    }
    pushTimeline(target, "提交正式报告", payload.operator || "调查员", nowTime, "process", "已提交正式报告。");
    pushLog(target, "提交正式报告", payload.operator || "调查员", nowTime, "正式报告已更新");
  }

  if (actionType === "save_execution") {
    target.reports.brief = payload.brief || target.reports.brief;
    target.reports.formalReport = payload.formalReport || target.reports.formalReport;
    pushLog(target, "保存执行信息", payload.operator || "调查员", nowTime, "执行信息已保存");
  }

  if (actionType === "complete_task") {
    target.taskStatus = "待评估";
    target.processNode = "生成报告";
    target.completedDate = nowDate;
    pushTimeline(target, "生成报告", payload.operator || "调查员", nowTime, "success", "调查员已生成报告，待客户组质量评估。");
    pushLog(target, "生成报告", payload.operator || "调查员", nowTime, "提交生成报告");
  }

  if (actionType === "quality_evaluate") {
    target.satisfaction = payload.satisfaction || target.satisfaction;
    target.qualityRemark = payload.qualityRemark || "";
    target.confirmFinished = Boolean(payload.confirmFinished);
    target.processNode = "质量评估";
    target.taskStatus = "绩效调整";
    pushTimeline(
      target,
      "质量评估",
      payload.operator || "客户组成员",
      nowTime,
      target.satisfaction === "不满意" ? "warning" : "success",
      `客户组已完成质量评估，满意度：${target.satisfaction || "-"}`,
    );
    pushLog(target, "质量评估", payload.operator || "客户组成员", nowTime, payload.qualityRemark || `满意度：${target.satisfaction || "-"}`);
  }

  if (actionType === "adjust_score") {
    const personScores = (payload.personScores || []).map((item) => ({
      name: item.name,
      autoScore: Number(item.autoScore || 0),
      adjustedScore: Number(item.adjustedScore || 0),
      addedDate: item.addedDate || nowDate,
    }));
    const adjustedAverage = personScores.length
      ? Number(
        (
          personScores.reduce((sum, item) => sum + Number(item.adjustedScore || 0), 0) /
          personScores.length
        ).toFixed(1),
      )
      : Number(target.scoring.adjustedScore || target.performanceScore || 0);
    const autoAverage = personScores.length
      ? Number(
        (
          personScores.reduce((sum, item) => sum + Number(item.autoScore || 0), 0) /
          personScores.length
        ).toFixed(1),
      )
      : Number(target.scoring.autoScore || target.baseScore || 0);
    target.scoring.personScores = personScores;
    target.scoring.autoScore = autoAverage;
    target.scoring.adjustedScore = adjustedAverage;
    target.performanceScore = adjustedAverage;
    target.scoring.adjustmentReason = payload.adjustmentReason || "";
    target.scoring.adjustmentDate = nowTime;
    target.scoring.extraHandlers = payload.extraHandlers || [];
    target.processNode = "绩效调整";
    target.taskStatus = "绩效审核";
    target.scoring.auditStatus = "待审核";
    pushTimeline(target, "绩效调整", payload.operator || "承办组组长", nowTime, "process", "承办组组长已提交绩效调整。");
    pushLog(target, "绩效调整", payload.operator || "承办组组长", nowTime, payload.adjustmentReason || "提交绩效调整");
  }

  if (actionType === "audit_score") {
    target.scoring.auditStatus = payload.auditResult === "reject" ? "退回调整" : "审核通过";
    target.scoring.auditUser = payload.operator || "管理小组组长";
    target.auditRemark = payload.auditRemark || "";
    if (payload.auditResult === "reject") {
      target.processNode = "绩效调整";
      target.taskStatus = "绩效调整";
      pushTimeline(target, "绩效审核", payload.operator || "管理小组组长", nowTime, "warning", "绩效审核未通过，退回调整。");
    } else {
      target.processNode = "已完成";
      target.taskStatus = "已结案";
      pushTimeline(target, "绩效审核", payload.operator || "管理小组组长", nowTime, "success", "绩效审核通过，流程结束。");
      pushTimeline(target, "已结案", payload.operator || "系统", nowTime, "success", "调查保护流程已结案。");
    }
    pushLog(target, "绩效审核", payload.operator || "管理小组组长", nowTime, payload.auditRemark || target.scoring.auditStatus);
  }

  return wait({ success: true });
}

export function saveInvestigationProtectionTask(payload) {
  const draft = clone(payload);
  const submitMode = draft.submitMode || "update";
  delete draft.submitMode;

  if (draft.invtId) {
    taskStore = taskStore.map((item) => {
      if (item.invtId === draft.invtId) {
        return {
          ...item,
          ...draft,
          processNode: draft.processNode || item.processNode,
        };
      }
      return item;
    });
    return wait({ success: true, invtId: draft.invtId });
  }

  const nextNumber = String(taskStore.length + 1).padStart(3, "0");
  const invtId = Math.max(0, ...taskStore.map((item) => Number(item.invtId) || 0)) + 1;
  const invtNo = `IPT-2026-${nextNumber}`;
  const taskId = Math.max(1000, ...taskStore.map((item) => Number(item.taskId) || 0)) + 1;
  taskStore.unshift({
    ...buildDefaultTask(),
    ...draft,
    invtId,
    invtNo,
    taskId,
    taskStatus: submitMode === "submit_instruction" ? "待分配" : draft.taskStatus || "待提交",
    processNode: submitMode === "submit_instruction" ? "下达指令" : draft.processNode || "待提交",
    assignedDate: draft.assignedDate || new Date().toISOString().slice(0, 10),
    timeline: [
      {
        title: "下达指令",
        user: draft.assignedBy || "当前用户",
        time: `${new Date().toISOString().slice(0, 10)} 09:00`,
        status: "success",
        desc: "客户组已提交调查保护指令，待管理小组分配。",
      },
      {
        title: "分配任务",
        user: "管理小组",
        time: "",
        status: "wait",
        desc: "待选择工作类别子类并指定调查员。",
      },
    ],
    operationLogs: [
      {
        id: Date.now(),
        action: "下达指令",
        operator: draft.assignedBy || "当前用户",
        time: `${new Date().toISOString().slice(0, 10)} 09:00`,
        remark: "新建调查保护任务并提交指令",
      },
    ],
  });
  return wait({ success: true, invtId, invtNo, taskId });
}

export function duplicateInvestigationProtectionTask(invtId) {
  const target = taskStore.find((item) => item.invtId === invtId);
  if (!target) {
    return wait({ success: false });
  }

  const nextNumber = String(taskStore.length + 1).padStart(3, "0");
  const newInvtId = Math.max(0, ...taskStore.map((item) => Number(item.invtId) || 0)) + 1;
  const newInvtNo = `IPT-2026-${nextNumber}`;
  const newTaskId = Math.max(1000, ...taskStore.map((item) => Number(item.taskId) || 0)) + 1;
  const duplicated = {
    ...clone(target),
    invtId: newInvtId,
    invtNo: newInvtNo,
    taskId: newTaskId,
    taskStatus: "待分配",
    processNode: "分配任务",
    investigators: [],
    completedDate: "",
    satisfaction: "待评价",
    scoring: {
      autoScore: target.baseScore,
      adjustedScore: target.baseScore,
      adjustmentReason: "",
      adjustmentDate: "",
      extraHandlers: [],
      personScores: [],
      auditStatus: "未开始",
      auditUser: "",
    },
    timeline: [
      {
        title: "分配任务",
        user: "管理小组",
        time: `${new Date().toISOString().slice(0, 10)} 10:00`,
        status: "process",
        desc: "由原任务复制出新的并行流程（模拟）。",
      },
    ],
    operationLogs: [
      {
        id: 1,
        action: "复制任务",
        operator: "管理小组",
        time: `${new Date().toISOString().slice(0, 10)} 10:00`,
        remark: `来源任务 ${invtId}`,
      },
    ],
  };
  taskStore.unshift(duplicated);
  return wait({ success: true, invtId: newInvtId, invtNo: newInvtNo, taskId: newTaskId });
}

function buildSummary(list) {
  const inProgressCount = list.filter((item) =>
    ["待分配", "待接受", "执行中", "待评估", "绩效调整", "绩效审核"].includes(item.taskStatus),
  ).length;
  const pausedCount = list.filter((item) => item.taskStatus === "已搁置").length;
  const finishedCount = list.filter((item) => item.taskStatus === "已结案").length;
  const averageScore = list.length
    ? (
        list.reduce(
          (total, item) => total + Number(item.scoring?.adjustedScore || item.performanceScore || 0),
          0,
        ) / list.length
      ).toFixed(1)
    : "0.0";

  return {
    totalCount: list.length,
    inProgressCount,
    pausedCount,
    finishedCount,
    averageScore,
  };
}

function buildDefaultTask() {
  return {
    agentNum: "",
    caseName: "",
    customer: "",
    customerGroup: "",
    undertakingGroup: "",
    groupLeader: "",
    province: "",
    city: "",
    rightType: "",
    workCategory: "",
    taskStatus: "待分配",
    processNode: "下达指令",
    investigators: [],
    specialCase: false,
    satisfaction: "待评价",
    performanceScore: 0,
    baseScore: 0,
    assignedBy: "",
    assignedDate: "",
    completedDate: "",
    deadline: "",
    source: "",
    instructionSummary: "",
    background: "",
    requirement: "",
    refinedRequirement: "",
    instructionAttachments: [],
    pauseReason: "",
    qualityRemark: "",
    confirmFinished: false,
    auditRemark: "",
    rightsInfo: [],
    infringers: [],
    limitFeedbacks: [],
    reports: {
      briefSubmitted: false,
      brief: "",
      formalReport: "",
      attachments: [],
    },
    scoring: {
      autoScore: 0,
      adjustedScore: 0,
      adjustmentReason: "",
      adjustmentDate: "",
      extraHandlers: [],
      personScores: [],
      auditStatus: "未开始",
      auditUser: "",
    },
    timeline: [],
    operationLogs: [],
    parallelTasks: [],
  };
}

function pushTimeline(target, title, user, time, status, desc) {
  target.timeline = target.timeline || [];
  target.timeline.push({
    title,
    user,
    time,
    status,
    desc,
  });
}

function pushLog(target, action, operator, time, remark) {
  target.operationLogs = target.operationLogs || [];
  target.operationLogs.unshift({
    id: Date.now(),
    action,
    operator,
    time,
    remark,
  });
}
