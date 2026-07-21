<template>
  <el-dialog
    :model-value="modelValue"
    :title="isEdit ? '编辑调查保护任务' : '新建调查保护任务'"
    width="980px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-position="top"
      class="task-form"
    >
      <div class="form-grid">
        <el-form-item label="案件文号" prop="agentNum">
          <el-input v-model="formData.agentNum" placeholder="请输入案件文号" />
        </el-form-item>
        <el-form-item label="案件名称" prop="caseName">
          <el-input v-model="formData.caseName" placeholder="请输入案件名称" />
        </el-form-item>
        <el-form-item label="客户" prop="customer">
          <el-input v-model="formData.customer" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="客户组" prop="customerGroup">
          <el-input v-model="formData.customerGroup" placeholder="请输入客户组" />
        </el-form-item>
        <el-form-item label="承办组" prop="undertakingGroup">
          <el-input v-model="formData.undertakingGroup" placeholder="请输入承办组" />
        </el-form-item>
        <el-form-item label="承办组组长" prop="groupLeader">
          <el-input v-model="formData.groupLeader" placeholder="请输入承办组组长" />
        </el-form-item>
        <el-form-item label="权利类型" prop="rightType">
          <el-select v-model="formData.rightType" placeholder="请选择权利类型">
            <el-option
              v-for="item in options.rightTypeList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="案件来源" prop="source">
          <el-select v-model="formData.source" placeholder="请选择案件来源">
            <el-option
              v-for="item in options.sourceList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="案发地省份" prop="province">
          <el-select v-model="formData.province" placeholder="请选择省份" @change="handleProvinceChange">
            <el-option
              v-for="item in options.provinceList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="案发地城市" prop="city">
          <el-select v-model="formData.city" placeholder="请选择城市">
            <el-option
              v-for="item in currentCityList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="工作类别子类" prop="scoreTypeId">
          <el-cascader
            v-model="formData.scoreTypeId"
            :options="options.scoreTypeTree"
            :props="scoreTypeCascaderProps"
            :show-all-levels="true"
            separator="/"
            filterable
            clearable
            style="width: 100%"
            placeholder="请选择工作类别子类"
            placement="bottom-end"
            popper-class="invest-score-type-popper"
            @change="handleScoreTypeChange"
          >
            <template #default="{ data }">
              <div class="cascader-item">
                <div class="cascader-main">
                  <span class="label">{{ data.label }}</span>
                  <el-tooltip
                    v-if="data.workContentDesc"
                    :content="data.workContentDesc"
                    show-after="300"
                    placement="right"
                  >
                    <span class="desc">{{ data.workContentDesc }}</span>
                  </el-tooltip>
                </div>
                <el-tooltip
                  v-if="data.description && !data.workContentDesc"
                  :content="data.description"
                  show-after="400"
                  placement="right"
                >
                  <i class="bx bx-help-circle info-icon"></i>
                </el-tooltip>
              </div>
            </template>
          </el-cascader>
        </el-form-item>
        <el-form-item label="指定调查员" prop="investigators">
          <el-select
            v-model="formData.investigators"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择调查员"
          >
            <el-option
              v-for="item in options.investigatorList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务时限" prop="deadline">
          <el-date-picker
            v-model="formData.deadline"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择任务时限"
            style="width: 100%;"
          />
        </el-form-item>
      </div>

      <div class="form-grid single-column-grid">
        <el-form-item label="是否特殊案件">
          <el-switch v-model="formData.specialCase" />
        </el-form-item>
        <el-form-item label="任务摘要" prop="instructionSummary">
          <el-input
            v-model="formData.instructionSummary"
            type="textarea"
            :rows="2"
            placeholder="请输入任务摘要"
          />
        </el-form-item>
        <el-form-item label="案件背景信息" prop="background">
          <el-input
            v-model="formData.background"
            type="textarea"
            :rows="4"
            placeholder="请输入案件背景信息"
          />
        </el-form-item>
        <el-form-item label="工作要求" prop="requirement">
          <el-input
            v-model="formData.requirement"
            type="textarea"
            :rows="4"
            placeholder="请输入工作要求"
          />
        </el-form-item>
        <el-form-item label="任务要求细化">
          <el-input
            v-model="formData.refinedRequirement"
            type="textarea"
            :rows="3"
            placeholder="请输入任务要求细化"
          />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, defineEmits, defineProps, reactive, ref, watch } from "vue";
import { getDefaultTaskLimitDate } from "../utils/task-limit-date";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  taskData: {
    type: Object,
    default: () => ({}),
  },
  options: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["update:modelValue", "submit"]);

const formRef = ref(null);
const formData = reactive(buildInitialData());
const scoreTypeCascaderProps = {
  value: "value",
  label: "label",
  children: "children",
  disabled: "disabled",
  emitPath: false,
  expandTrigger: "hover",
};

const isEdit = computed(() => Boolean(props.taskData?.invtId));
const currentCityList = computed(
  () => props.options.cityMap?.[formData.province] || [],
);

const formRules = {
  agentNum: [{ required: true, message: "请输入案件文号", trigger: "blur" }],
  caseName: [{ required: true, message: "请输入案件名称", trigger: "blur" }],
  customer: [{ required: true, message: "请输入客户", trigger: "blur" }],
  customerGroup: [{ required: true, message: "请输入客户组", trigger: "blur" }],
  undertakingGroup: [{ required: true, message: "请输入承办组", trigger: "blur" }],
  groupLeader: [{ required: true, message: "请输入承办组组长", trigger: "blur" }],
  rightType: [{ required: true, message: "请选择权利类型", trigger: "change" }],
  source: [{ required: true, message: "请选择案件来源", trigger: "change" }],
  province: [{ required: true, message: "请选择省份", trigger: "change" }],
  city: [{ required: true, message: "请选择城市", trigger: "change" }],
  scoreTypeId: [{ required: true, message: "请选择工作类别子类", trigger: "change" }],
  investigators: [{ required: true, message: "请选择调查员", trigger: "change" }],
  deadline: [{ required: true, message: "请选择任务时限", trigger: "change" }],
  instructionSummary: [{ required: true, message: "请输入任务摘要", trigger: "blur" }],
  background: [{ required: true, message: "请输入案件背景信息", trigger: "blur" }],
  requirement: [{ required: true, message: "请输入工作要求", trigger: "blur" }],
};

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      syncFormData();
    }
  },
);

function buildInitialData() {
  return {
    invtId: "",
    invtNo: "",
    taskId: "",
    agentNum: "",
    caseName: "",
    customer: "",
    customerGroup: "",
    undertakingGroup: "",
    groupLeader: "",
    rightType: "",
    source: "",
    province: "",
    city: "",
    workCategory: "",
    scoreTypeId: "",
    investigators: [],
    deadline: "",
    specialCase: false,
    instructionSummary: "",
    background: "",
    requirement: "",
    refinedRequirement: "",
    assignedBy: "当前用户",
    assignedDate: new Date().toISOString().slice(0, 10),
    taskStatus: "待分配",
    processNode: "下达指令",
    satisfaction: "待评价",
    baseScore: 0,
    performanceScore: 0,
    scoring: {
      autoScore: 0,
      adjustedScore: 0,
      adjustmentReason: "",
      extraHandlers: [],
      auditStatus: "未开始",
      auditUser: "",
    },
  };
}

function syncFormData() {
  const initial = buildInitialData();
  Object.keys(initial).forEach((key) => {
    formData[key] =
      props.taskData?.[key] !== undefined ? props.taskData[key] : initial[key];
  });
  if (!Array.isArray(formData.investigators)) {
    formData.investigators = [];
  }
  if (isEdit.value && !formData.deadline) {
    formData.deadline = getDefaultTaskLimitDate();
  }
}

function handleProvinceChange() {
  formData.city = "";
}

function handleScoreTypeChange(value) {
  const target = props.options.workCategoryList?.find(
    (item) => String(item.scoreTypeId ?? item.value) === String(value),
  );
  const score = target?.baseScore ?? target?.score ?? 0;
  formData.workCategory = target?.label || target?.subCategoryName || "";
  formData.baseScore = score;
  formData.performanceScore = score;
  formData.scoring = {
    ...(formData.scoring || {}),
    autoScore: score,
    adjustedScore: score,
  };
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }

    // 这里统一输出干净数据，避免把响应式对象直接暴露出去。
    emit("submit", JSON.parse(JSON.stringify(formData)));
  });
}
</script>

<style scoped lang="scss">
.task-form {
  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 18px;
  }

  .single-column-grid {
    grid-template-columns: 1fr;
  }
}

:global(.invest-score-type-popper .el-cascader-menu:first-child) {
  width: 180px;
  min-width: 180px;
}

:global(.invest-score-type-popper .el-cascader-menu:not(:first-child)) {
  width: 320px;
  min-width: 320px;
}

:global(.invest-score-type-popper .el-cascader-node) {
  height: auto;
  min-height: 38px;
  padding-top: 6px;
  padding-right: 28px;
  padding-bottom: 6px;
}

:global(.invest-score-type-popper .cascader-item) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-width: 0;
}

:global(.invest-score-type-popper .cascader-main) {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

:global(.invest-score-type-popper .label),
:global(.invest-score-type-popper .desc) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.invest-score-type-popper .label) {
  color: #303133;
  font-size: 14px;
  line-height: 18px;
}

:global(.invest-score-type-popper .desc) {
  display: block;
  color: #909399;
  font-size: 12px;
  line-height: 16px;
  cursor: help;
}

:global(.invest-score-type-popper .info-icon) {
  margin-left: 5px;
  color: #909399;
  font-size: 16px;
  cursor: pointer;
}

@media (max-width: 900px) {
  .task-form {
    .form-grid {
      grid-template-columns: 1fr;
    }
  }
}
</style>
