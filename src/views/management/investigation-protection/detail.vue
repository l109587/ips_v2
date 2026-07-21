<template>
  <Layout>
    <div class="detail-page">
      <div class="detail-toolbar">
        <div>
          <div class="detail-title">调查保护详情</div>
          <div class="detail-subtitle">
            详情页展示任务基本信息、流程进展、时限提醒、报告材料与绩效评分。
          </div>
        </div>
        <div class="detail-actions">
          <el-button @click="router.push('/management/investigation-protection')">返回列表</el-button>
        </div>
      </div>

      <el-skeleton :rows="8" animated v-if="loading" />
      <TaskDetailTabs
        v-else
        :detail="detail"
        :options="options"
        @submit-action="handleWorkflowAction"
      />
    </div>
  </Layout>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import Layout from "@/layouts/main";
import {
  acceptInvestigationProtectionTaskApi,
  assignInvestigationProtectionTaskApi,
  evaluateInvestigationProtectionTaskApi,
  fetchInvestigationProtectionDetail,
  fetchInvestigationProtectionOptions,
  scoreAuditInvestigationProtectionTaskApi,
  submitInvestigationProtectionTaskApi,
} from "@/api/investigationProtection";
import TaskDetailTabs from "./components/task-detail-tabs.vue";
import {
  canDoInvestigationTask,
  normalizeInvestigationPermission,
} from "./utils/permission";

const route = useRoute();
const router = useRouter();

const loading = ref(true);
const detail = ref(null);
const options = ref({
  rightTypeList: [],
  sourceList: [],
  provinceList: [],
  cityMap: {},
  cityCodeMap: {},
  provinceCodeMap: {},
  workCategoryList: [],
  scoreTypeTree: [],
  investigatorList: [],
  investigatorOptions: [],
  workGroupOptions: [],
});
const permission = computed(() => normalizeInvestigationPermission(detail.value?.permission));
const canOperateTask = computed(() => canDoInvestigationTask(permission.value));

const mapAssignees = (source = {}) => {
  if (Array.isArray(source.assignees) && source.assignees.length) {
    return source.assignees;
  }
  return (source.assigneeList || []).map((item) => ({
    assigneeId: item.assigneeId,
    userId: item.userId,
    userName: item.userName || item.name,
    workGroupId: item.workGroupId,
    workGroupName: item.workGroupName,
    assigneeScore: item.score ?? item.assigneeScore,
    addDate: item.addDate,
  }));
};

const buildTaskPayload = (extra = {}) => {
  const source = {
    ...(detail.value || {}),
    ...extra,
  };
  return {
    invtId: source.invtId,
    taskId: source.taskId,
    createUserId: source.createUserId || source.assignedUserId,
    createUserIdStr: source.createUserIdStr || source.assignedBy,
    scoreTypeId: source.scoreTypeId,
    taskRequireDetail: source.refinedRequirement || source.taskRequireDetail,
    assignees: mapAssignees(source),
    satisfaction: source.satisfaction,
    evaluateComment: source.qualityRemark,
    baseScore: source.scoring?.baseScore ?? source.baseScore,
    extraScore: source.scoring?.extraScore,
    autoScore: source.scoring?.autoScore,
    finalScore: source.scoring?.adjustedScore ?? source.performanceScore,
    adjustReason: source.scoring?.adjustmentReason,
  };
};

const requireField = (value, message) => {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) {
    ElMessage.warning(message);
    return false;
  }
  return true;
};

const reloadDetail = async () => {
  detail.value = await fetchInvestigationProtectionDetail(route.params.taskId);
};

const getBackendMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.msg ||
  error?.data?.message ||
  error?.data?.msg ||
  error?.message;

const handleWorkflowAction = async (payload = {}) => {
  if (!detail.value?.invtId) {
    return;
  }
  if (!canOperateTask.value) {
    return;
  }
  const actionType = payload.actionType;
  const requestData = buildTaskPayload(payload);
  const commonData = {
    invtId: requestData.invtId,
    taskId: requestData.taskId,
  };

  try {
    if (actionType === "submit_instruction") {
      await submitInvestigationProtectionTaskApi(
        { ...detail.value, ...payload, invtId: requestData.invtId, taskId: requestData.taskId },
        { isLoading: true },
      );
    }
    if (actionType === "assign_task") {
      if (!requireField(requestData.scoreTypeId, "请选择工作类别")) {
        return;
      }
      if (!requireField(requestData.assignees, "请添加调查员")) {
        return;
      }
      await assignInvestigationProtectionTaskApi(
        {
          ...commonData,
          scoreTypeId: requestData.scoreTypeId,
          taskRequireDetail: requestData.taskRequireDetail,
          assignees: requestData.assignees,
        },
        { isLoading: true },
      );
    }
    if (actionType === "accept_task") {
      await acceptInvestigationProtectionTaskApi(commonData, { isLoading: true });
    }
    if (actionType === "quality_evaluate") {
      if (!requireField(requestData.satisfaction, "请选择满意度")) {
        return;
      }
      await evaluateInvestigationProtectionTaskApi(
        {
          ...commonData,
          satisfaction: requestData.satisfaction,
          evaluateComment: requestData.evaluateComment,
          scoreTypeId: requestData.scoreTypeId,
          baseScore: requestData.baseScore,
          extraScore: requestData.extraScore,
          autoScore: requestData.autoScore,
          finalScore: requestData.finalScore,
        },
        { isLoading: true },
      );
    }
    if (actionType === "audit_score") {
      await scoreAuditInvestigationProtectionTaskApi(
        {
          ...commonData,
          scoreTypeId: requestData.scoreTypeId,
          baseScore: requestData.baseScore,
          extraScore: requestData.extraScore,
          autoScore: requestData.autoScore,
          finalScore: requestData.finalScore,
          satisfaction: requestData.satisfaction,
          evaluateComment: requestData.evaluateComment,
          adjustReason: requestData.adjustReason,
          auditResult: payload.auditResult,
        },
        { isLoading: true },
      );
    }
  } catch (error) {
    const message = getBackendMessage(error);
    if (message) {
      ElMessage.error(message);
    }
    await reloadDetail();
    return;
  }

  ElMessage.success("流程办理已提交");
  await reloadDetail();
};

onMounted(async () => {
  // 详情页直接读取任务编号，后续替换为接口时只需保留这里的调用方式。
  const [detailData, optionsData] = await Promise.all([
    fetchInvestigationProtectionDetail(route.params.taskId),
    fetchInvestigationProtectionOptions(),
  ]);
  detail.value = detailData;
  options.value = optionsData;
  loading.value = false;
});
</script>

<style scoped lang="scss">
.detail-page {
  min-height: calc(100vh - 80px);
  padding: 20px;
  background:
    radial-gradient(circle at top left, rgba(56, 189, 248, 0.12), transparent 25%),
    linear-gradient(180deg, #f6f9fc 0%, #edf4fa 100%);
}

.detail-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.detail-title {
  font-size: 28px;
  font-weight: 700;
  color: #1d2f50;
}

.detail-subtitle {
  margin-top: 6px;
  color: #6f7f95;
}

@media (max-width: 768px) {
  .detail-page {
    padding: 16px;
  }

  .detail-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
