<script setup>
import Layout from "@/layouts/main";
import GridView from "@/components/common/grid-table/index.vue";
import TopListTool from "@/components/common/top-list-tool/index.vue";
import Pagination from "@/components/common/pagination/index.vue";
import ListSearch from "@/components/common/list-search/index.vue";
import SidebarDrag from "@/components/common/sidebar-drag/index.vue";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import { saveTableConfig } from "@/utils";
import {
  fetchInvestigationProtectionDetail,
  fetchInvestigationProtectionOptions,
  acceptInvestigationProtectionTaskApi,
  assignInvestigationProtectionTaskApi,
  completeInvestigationProtectionTaskApi,
  copyInvestigationProtectionByManagementApi,
  deleteInvestigationProtectionTaskApi,
  evaluateInvestigationProtectionTaskApi,
  getInvestigationProtectionCaseInfo,
  holdInvestigationProtectionTaskApi,
  queryInvestigationProtectionList,
  saveInvestigationProtectionTaskApi,
  scoreAuditInvestigationProtectionTaskApi,
  scoreInvestigationProtectionTaskApi,
  submitInvestigationProtectionTaskApi,
} from "@/api/investigationProtection";
import { getInfo } from "@/api/user";
import TaskFormPanel from "./components/task-form-panel.vue";
import TaskDetailSidebar from "./components/task-detail-sidebar.vue";
import {
  canDeleteInvestigationTask,
  canDoInvestigationTask,
  hasInvestigationPermission,
  normalizeInvestigationPermission,
} from "./utils/permission";
import { getDefaultTaskLimitDate } from "./utils/task-limit-date";
import { getToken } from "@/utils/auth";

const bussId = 64;
const gridName = "investigationProtectionGrid";
const store = useStore();
const route = useRoute();

const columnList = ref([]);
const activeClass = ref([]);
const rowHeight = ref(40);
const isFull = ref(false);
const total = ref(0);
const todoCount = ref(0);
const gridData = ref([]);
const formInline = ref({});
const keyword = ref("");
const loading = ref(false);
const pageReady = ref(false);
const formSidebarVisible = ref(false);
const detailSidebarVisible = ref(false);
const currentTask = ref({});
const parallelCopySourceTask = ref(null);
const currentUser = ref({});
const iframeCreateMode = ref(false);
const iframeCreateHandledKey = ref("");
const createOnlyMode = computed(() =>
  route.query.layout === "no" && route.query.action === "create",
);
const detailOnlyMode = computed(() =>
  route.query.layout === "no" && Boolean(route.query.invtId),
);
const queryDetailHandledKey = ref("");
const previewTab = ref("basic");
const previewDetail = ref(null);
const basicEditDraft = ref(null);
const boxRef = ref(null);
const tabList = ref([
  { label: "全部", value: 0 },
  { label: "待办", value: 1 },
]);
const selectedTab = ref(0);

const options = ref({
  statusList: [],
  satisfactionList: [],
  sourceList: [],
  rightTypeList: [],
  workCategoryList: [],
  scoreTypeTree: [],
  provinceList: [],
  cityMap: {},
  investigatorList: [],
  investigatorOptions: [],
  workGroupOptions: [],
});

const canShowDeleteMenu = computed(() => {
  const permissions = store.state.user.permissions || [];
  return permissions.some((item) => String(item) === "539");
});

const canDeleteTaskRow = (row = {}) =>
  canDeleteInvestigationTask(row, currentUser.value, canShowDeleteMenu.value);

const pageSizesList = ref([10, 50, 200, 500, 1000, 5000, 10000]);

const fetchLocalPageSize = () => {
  const pageSizeData = JSON.parse(localStorage.getItem("pageSize")) || [];
  const savedData = pageSizeData.find((item) => item.name === route.name);
  return savedData ? savedData.pageSize : 50;
};

const listQuery = ref({
  pageNo: 1,
  pageSize: fetchLocalPageSize(),
});

const calculateGridHeight = () => {
  const layout = store.state.layout.layoutType;
  const windowHeight = document.documentElement.clientHeight;
  if (layout === "vertical") {
    return windowHeight - 235;
  }
  if (layout === "no") {
    return windowHeight - 160;
  }
  return windowHeight - 290;
};

const gridHeight = ref(calculateGridHeight());

const layoutType = computed(() => store.state.layout.layoutType);
const previewPermission = computed(() =>
  normalizeInvestigationPermission(previewDetail.value?.permission),
);
const canOperatePreviewTask = computed(() =>
  canDoInvestigationTask(previewPermission.value),
);
const canSavePreviewBasic = computed(() =>
  ["canEditBasic", "canEditAssign", "canEditReport", "canEditSatisfaction", "canEditScore"].some((key) =>
    hasInvestigationPermission(previewPermission.value, key),
  ),
);
const canSavePreviewTaskInfo = computed(() =>
  ["canEditBasic", "canEditAssign", "canEditReport", "canEditScore"].some((key) =>
    hasInvestigationPermission(previewPermission.value, key),
  ),
);

watch(layoutType, () => {
  gridHeight.value = calculateGridHeight();
});

const setColumn = (list) => {
  columnList.value = list;
};

const changeBorder = (newVal) => {
  newVal
    ? activeClass.value.push("Borderline")
    : activeClass.value.splice(
        activeClass.value.findIndex((i) => i === "Borderline"),
        1,
      );
  saveTableConfig("isBorderline", gridName, newVal);
};

const changeRowStyle = (newVal) => {
  newVal
    ? activeClass.value.push("zebra")
    : activeClass.value.splice(
        activeClass.value.findIndex((i) => i === "zebra"),
        1,
      );
  saveTableConfig("iszebra", gridName, newVal);
};

const changeRowHeight = (height) => {
  rowHeight.value = height;
  saveTableConfig("rowHeight", gridName, height);
};

const changeScreenSize = () => {
  const element = document.querySelector(".box");
  if (!document.fullscreenElement) {
    element.requestFullscreen().then(() => {
      setTimeout(() => {
        gridHeight.value = document.documentElement.clientHeight - 155;
      }, 100);
    });
  } else {
    document.exitFullscreen().then(() => {
      gridHeight.value = calculateGridHeight();
    });
  }
};

const handleFullScreenChange = () => {
  isFull.value = !isFull.value;
  if (document.fullscreenElement !== boxRef.value) {
    gridHeight.value = calculateGridHeight();
  }
};

const normalizeList = (list = []) =>
  list.map((item, index) => {
    const assigneeNames = Array.isArray(item.assignees)
      ? item.assignees.map((assignee) => assignee.userName).filter(Boolean).join(";")
      : "";

    return {
      ...item,
      sid: index,
      assigneeNames,
      taskStatus: item.status,
      processNode: item.wfStatus,
      performanceScore: item.finalScore,
      assignedBy: item.createUserIdStr,
      assignedDate: item.submitDate,
      completedDate: item.finishTime,
      customer: item.custName,
      customerGroup: item.custGroupName,
      undertakingGroup: item.workGroupNames,
      workCategory: item.categoryName,
      specialCaseText: Number(item.isSpecial) === 1 ? "是" : "否",
    };
  });

const fetchDataFunc = () => {
  loading.value = true;
  queryInvestigationProtectionList(
    {
      keyword: keyword.value,
      ...(selectedTab.value === 1 ? { todoList: 1 } : {}),
      ...listQuery.value,
      ...formInline.value,
    },
    {
      isLoading: false,
    },
  )
    .then((res) => {
      gridData.value = normalizeList(res.data || []);
      total.value = res.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
};

const fetchTodoCount = () => {
  return queryInvestigationProtectionList(
    {
      todoList: 1,
      pageNo: 1,
      rows: 1,
      tokenID: getToken(),
    },
    {
      isLoading: false,
      showErrorMessage: false,
    },
  )
    .then((res) => {
      todoCount.value = Number(res.total || 0);
    })
    .catch(() => {
      todoCount.value = 0;
    });
};

const refreshListState = () => {
  if (createOnlyMode.value || detailOnlyMode.value) {
    return;
  }
  fetchDataFunc();
  fetchTodoCount();
};

const normalizeQueryKeyword = (value) => {
  if (Array.isArray(value)) {
    return String(value[0] || "").trim();
  }
  return String(value || "").trim();
};

const syncKeywordFromQuery = (query = {}) => {
  const nextKeyword = normalizeQueryKeyword(query.keyword);
  if (keyword.value === nextKeyword) {
    return false;
  }
  keyword.value = nextKeyword;
  return true;
};

const hasRouteKeyword = () => Boolean(normalizeQueryKeyword(route.query.keyword));

const triggerSearch = () => {
  if (detailOnlyMode.value) {
    return;
  }
  listQuery.value.pageNo = 1;
  fetchDataFunc();
};

const buildIframeCreateKey = (query = {}) =>
  [
    query.action || "",
    query.caseId || "",
    query.agentNum || "",
    query.t || "",
  ].join("|");

const openCreateByQuery = async (query = {}) => {
  if (query.action !== "create") {
    return;
  }
  const createKey = buildIframeCreateKey(query);
  if (iframeCreateHandledKey.value === createKey) {
    return;
  }
  iframeCreateHandledKey.value = createKey;
  iframeCreateMode.value = Boolean(query.caseId || query.agentNum);

  if (!iframeCreateMode.value) {
    openCreateDialog();
    return;
  }

  try {
    const res = await getInvestigationProtectionCaseInfo(
      {
        caseId: query.caseId,
        agentNum: query.agentNum,
      },
      { isLoading: true },
    );
    openCreateDialog(normalizeCaseInfoToTask(res.data || {}, query));
  } catch (error) {
    iframeCreateHandledKey.value = "";
    ElMessage.error("案件信息查询失败，请手动补充后再保存");
    openCreateDialog(normalizeCaseInfoToTask({}, query));
  }
};

const buildQueryDetailKey = (query = {}) =>
  [
    query.invtId || "",
    query.layout || "",
    query.todoList || "",
    query.t || "",
  ].join("|");

const openDetailByQuery = async (query = {}) => {
  if (!pageReady.value || createOnlyMode.value || !detailOnlyMode.value) {
    return;
  }
  const invtId = query.invtId;
  if (!invtId) {
    ElMessage.warning("缺少任务ID，无法打开调查保护详情");
    return;
  }
  const detailKey = buildQueryDetailKey(query);
  if (queryDetailHandledKey.value === detailKey) {
    return;
  }
  queryDetailHandledKey.value = detailKey;
  try {
    previewTab.value = "basic";
    previewDetail.value = await fetchInvestigationProtectionDetail(invtId);
    if (!previewDetail.value) {
      ElMessage.warning("未查询到任务详情");
      queryDetailHandledKey.value = "";
      return;
    }
    basicEditDraft.value = null;
    formSidebarVisible.value = false;
    detailSidebarVisible.value = true;
  } catch (error) {
    queryDetailHandledKey.value = "";
    const message = getBackendMessage(error);
    ElMessage.error(message || "调查保护详情查询失败");
  }
};

watch(selectedTab, () => {
  if (!pageReady.value || createOnlyMode.value || detailOnlyMode.value) {
    return;
  }
  listQuery.value.pageNo = 1;
  fetchDataFunc();
});

watch(
  () => route.query,
  (query) => {
    const keywordChanged = syncKeywordFromQuery(query);
    if (query.type === "todo" || String(query.todoList || "") === "1") {
      selectedTab.value = 1;
    }
    openCreateByQuery(query);
    openDetailByQuery(query);
    if (
      pageReady.value &&
      keywordChanged &&
      !createOnlyMode.value &&
      !detailOnlyMode.value
    ) {
      listQuery.value.pageNo = 1;
      fetchDataFunc();
    }
  },
  { immediate: true },
);

const handleSearch = (typeStr) => {
  if (detailOnlyMode.value) {
    return;
  }
  if (hasRouteKeyword() && typeStr?.searchType !== 0) {
    return;
  }
  keyword.value = "";
  formInline.value = { ...typeStr.data };
  listQuery.value.pageNo = 1;
  fetchDataFunc();
};

const contextmenuList = computed(() => {
  const menus = [
    {
      name: "复制任务",
      action: (row) => handleCopyTask(row),
    },
  ];
  menus.push({
    name: "删除",
    hidden: (row) => !canDeleteTaskRow(row),
    action: (row) => handleDeleteTask(row),
  });
  return menus;
});

const handleDeleteTask = async (row = {}) => {
  const invtId = row.invtId;
  if (!invtId) {
    ElMessage.warning("缺少任务ID，无法删除");
    return;
  }
  if (!canDeleteTaskRow(row)) {
    ElMessage.warning("当前任务不允许删除");
    return;
  }
  try {
    await ElMessageBox.confirm("确定删除该调查保护任务吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }
  await deleteInvestigationProtectionTaskApi(
    { invtId, taskId: row.taskId },
    { isLoading: true },
  );
  ElMessage.success("删除成功");
  if (detailSidebarVisible.value && previewDetail.value?.invtId === invtId) {
    detailSidebarVisible.value = false;
  }
  refreshListState();
};

const handleCopyTask = async (row = {}) => {
  const invtId = row.invtId;
  if (!invtId) {
    ElMessage.warning("缺少任务ID，无法复制");
    return;
  }
  detailSidebarVisible.value = false;
  formSidebarVisible.value = false;
  previewDetail.value = null;
  basicEditDraft.value = null;
  const detail = await fetchInvestigationProtectionDetail(invtId);
  if (!detail) {
    ElMessage.warning("未查询到任务详情，无法复制");
    return;
  }
  openCreateDialog(buildCopiedTask(detail));
};

const closeTaskPanels = () => {
  detailSidebarVisible.value = false;
  formSidebarVisible.value = false;
  previewDetail.value = null;
  basicEditDraft.value = null;
};

function openCreateDialog(task = null) {
  if (!task) {
    iframeCreateMode.value = false;
    parallelCopySourceTask.value = null;
  }
  currentTask.value = task ? JSON.parse(JSON.stringify(task)) : {};
  formSidebarVisible.value = true;
}

const postIframeMessage = (code) => {
  if (!iframeCreateMode.value || !window.parent || window.parent === window) {
    return;
  }
  window.parent.postMessage({ code }, "*");
};

const handleCreateCancel = () => {
  formSidebarVisible.value = false;
  parallelCopySourceTask.value = null;
  postIframeMessage("investigation-protection-close");
};

const normalizeCaseInfoToTask = (data = {}, query = {}) => {
  const caseName = data.caseName || "";
  const rightsSource = Array.isArray(data.rights)
    ? data.rights
    : Array.isArray(data.rightsInfo)
      ? data.rightsInfo
      : [];
  const rightsInfo = rightsSource.length
    ? rightsSource.map((item) => ({
      ...item,
      name: item.name || item.rightName || caseName,
      number: item.number || item.rightNo || "",
      className: item.className || item.tmCategory || "",
    }))
    : [
      {
        name: data.rightName || caseName,
        number: data.rightNo || "",
        className: data.tmCategory || "",
      },
    ];

  return {
    ...data,
    caseId: data.caseId || query.caseId || "",
    agentNum: data.agentNum || query.agentNum || "",
    caseName,
    custId: data.custId || "",
    customer: data.custName || data.customer || "",
    custGroupId: data.custGroupId || "",
    customerGroup: data.custGroupName || data.custGroup || data.customerGroup || "",
    rightType: data.rightType || "",
    rightsInfo,
    infringers: Array.isArray(data.infringers) ? data.infringers : [],
  };
};

const sanitizeCopiedRights = (list = []) =>
  (Array.isArray(list) ? list : []).map((item) => ({
    name: item.name || item.rightName || "",
    number: item.number || item.rightNo || "",
    className: item.className || item.tmCategory || "",
  }));

const sanitizeCopiedInfringers = (list = []) =>
  (Array.isArray(list) ? list : []).map((item) => ({
    name: item.name || item.infringerName || "",
    address: item.address || item.infringerAddress || "",
  }));

const sanitizeCopiedAttachments = (list = []) =>
  Array.from(
    (Array.isArray(list) ? list : [])
    .filter((item) => Number(item.bizFileType || 1) !== 2)
      .reduce((map, item) => {
        const key = item.address || item.fileName || item.name
          ? `${item.address || ""}|${item.fileName || item.name || ""}|1`
          : `${item.attachmentId || ""}|${item.materialId || ""}`;
        if (key && !map.has(key)) {
          map.set(key, item);
        }
        return map;
      }, new Map())
      .values(),
  )
    .map((item) => ({
      uid: `${Date.now()}-${Math.random()}`,
      name: item.name || item.fileName || item.materialName || item.address || "附件",
      type: item.type || item.fileType,
      fileName: item.fileName || item.name || item.materialName || "",
      fileSize: item.fileSize || item.size || "",
      fileType: item.fileType || item.type,
      uploadTime: item.uploadTime || item.createDate || item.modifyDate || "",
      uploadUser: item.uploadUser || item.createUserName || item.creater || "",
      bizFileType: 1,
      address: item.address,
      url: item.url,
    }));

const buildCopiedTask = (detail = {}) => ({
  caseId: detail.caseId || "",
  agentNum: detail.agentNum || "",
  caseName: detail.caseName || "",
  custId: detail.custId || "",
  customer: detail.customer || detail.custName || "",
  custGroupId: detail.custGroupId || "",
  customerGroup: detail.customerGroup || detail.custGroupName || detail.custGroup || "",
  undertakingGroup: detail.undertakingGroup || detail.workGroupNames || "",
  groupLeader: detail.groupLeader || "",
  rightType: detail.rightType || "",
  source: detail.source || detail.caseSource || "",
  province: detail.province || detail.provinceName || "",
  city: detail.city || detail.cityName || "",
  provinceCode: detail.provinceCode || "",
  cityCode: detail.cityCode || "",
  taskLimitDate: detail.taskLimitDate || detail.deadline || "",
  specialCase: Boolean(detail.specialCase) || Number(detail.isSpecial) === 1,
  background: detail.background || detail.backgroundInfo || "",
  requirement: detail.requirement || detail.taskRequire || "",
  refinedRequirement: "",
  rightsInfo: sanitizeCopiedRights(detail.rightsInfo || detail.rights),
  infringers: sanitizeCopiedInfringers(detail.infringers),
  instructionAttachments: sanitizeCopiedAttachments(
    detail.instructionAttachments || detail.attachments,
  ),
});

const buildParallelCopyTask = (detail = {}) => ({
  ...buildCopiedTask(detail),
  copyMode: "parallel",
  assignedBy: detail.assignedBy || detail.createUserIdStr || "",
  assignedUserId: detail.assignedUserId || detail.createUserId || "",
  createUserIdStr: detail.createUserIdStr || detail.assignedBy || "",
  createUserId: detail.createUserId || detail.assignedUserId || "",
  scoreTypeId: "",
  workCategory: "",
  refinedRequirement: "",
  assigneeList: [],
  assignees: [],
});

const openParallelCopyDialog = (detail = {}) => {
  if (!detail?.invtId) {
    ElMessage.warning("缺少任务ID，无法复制并行任务");
    return;
  }
  parallelCopySourceTask.value = {
    invtId: detail.invtId,
    taskId: detail.taskId,
  };
  closeTaskPanels();
  openCreateDialog(buildParallelCopyTask(detail));
};

const handleSaveTask = async (payload) => {
  const { submitMode, ...requestData } = payload;
  void submitMode;
  if (currentTask.value?.copyMode === "parallel") {
    return;
  }
  if (
    requestData.invtId &&
    !hasInvestigationPermission(requestData.permission || currentTask.value?.permission, "canEditBasic")
  ) {
    return;
  }
  await saveInvestigationProtectionTaskApi(requestData, { isLoading: true });
  formSidebarVisible.value = false;
  ElMessage.success("保存成功");
  postIframeMessage("investigation-protection-created");
  refreshListState();
};

const handleSubmitTask = async (payload) => {
  const { submitMode, ...requestData } = payload;
  void submitMode;
  if (currentTask.value?.copyMode === "parallel") {
    await copyInvestigationProtectionByManagementApi(
      {
        ...requestData,
        invtId: undefined,
        taskId: undefined,
        invtNo: undefined,
        parentId: parallelCopySourceTask.value?.invtId,
      },
      { isLoading: true },
    );
    formSidebarVisible.value = false;
    parallelCopySourceTask.value = null;
    ElMessage.success("复制并行任务成功");
    refreshListState();
    return;
  }
  if (
    requestData.invtId &&
    !hasInvestigationPermission(requestData.permission || currentTask.value?.permission, "canEditBasic")
  ) {
    return;
  }
  await submitInvestigationProtectionTaskApi(requestData, { isLoading: true });
  formSidebarVisible.value = false;
  ElMessage.success("提交指令成功");
  postIframeMessage("investigation-protection-created");
  refreshListState();
};

const openDetailSidebar = async (row, tab = "basic") => {
  const detailId = row.invtId;
  if (!detailId) {
    return;
  }
  previewTab.value = tab;
  previewDetail.value = await fetchInvestigationProtectionDetail(detailId);
  basicEditDraft.value = null;
  detailSidebarVisible.value = true;
};

const handleMockExport = () => {
  ElMessage.success("导出能力已预留，接入真实接口后可直接替换。");
};

const handleFormSidebarClose = () => {
  currentTask.value = {};
  parallelCopySourceTask.value = null;
};

const handleRowClick = (params) => {
  openDetailSidebar(params.data, "basic");
};

const mapRights = (detail = {}) =>
  (detail.rightsInfo || []).map((item, index) => ({
    taskRightId: item.taskRightId,
    rightName: item.name || item.rightName,
    rightNo: item.number || item.rightNo,
    tmCategory: item.className || item.tmCategory,
    sortNo: index + 1,
  }));

const mapInfringers = (detail = {}) =>
  (detail.infringers || []).map((item, index) => ({
    infringerId: item.infringerId,
    infringerName: item.name || item.infringerName,
    infringerAddress: item.address || item.infringerAddress,
    sortNo: index + 1,
  }));

const mapAttachments = (detail = {}) => {
  const source = [
    ...(Array.isArray(detail.attachments) ? detail.attachments : []),
    ...(Array.isArray(detail.instructionAttachments) ? detail.instructionAttachments : []),
    ...(Array.isArray(detail.reportAttachments) ? detail.reportAttachments : []),
  ];
  const normalized = source.map((item, index) => ({
    attachmentId: item.attachmentId,
    materialId: item.materialId,
    address: item.address || item.filePath || item.url || "",
    fileName: item.name || item.fileName,
    fileSize: item.fileSize || item.size,
    fileType: item.type || item.fileType,
    bizFileType: Number(item.bizFileType || 1) === 2 ? 2 : 1,
    creater: item.creater || item.createUserName || item.uploadUser || "",
    sortNo: index + 1,
  }));
  const seen = new Set();
  return normalized.filter((item) => {
    const fileKey = item.address || item.fileName
      ? `${item.address || ""}|${item.fileName || ""}|${item.bizFileType || ""}`
      : "";
    const key = fileKey || item.materialId || item.attachmentId;
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const mapAssignees = (detail = {}) => {
  const source = Array.isArray(detail.assigneeList) && detail.assigneeList.length
    ? detail.assigneeList
    : detail.assignees;
  return (Array.isArray(source) ? source : []).map((item) => ({
    assigneeId: item.assigneeId,
    userId: item.userId,
    userName: item.userName || item.name,
    workGroupId: item.workGroupId,
    workGroupName: item.workGroupName,
    assigneeScore: item.assigneeScore ?? item.score,
    addDate: item.addDate,
  }));
};

const normalizeSpecialCaseToNumber = (detail = {}) => (
  detail.specialCase === true || detail.specialCase === "true" || Number(detail.isSpecial) === 1 || Number(detail.specialCase) === 1
    ? 1
    : 0
);

const buildTaskPayload = (extra = {}) => {
  const detail = {
    ...(previewDetail.value || {}),
    ...extra,
  };
  const payload = {
    invtId: detail.invtId,
    taskId: detail.taskId,
    createUserId: detail.createUserId || detail.assignedUserId,
    createUserIdStr: detail.createUserIdStr || detail.assignedBy,
    agentNum: detail.agentNum,
    caseId: detail.caseId,
    caseName: detail.caseName,
    custId: detail.custId,
    custName: detail.customer || detail.custName,
    custGroupId: detail.custGroupId,
    custGroupName: detail.customerGroup || detail.custGroupName,
    rightType: detail.rightType,
    provinceCode: detail.provinceCode,
    provinceName: detail.province || detail.provinceName,
    cityCode: detail.cityCode,
    cityName: detail.city || detail.cityName,
    taskLimitDate: detail._taskLimitDateCleared ? undefined : detail.deadline || detail.taskLimitDate,
    isSpecial: normalizeSpecialCaseToNumber(detail),
    backgroundInfo: detail.background || detail.backgroundInfo,
    taskRequire: detail.requirement || detail.taskRequire,
    taskRequireDetail: detail.refinedRequirement || detail.taskRequireDetail,
    caseSource: detail.source || detail.caseSource,
    scoreTypeId: detail.scoreTypeId,
    summary: detail.summary || "",
    satisfaction: detail.satisfaction,
    qualityRemark: detail.qualityRemark,
    baseScore: detail.baseScore,
    performanceScore: detail.performanceScore,
    score: detail.score,
    rights: mapRights(detail),
    infringers: mapInfringers(detail),
    assignees: mapAssignees(detail),
    attachments: mapAttachments(detail),
  };
  if (detail._taskLimitDateCleared) {
    delete payload.taskLimitDate;
  }
  return payload;
};

const requireField = (value, message) => {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) {
    ElMessage.warning(message);
    return false;
  }
  return true;
};

const getBackendMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.msg ||
  error?.data?.message ||
  error?.data?.msg ||
  error?.message;

const refreshPreviewDetail = async () => {
  if (!previewDetail.value?.invtId) {
    return;
  }
  previewDetail.value = await fetchInvestigationProtectionDetail(
    previewDetail.value.invtId,
  );
};

const handleWorkflowAction = async (payload) => {
  if (!previewDetail.value?.invtId) {
    return;
  }
  const actionType = payload?.actionType;
  if (payload?.actionType === "delete_task") {
    await handleDeleteTask(previewDetail.value);
    return true;
  }
  if (
    !canOperatePreviewTask.value &&
    !["pause_task", "resume_task"].includes(actionType)
  ) {
    return;
  }

  const payloadWithDraft = ["submit_instruction", "complete_task", "assign_task"].includes(actionType)
    ? {
      ...(basicEditDraft.value || {}),
      ...(payload || {}),
    }
    : payload;
  const taskLimitDateCleared = Boolean(payloadWithDraft?._taskLimitDateCleared);
  const requestData = buildTaskPayload(payloadWithDraft);
  const commonData = {
    invtId: requestData.invtId,
    taskId: requestData.taskId,
  };
  const silentErrorRequestConfig = {
    isLoading: true,
    showErrorMessage: false,
  };

  try {
    if (actionType === "submit_instruction") {
      await submitInvestigationProtectionTaskApi(requestData, silentErrorRequestConfig);
    }
    if (actionType === "assign_task") {
      if (!requireField(requestData.scoreTypeId, "请选择工作类别")) {
        return false;
      }
      if (!requireField(String(requestData.taskRequireDetail || "").trim(), "请输入任务要求细化")) {
        return false;
      }
      if (!requireField(requestData.assignees, "请添加调查员")) {
        return false;
      }
      const assignPayload = {
        ...commonData,
        scoreTypeId: requestData.scoreTypeId,
        taskRequireDetail: String(requestData.taskRequireDetail || "").trim(),
        assignees: requestData.assignees,
      };
      if (!taskLimitDateCleared) {
        assignPayload.taskLimitDate = requestData.taskLimitDate || getDefaultTaskLimitDate();
      }
      await assignInvestigationProtectionTaskApi(assignPayload, silentErrorRequestConfig);
    }
    if (actionType === "copy_parallel_task") {
      openParallelCopyDialog(previewDetail.value || requestData);
      return false;
    }
    if (actionType === "accept_task") {
      await acceptInvestigationProtectionTaskApi(commonData, silentErrorRequestConfig);
    }
    if (actionType === "pause_task") {
      let value = "";
      try {
        const result = await ElMessageBox.prompt("请输入搁置原因", "搁置任务", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputType: "textarea",
          inputValidator: (inputValue) => Boolean(inputValue && inputValue.trim()),
          inputErrorMessage: "请输入搁置原因",
        });
        value = result.value;
      } catch {
        return;
      }
      await holdInvestigationProtectionTaskApi(
        {
          invtId: requestData.invtId,
          holdReason: value,
          holdStatus: "搁置",
        },
        silentErrorRequestConfig,
      );
    }
    if (actionType === "resume_task") {
      await holdInvestigationProtectionTaskApi(
        {
          invtId: requestData.invtId,
          holdReason: "",
          holdStatus: "已恢复",
        },
        silentErrorRequestConfig,
      );
    }
    if (actionType === "complete_task") {
      if (!requireField(String(requestData.summary || "").trim(), "请先填写概要")) {
        return false;
      }
      const completePayload = {
        ...commonData,
        summary: String(requestData.summary || "").trim(),
        attachments: requestData.attachments,
      };
      await completeInvestigationProtectionTaskApi(
        completePayload,
        silentErrorRequestConfig,
      );
    }
    if (actionType === "quality_evaluate") {
      const satisfaction = requestData.satisfaction === "待评价"
        ? ""
        : requestData.satisfaction;
      if (!requireField(satisfaction, "请选择满意度")) {
        return false;
      }
      if (!requireField(String(requestData.qualityRemark || "").trim(), "请先填写评价备注后再提交评估")) {
        return false;
      }
      await evaluateInvestigationProtectionTaskApi(
        {
          ...commonData,
          satisfaction,
          evaluateComment: requestData.qualityRemark,
          scoreTypeId: requestData.scoreTypeId,
          baseScore: requestData.score?.baseScore ?? requestData.baseScore,
          extraScore: requestData.score?.extraScore,
          autoScore: requestData.score?.autoScore,
          finalScore: requestData.score?.finalScore ?? requestData.performanceScore,
        },
        silentErrorRequestConfig,
      );
    }
    if (actionType === "adjust_score") {
      const assignees = requestData.assignees.map((item) => ({
        ...item,
        assigneeScore: Number(item.assigneeScore ?? item.score ?? 0),
      }));
      const finalScore = assignees.reduce(
        (total, item) => total + Number(item.assigneeScore || 0),
        0,
      );
      if (!requireField(finalScore, "请填写最终绩效分")) {
        return false;
      }
      await scoreInvestigationProtectionTaskApi(
        {
          ...commonData,
          scoreTypeId: requestData.scoreTypeId,
          baseScore: requestData.score?.baseScore ?? requestData.baseScore,
          extraScore: requestData.score?.extraScore,
          autoScore: requestData.score?.autoScore,
          finalScore,
          satisfaction: requestData.satisfaction,
          adjustReason: requestData.score?.adjustReason || payload?.adjustReason || payload?.adjustmentReason,
          assignees,
          score: {
            ...(requestData.score || {}),
            finalScore,
            adjustReason: requestData.score?.adjustReason || payload?.adjustReason || payload?.adjustmentReason || "",
          },
        },
        silentErrorRequestConfig,
      );
    }
    if (actionType === "audit_score") {
      await scoreAuditInvestigationProtectionTaskApi(
        {
          ...commonData,
          scoreTypeId: requestData.scoreTypeId,
          baseScore: requestData.score?.baseScore ?? requestData.baseScore,
          extraScore: requestData.score?.extraScore,
          autoScore: requestData.score?.autoScore,
          finalScore: requestData.score?.finalScore ?? requestData.performanceScore,
          satisfaction: requestData.satisfaction,
          evaluateComment: requestData.qualityRemark,
          adjustReason: requestData.score?.adjustReason,
          auditResult: payload?.auditResult,
          score: requestData.score,
        },
        silentErrorRequestConfig,
      );
    }
  } catch (error) {
    const message = getBackendMessage(error);
    if (message) {
      ElMessage.error(message);
    }
    await refreshPreviewDetail();
    refreshListState();
    return false;
  }

  ElMessage.success("流程办理已提交");
  await refreshPreviewDetail();
  refreshListState();
  return true;
};

const handleBasicDraftChange = (payload) => {
  basicEditDraft.value = payload ? JSON.parse(JSON.stringify(payload)) : null;
};

const handleSaveBasicInfo = async () => {
  if (!previewDetail.value?.invtId || !basicEditDraft.value) {
    return false;
  }
  if (!canSavePreviewBasic.value) {
    return false;
  }
  const requestData = buildTaskPayload(basicEditDraft.value);
  const silentErrorRequestConfig = {
    isLoading: true,
    showErrorMessage: false,
  };

  try {
    if (canSavePreviewTaskInfo.value) {
      await saveInvestigationProtectionTaskApi(
        requestData,
        silentErrorRequestConfig,
      );
    }
  } catch (error) {
    const message = getBackendMessage(error);
    if (message) {
      ElMessage.error(message);
    }
    await refreshPreviewDetail();
    refreshListState();
    return false;
  }
  ElMessage.success("基础信息已保存");
  await refreshPreviewDetail();
  basicEditDraft.value = null;
  refreshListState();
  return true;
};

const handleDetailAction = async (payload) => {
  if (payload?.actionType === "save_basic") {
    return await handleSaveBasicInfo();
  }
  return await handleWorkflowAction(payload);
};

onMounted(async () => {
  let layoutParam = "";
  if (route && route.query && route.query.layout) {
    layoutParam = route.query.layout;
  }
  if (layoutParam === "no") {
    store.dispatch("layout/changeLayoutType", {
      layoutType: "no",
    });
  }
  const [optionsData, userRes] = await Promise.all([
    fetchInvestigationProtectionOptions(),
    getInfo(),
  ]);
  options.value = optionsData;
  currentUser.value = userRes?.data || userRes || {};
  pageReady.value = true;
  if (detailOnlyMode.value) {
    await openDetailByQuery(route.query);
  } else {
    refreshListState();
  }
  document.addEventListener("fullscreenchange", handleFullScreenChange);
});

onUnmounted(() => {
  document.removeEventListener("fullscreenchange", handleFullScreenChange);
});
</script>

<template>
  <Layout>
    <div
      v-if="createOnlyMode"
      class="create-only-page"
    >
      <div class="create-only-panel">
        <TaskFormPanel
          v-if="formSidebarVisible"
          :task-data="currentTask"
          :options="options"
          :current-user="currentUser"
          @save="handleSaveTask"
          @submit="handleSubmitTask"
          @cancel="handleCreateCancel"
        />
      </div>
    </div>

    <div
      v-else-if="!detailOnlyMode"
      class="row"
      :class="{ 'layout-no-list-page': layoutType === 'no' }"
    >
      <div class="col-lg-12">
        <div
          ref="boxRef"
          class="card box mb-0"
        >
          <div class="card-body" style="padding-bottom: 10px">
            <div class="d-flex align-items-center">
              <div class="mb-0 d-flex flex-grow-1 toolbar-left">
                <el-button type="primary" @click="openCreateDialog()">
                  <i class="bx bx-edit-alt font-size-16 align-middle me-2"></i>
                  新建任务
                </el-button>
                <div>
                  <b-tabs
                    pills
                    v-model="selectedTab"
                    nav-class="bg-light rounded custom-tabs"
                  >
                    <b-tab
                      v-for="item of tabList"
                      :key="item.value"
                    >
                      <template #title>
                        {{ item.label }}
                        <span
                          v-if="item.value === 1"
                          class="matter-number"
                        >{{ todoCount }}</span>
                      </template>
                    </b-tab>
                  </b-tabs>
                </div>
                <el-input
                  v-model="keyword"
                  style="width: 280px"
                  placeholder="搜索任务编号/案件文号/案件名称/客户"
                  clearable
                  @clear="triggerSearch"
                  @keyup.enter="triggerSearch"
                >
                  <template #prepend>
                    <el-button @click="triggerSearch">
                      <i class="bx bx-search-alt"></i>
                    </el-button>
                  </template>
                </el-input>
                <ListSearch
                  name="investigationProtectionList"
                  :buss-id="bussId"
                  :is-show="true"
                  @search="handleSearch"
                />
                <el-button @click="handleMockExport">
                  <i class="bx bx-export align-middle me-2"></i>
                  导出
                </el-button>
              </div>
              <div class="flex-shrink-0">
                <TopListTool
                  :gridName="gridName"
                  :buss-id="bussId"
                  :queryList="{
                    ...listQuery,
                    ...formInline,
                    keyword,
                    ...(selectedTab === 1 ? { todoList: 1 } : {}),
                  }"
                  :isFull="isFull"
                  @changeBorder="changeBorder"
                  @changeRowStyle="changeRowStyle"
                  @changeRowHeight="changeRowHeight"
                  @changeScreenSize="changeScreenSize"
                  @setColumn="setColumn"
                />
              </div>
            </div>
          </div>

          <div style="padding: 0 10px">
            <GridView
              v-loading="loading"
              :gridName="gridName"
              :bussId="bussId"
              :height="gridHeight"
              :rowHeight="rowHeight"
              :activeClass="activeClass"
              :columnDefs="columnList"
              :grid-data="gridData"
              :contextmenuList="contextmenuList"
              :rowClick="handleRowClick"
            />
          </div>

          <div
            v-if="total > 0"
            class="card-body border-bottom pagination-card-body"
            style="padding-top: 10px"
          >
            <Pagination
              :total="total"
              v-model:page="listQuery.pageNo"
              v-model:limit="listQuery.pageSize"
              :pageSizes="pageSizesList"
              @pagination="fetchDataFunc"
            />
          </div>
        </div>
      </div>
    </div>

    <SidebarDrag
      v-if="!createOnlyMode"
      v-model="formSidebarVisible"
      sidebar-name="investigation-protection-form-sidebar"
      :width="1000"
      :backdrop="false"
      :responsive="'md'"
      @close="handleFormSidebarClose"
    >
      <TaskFormPanel
        :task-data="currentTask"
        :options="options"
        :current-user="currentUser"
        @save="handleSaveTask"
        @submit="handleSubmitTask"
        @cancel="handleCreateCancel"
      />
    </SidebarDrag>

    <TaskDetailSidebar
      v-if="!createOnlyMode"
      v-model="detailSidebarVisible"
      :detail="previewDetail"
      :default-tab="previewTab"
      :options="options"
      :current-user="currentUser"
      :can-delete-task="canDeleteTaskRow(previewDetail)"
      :submit-action-handler="handleDetailAction"
      :sidebar-name="detailOnlyMode ? 'investigation-protection-detail-page' : 'investigation-protection-detail-sidebar'"
      :sidebar-width="detailOnlyMode ? '100vw' : 1020"
      :resizable="!detailOnlyMode"
      :embedded="detailOnlyMode"
      :notify-parent-on-close="detailOnlyMode"
      @submit-action="handleDetailAction"
      @update-basic="handleBasicDraftChange"
      @save-basic="handleSaveBasicInfo"
    />
  </Layout>
</template>

<style scoped lang="scss">
.card-body {
  flex: none;
}

.toolbar-left {
  gap: 10px;
  flex-wrap: wrap;
}

.card.box {
  border: 1px solid #ebeef5;
  border-radius: 10px;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
}

.create-only-page {
  min-height: 100vh;
  padding: 24px;
  background: #eef2f7;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
}

.create-only-panel {
  width: min(1080px, 100%);
}

.layout-no-list-page {
  height: 100vh;
  overflow: hidden;
  padding-bottom: 0;

  .card.box {
    margin-bottom: 0;
  }

  .pagination-card-body {
    padding-bottom: 6px;
  }
}
</style>

