<template>
  <component
    :is="embedded ? 'div' : SidebarDrag"
    v-if="!embedded || visible"
    :model-value="visible"
    :sidebar-name="sidebarName"
    :width="sidebarWidth"
    :backdrop="false"
    :responsive="'md'"
    :resizable="resizable"
    :class="{ 'detail-sidebar-page': embedded }"
    @update:modelValue="visible = $event"
    @close="handleClose"
  >
    <div class="detail-sidebar">
      <div class="sidebar-header">
        <div class="sidebar-title-wrap">
          <h5 class="sidebar-title">
            <span>{{ detail?.caseName || "调查保护详情" }}</span>
            <span v-if="detail?.agentNum"> - {{ detail.agentNum }}</span>
          </h5>
          <div class="sidebar-subtitle">
            {{ detail?.invtNo || "-" }} / {{ detail?.processNode || "-" }}
          </div>
        </div>
        <div class="sidebar-actions">
          <template v-if="!editMode">
            <el-button v-if="canEditAnySection" type="primary" plain @click="handleStartEdit">编辑</el-button>
          </template>
          <template v-else>
            <el-button @click="handleCancelEdit">取消编辑</el-button>
            <el-button v-if="canEditAnySection" type="primary" @click="handleSaveEdit">保存</el-button>
          </template>
          <el-button text @click="handleClose">关闭</el-button>
        </div>
      </div>
      <TaskDetailTabs
        v-if="detail"
        ref="taskDetailTabsRef"
        :detail="detail"
        v-model:active-tab="activeTab"
        :default-tab="activeTab"
        :options="options"
        :edit-mode="editMode"
        :current-user="currentUser"
        :submit-action-handler="submitActionHandler"
        @submit-action="(payload) => emit('submit-action', payload)"
        @update-basic="(payload) => emit('update-basic', payload)"
      />
      <div
        v-if="footerActions.length"
        class="detail-action-bar"
      >
        <div class="action-buttons">
          <el-button @click="handleClose">取消</el-button>
          <el-button
            v-for="item in footerActions"
            :key="item.actionType"
            :type="item.type"
            :plain="item.plain"
            @click="handleFooterAction(item)"
          >
            {{ item.label }}
          </el-button>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup>
import { computed, defineEmits, defineProps, ref, watch } from "vue";
import SidebarDrag from "@/components/common/sidebar-drag/index.vue";
import TaskDetailTabs from "./task-detail-tabs.vue";
import {
  canDoInvestigationTask,
  hasInvestigationPermission,
  normalizeInvestigationPermission,
} from "../utils/permission";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  detail: {
    type: Object,
    default: null,
  },
  defaultTab: {
    type: String,
    default: "basic",
  },
  options: {
    type: Object,
    default: () => ({
      workCategoryList: [],
      scoreTypeTree: [],
      investigatorList: [],
      investigatorOptions: [],
      workGroupOptions: [],
    }),
  },
  currentUser: {
    type: Object,
    default: () => ({}),
  },
  canDeleteTask: {
    type: Boolean,
    default: false,
  },
  submitActionHandler: {
    type: Function,
    default: null,
  },
  sidebarWidth: {
    type: [Number, String],
    default: 1020,
  },
  sidebarName: {
    type: String,
    default: "investigation-protection-detail-sidebar",
  },
  resizable: {
    type: Boolean,
    default: true,
  },
  embedded: {
    type: Boolean,
    default: false,
  },
  notifyParentOnClose: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue", "submit-action", "save-basic", "update-basic"]);

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const editMode = ref(false);
const activeTab = ref(props.defaultTab);
const taskDetailTabsRef = ref(null);
const permission = computed(() => normalizeInvestigationPermission(props.detail?.permission));
const canEditAnySection = computed(() =>
  ["canEditBasic", "canEditAssign", "canEditReport", "canEditSatisfaction", "canEditScore"].some((key) =>
    hasInvestigationPermission(permission.value, key),
  ),
);
const editableTabOrder = ["basic", "report", "score"];

function canEditTab(tabName) {
  if (tabName === "basic") {
    return hasInvestigationPermission(permission.value, "canEditBasic") ||
      hasInvestigationPermission(permission.value, "canEditAssign");
  }
  if (tabName === "report") {
    return hasInvestigationPermission(permission.value, "canEditReport");
  }
  if (tabName === "score") {
    return hasInvestigationPermission(permission.value, "canEditSatisfaction") ||
      hasInvestigationPermission(permission.value, "canEditScore");
  }
  return false;
}

function findFirstEditableTab() {
  return editableTabOrder.find((tab) => canEditTab(tab)) || "";
}
const canHoldTask = computed(() => permission.value.canHold === true);
const childHandledActionTypes = [
  "assign_task",
  "complete_task",
  "quality_evaluate",
  "adjust_score",
];

const footerActions = computed(() => {
  const deleteActions = props.canDeleteTask
    ? [{ label: "删除", actionType: "delete_task", type: "danger", plain: true }]
    : [];
  const status = props.detail?.taskStatus || "";
  const isHeldTask = ["已搁置", "搁置"].includes(status);
  const pauseAction = isHeldTask
    ? { label: "恢复任务", actionType: "resume_task", type: "primary" }
    : { label: "搁置任务", actionType: "pause_task", type: "warning", plain: true };
  const holdActions = canHoldTask.value ? [pauseAction] : [];
  if (!canDoInvestigationTask(permission.value)) {
    return [
      ...deleteActions,
      ...holdActions,
    ];
  }
  const node = props.detail?.processNode || "";
  if (status === "待提交" || node === "待提交" || (!status && !node)) {
    return [
      ...deleteActions,
      { label: "提交", actionType: "submit_instruction", type: "primary" },
      ...holdActions,
    ];
  }
  if (node === "分配任务") {
    return [
      { label: "分配任务", actionType: "assign_task", type: "primary" },
      { label: "复制并行任务", actionType: "copy_parallel_task", type: "primary", plain: true },
      ...holdActions,
    ];
  }
  if (node === "接受任务") {
    return [
      { label: "接受任务", actionType: "accept_task", type: "primary" },
      ...holdActions,
    ];
  }
  if (["生成报告", "执行中"].includes(node)) {
    return [
      { label: "提交报告", actionType: "complete_task", type: "success" },
      ...holdActions,
    ];
  }
  if (["质量评估"].includes(node)) {
    return [
      { label: "提交评估", actionType: "quality_evaluate", type: "primary" },
      ...holdActions,
    ];
  }
  if (node === "绩效调整") {
    return [
      { label: "提交绩效评分", actionType: "adjust_score", type: "primary" },
      ...holdActions,
    ];
  }
  if (node === "绩效审核") {
    return [
      { label: "审核通过", actionType: "audit_score", type: "primary" },
      ...holdActions,
    ];
  }
  return holdActions;
});

watch(
  () => props.defaultTab,
  (value) => {
    activeTab.value = value;
  },
  { immediate: true },
);

watch(
  () => props.modelValue,
  (value) => {
    if (!value) {
      editMode.value = false;
    }
  },
);

function handleStartEdit() {
  if (!canEditAnySection.value) {
    return;
  }
  if (canEditTab(activeTab.value)) {
    editMode.value = true;
    return;
  }
  const firstEditableTab = findFirstEditableTab();
  if (!firstEditableTab) {
    return;
  }
  activeTab.value = firstEditableTab;
  editMode.value = true;
}

function handleCancelEdit() {
  editMode.value = false;
}

function notifyParentClose() {
  if (!props.notifyParentOnClose || !window.parent || window.parent === window) {
    return;
  }
  window.parent.postMessage({ code: "2" }, "*");
  window.parent.postMessage({ code: "investigation-protection-close" }, "*");
}

function handleClose() {
  emit("update:modelValue", false);
  notifyParentClose();
}

function handleSaveEdit() {
  if (!canEditAnySection.value) {
    return;
  }
  emit("save-basic");
  editMode.value = false;
}

async function handleFooterAction(action) {
  const holdActionTypes = ["pause_task", "resume_task"];
  if (holdActionTypes.includes(action.actionType)) {
    if (!canHoldTask.value) {
      return;
    }
  } else if (action.actionType !== "delete_task" && !canDoInvestigationTask(permission.value)) {
    return;
  }
  const handled = await taskDetailTabsRef.value?.handleExternalAction?.(action.actionType);
  if (
    handled === true ||
    handled === "handled" ||
    (handled === false && childHandledActionTypes.includes(action.actionType))
  ) {
    if (handled === true && editMode.value) {
      editMode.value = false;
    }
    return handled;
  }
  const result = typeof props.submitActionHandler === "function"
    ? await props.submitActionHandler({
      actionType: action.actionType,
      auditResult: action.actionType === "audit_score" ? "approve" : undefined,
    })
    : true;
  if (result && editMode.value) {
    editMode.value = false;
  }
  if (typeof props.submitActionHandler === "function") {
    return;
  }
  emit("submit-action", {
    actionType: action.actionType,
    auditResult: action.actionType === "audit_score" ? "approve" : undefined,
  });
}
</script>

<style scoped lang="scss">
.detail-sidebar {
  display: flex;
  flex-direction: column;
  position: relative;
  padding: 0;
  background: #f7f8fa;
  min-height: 100vh;

  :deep(.task-detail-tabs) {
    flex: 1 0 auto;
    padding-bottom: 12px;
  }
}

.detail-sidebar-page {
  height: 100vh;
  min-height: 0;
  overflow: hidden;
  background: #f7f8fa;

  .detail-sidebar {
    height: 100vh;
    min-height: 0;
    overflow: hidden;

    :deep(.task-detail-tabs) {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      padding-bottom: 110px;
    }
  }

  .sidebar-header {
    flex: 0 0 auto;
    position: relative;
    top: auto;
    z-index: 3;
  }

  .detail-action-bar {
    position: fixed;
    bottom: 16px;
    left: 12px;
    right: 12px;
    width: auto;
    border: 1px solid rgba(229, 231, 235, 0.9);
    border-radius: 8px;
  }
}

.sidebar-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 16px 10px;
  border-bottom: 1px solid #ebeef5;
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 2;
}

.sidebar-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.sidebar-subtitle {
  margin-top: 2px;
  font-size: 12px;
  color: #909399;
}

.sidebar-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.detail-action-bar {
  position: sticky;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: auto;
  width: 100%;
  min-height: 50px;
  padding: 8px 16px 10px;
  background: rgba(247, 248, 250, 0.96);
  border-top: 1px solid rgba(229, 231, 235, 0.75);
  box-shadow: 0 -8px 18px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(10px);
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;

  :deep(.el-button) {
    min-width: 76px;
    height: 32px;
    border-radius: 6px;
  }
}
</style>
