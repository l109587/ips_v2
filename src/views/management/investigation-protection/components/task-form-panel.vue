<template>
  <div class="task-form-panel">
    <div class="panel-header">
      <div class="panel-heading">
        <div>
          <div class="panel-title">{{ isEdit ? "编辑调查保护任务" : "新建调查保护任务" }}</div>
          <div class="panel-subtitle"></div>
        </div>
        <el-tooltip content="关闭" placement="bottom">
          <el-button class="panel-close" circle text @click="emit('cancel')">
            <i class="mdi mdi-close"></i>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      class="task-form"
    >
      <el-collapse v-model="activeModules" class="task-modules">
        <el-collapse-item title="案件信息" name="case">
          <div class="form-grid case-grid">
            <el-form-item label="案件文号" prop="agentNum" class="case-no-item">
              <div class="case-no-field">
                <el-input
                  v-model="formData.agentNum"
                  placeholder="请输入案件文号，回车查询"
                  @keyup.enter="handleQueryCaseInfo"
                />
                <el-button :loading="caseQueryLoading" @click="handleQueryCaseInfo">查询</el-button>
              </div>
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
          </div>

          <div class="editable-section-title">
            <span>权利信息</span>
            <el-button type="primary" @click="addRightRow">
              <i class="mdi mdi-plus-circle-outline"></i>
              添加权利
            </el-button>
          </div>
          <div class="inline-card-list">
            <div
              v-for="(item, index) in formData.rightsInfo"
              :key="index"
              class="inline-edit-card right-card"
            >
              <div class="inline-card-index">{{ index + 1 }}</div>
              <div class="inline-card-fields rights-fields">
                <el-input v-model="item.name" placeholder="权利名称" />
                <el-input v-model="item.number" placeholder="权利号" />
                <el-input v-model="item.className" placeholder="商标类别" />
              </div>
              <el-button
                type="danger"
                link
                class="icon-danger-button"
                @click="removeRightRow(index)"
              >
                <i class="mdi mdi-delete-outline"></i>
              </el-button>
            </div>
            <div v-if="!formData.rightsInfo.length" class="soft-empty">
              暂无权利信息，点击“添加权利”补充。
            </div>
          </div>
        </el-collapse-item>

        <el-collapse-item title="指令信息" name="instruction">
          <div class="form-grid instruction-field-grid">
            <el-form-item label="案发地" prop="province" class="place-form-item" required>
              <div class="place-select-group">
                <el-select
                  v-model="formData.province"
                  filterable
                  clearable
                  placeholder="请选择省份"
                  @change="handleProvinceChange"
                >
                  <el-option
                    v-for="item in options.provinceList"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
                <el-select
                  v-model="formData.city"
                  filterable
                  clearable
                  :loading="cityLoading"
                  :disabled="!formData.province"
                  :placeholder="formData.province ? '请选择城市' : '请先选择省份'"
                  @change="handleCityChange"
                >
                  <el-option
                    v-for="item in availableCityList"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </div>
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
          </div>

          <div class="form-grid instruction-field-grid">
            <el-form-item
              label="任务时限"
              prop="taskLimitDate"
            >
              <el-date-picker
                v-model="formData.taskLimitDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择任务时限"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="是否特殊案件" class="switch-form-item">
              <el-switch
                v-model="formData.specialCase"
                active-text="是"
                inactive-text="否"
                inline-prompt
              />
            </el-form-item>
          </div>

          <div class="form-grid instruction-field-grid">
            <el-form-item label="下达日期">
              <el-date-picker
                v-model="formData.assignedDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择下达日期"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="下达人">
              <el-input v-model="formData.assignedBy" disabled placeholder="下达人" />
            </el-form-item>
          </div>

          <div class="stack-text-grid edit-text-grid">
            <el-form-item label="案件背景信息" prop="background" required>
              <el-input
                v-model="formData.background"
                type="textarea"
                :rows="2"
                placeholder="请输入案件背景信息"
              />
            </el-form-item>
            <el-form-item label="工作要求" prop="requirement" required>
              <el-input
                v-model="formData.requirement"
                type="textarea"
                :rows="2"
                placeholder="请输入工作要求"
              />
            </el-form-item>
          </div>

          <div class="editable-section-title">
            <span>侵权人</span>
            <el-button type="primary" @click="addInfringerRow">
              <i class="mdi mdi-plus-circle-outline"></i>
              添加侵权人
            </el-button>
          </div>
          <div class="infringer-card-list">
            <div
              v-for="(item, index) in formData.infringers"
              :key="index"
              class="inline-edit-card infringer-inline-card"
            >
              <div class="inline-card-index">{{ index + 1 }}</div>
              <div class="inline-card-fields infringer-fields">
                <el-input v-model="item.name" placeholder="侵权人名称" />
                <el-input v-model="item.address" placeholder="侵权人地址" />
              </div>
              <el-button
                type="danger"
                link
                class="icon-danger-button"
                @click="removeInfringerRow(index)"
              >
                <i class="mdi mdi-delete-outline"></i>
              </el-button>
            </div>
            <div v-if="!formData.infringers.length" class="soft-empty">
              暂无侵权人信息，点击“添加侵权人”补充。
            </div>
          </div>

          <div class="editable-section-title">
            <span>附件</span>
          </div>
          <el-upload
            drag
            :auto-upload="false"
            :show-file-list="false"
            multiple
            class="instruction-upload"
            @change="handleInstructionAttachmentChange"
          >
            <div class="upload-drop-content">
              <i class="mdi mdi-cloud-upload-outline"></i>
              <div class="upload-title">点击或拖拽文件到此处上传</div>
              <div class="upload-desc">支持多个附件，上传后可查看、下载或删除</div>
            </div>
          </el-upload>
          <div class="attachment-card-list">
            <div
              v-for="(item, index) in formData.instructionAttachments"
              :key="item.uid || item.name || index"
              class="attachment-card"
            >
              <div class="attachment-icon">
                <i :class="getAttachmentIcon(item)"></i>
              </div>
              <div class="attachment-main">
                <div class="attachment-name">{{ item.name || "附件" }}</div>
                <div class="attachment-meta">
                  <span>{{ item.uploadUser || "-" }}</span>
                  <span>{{ item.fileSize || "-" }}</span>
                  <span>{{ item.uploadTime || "-" }}</span>
                </div>
              </div>
              <div class="attachment-actions">
                <el-button type="primary" link @click="handleViewAttachment(item)">查看</el-button>
                <el-button type="primary" link @click="handleDownloadAttachment(item)">下载</el-button>
                <el-button
                  type="danger"
                  link
                  class="icon-danger-button"
                  @click="removeInstructionAttachment(index)"
                >
                  <i class="mdi mdi-delete-outline"></i>
                </el-button>
              </div>
            </div>
            <div v-if="!formData.instructionAttachments.length" class="soft-empty upload-empty">
              暂无附件，拖拽文件到上传区或点击上传。
            </div>
          </div>
        </el-collapse-item>

        <el-collapse-item
          v-if="isParallelCopy"
          title="任务分配"
          name="assignment"
        >
          <div class="form-grid assignment-category-grid">
            <el-form-item
              label="工作类别"
              prop="scoreTypeId"
              required
            >
              <el-cascader
                v-model="formData.scoreTypeId"
                :options="options.scoreTypeTree"
                :props="scoreTypeCascaderProps"
                :show-all-levels="true"
                separator="/"
                filterable
                clearable
                style="width: 100%"
                placeholder="请选择工作类别"
                placement="bottom-start"
                popper-class="invest-score-type-popper"
                @change="handleWorkCategoryChange"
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
          </div>

          <div class="stack-text-grid edit-text-grid">
            <el-form-item
              label="任务要求细化"
              prop="refinedRequirement"
              required
            >
              <el-input
                v-model="formData.refinedRequirement"
                type="textarea"
                :rows="3"
                placeholder="请输入任务要求细化"
              />
            </el-form-item>
          </div>

          <div class="editable-section-title">
            <span>调查员</span>
            <el-button type="primary" @click="addAssigneeRow">
              <i class="mdi mdi-plus-circle-outline"></i>
              添加调查员
            </el-button>
          </div>
          <div class="inline-card-list">
            <div
              v-for="(item, index) in formData.assigneeList"
              :key="index"
              class="inline-edit-card assignee-inline-card"
            >
              <div class="inline-card-index">{{ index + 1 }}</div>
              <div class="inline-card-fields assignee-fields">
                <el-select
                  v-model="item.userId"
                  filterable
                  clearable
                  placeholder="调查员"
                  @change="handleAssigneeChange(item)"
                >
                  <el-option
                    v-for="user in investigatorOptions"
                    :key="user.userId || user.userName"
                    :label="user.userName || user.fullname || user.fullName || user.userIdStr || user.name || user.userId"
                    :value="user.userId"
                  />
                </el-select>
                <el-select
                  v-model="item.workGroupId"
                  filterable
                  clearable
                  placeholder="所属承办组"
                  @change="handleAssigneeWorkGroupChange(item)"
                >
                  <el-option
                    v-for="group in workGroupOptions"
                    :key="group.workGroupId || group.workGroupName"
                    :label="group.workGroupName"
                    :value="group.workGroupId"
                  />
                </el-select>
                <el-date-picker
                  v-model="item.addDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="加入日期"
                  style="width: 100%"
                />
              </div>
              <el-button
                type="danger"
                link
                class="icon-danger-button"
                @click="removeAssigneeRow(index)"
              >
                <i class="mdi mdi-delete-outline"></i>
              </el-button>
            </div>
            <div v-if="!formData.assigneeList.length" class="soft-empty">
              暂无调查员，点击“添加调查员”补充。
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>

      <div class="form-footer">
        <el-button @click="emit('cancel')">取消</el-button>
        <el-button
          v-if="!isParallelCopy"
          @click="handleSave"
        >
          保存
        </el-button>
        <el-button type="primary" @click="handleSubmit">
          提交指令
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import {
  computed,
  defineEmits,
  defineProps,
  reactive,
  ref,
  watch,
} from "vue";
import { ElMessage } from "element-plus";
import {
  fetchInvestigationProtectionCities,
  getInvestigationProtectionCaseInfo,
  uploadInvestigationProtectionMaterial,
} from "@/api/investigationProtection";
import { queryWorkByUserId } from "@/api/systemList";
import { getDefaultTaskLimitDate } from "../utils/task-limit-date";

const ATTACHMENT_MAX_SIZE = 200 * 1024 * 1024;
const ATTACHMENT_MAX_SIZE_TEXT = "200MB";

const props = defineProps({
  taskData: {
    type: Object,
    default: () => ({}),
  },
  options: {
    type: Object,
    default: () => ({}),
  },
  currentUser: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(["save", "submit", "cancel"]);

const formRef = ref(null);
const formData = reactive(buildInitialData());
const activeModules = ref(["case", "instruction"]);
const caseQueryLoading = ref(false);
const queriedAgentNum = ref("");
const cityMap = ref({});
const cityCodeMap = ref({});
const cityLoading = ref(false);

const isEdit = computed(() => Boolean(props.taskData?.invtId));
const isParallelCopy = computed(() => props.taskData?.copyMode === "parallel");
const availableCityList = computed(() =>
  cityMap.value[formData.province] || props.options.cityMap?.[formData.province] || [],
);
const investigatorOptions = computed(() => normalizeInvestigatorOptions(
  props.options.investigatorOptions || props.options.investigatorList || [],
));
const workGroupOptions = computed(() => normalizeWorkGroupOptions(props.options.workGroupOptions || []));
const scoreTypeCascaderProps = {
  value: "value",
  label: "label",
  children: "children",
  disabled: "disabled",
  emitPath: false,
  expandTrigger: "hover",
};

const formRules = {
  agentNum: [{ required: true, message: "请输入案件文号", trigger: "blur" }],
  caseName: [{ required: true, message: "请输入案件名称", trigger: "blur" }],
  customer: [{ required: true, message: "请输入客户", trigger: "blur" }],
  customerGroup: [{ required: true, message: "请输入客户组", trigger: "blur" }],
  rightType: [{ required: true, message: "请选择权利类型", trigger: "change" }],
  source: [{ required: true, message: "请选择案件来源", trigger: "change" }],
  province: [{ required: true, message: "请选择省份", trigger: "change" }],
  city: [{ required: true, message: "请选择城市", trigger: "change" }],
  scoreTypeId: [{ required: true, message: "请选择工作类别", trigger: "change" }],
  refinedRequirement: [{ required: true, message: "请输入任务要求细化", trigger: "blur" }],
  assigneeList: [{ required: true, message: "请选择调查员", trigger: "change" }],
};

watch(
  () => props.taskData,
  () => {
    syncFormData();
  },
  { immediate: true, deep: true },
);

watch(
  () => props.options.provinceCodeMap,
  () => {
    if (formData.province) {
      ensureCityList(formData.province).then(() => {
        formData.cityCode = getCityCode(formData.province, formData.city);
      });
    }
  },
  { deep: true },
);

watch(
  () => props.currentUser,
  () => {
    if (!isEdit.value && !isParallelCopy.value) {
      applyCurrentUser();
    }
  },
  { deep: true },
);

watch(
  () => formData.agentNum,
  (value, oldValue) => {
    if (value === oldValue) {
      return;
    }
    if ((value || "") !== (queriedAgentNum.value || "")) {
      formData.caseId = "";
    }
  },
);

function getCurrentUserName() {
  return props.currentUser?.name ||
    props.currentUser?.userName ||
    props.currentUser?.nickName ||
    "";
}

function getCurrentUserId() {
  return props.currentUser?.userId ||
    props.currentUser?.id ||
    "";
}

function applyCurrentUser() {
  formData.assignedBy = getCurrentUserName() || formData.assignedBy || "";
  formData.assignedUserId = getCurrentUserId() || formData.assignedUserId || "";
  formData.createUserId = formData.assignedUserId;
  formData.createUserIdStr = formData.assignedBy;
}

function buildInitialData() {
  return {
    taskId: "",
    invtId: "",
    invtNo: "",
    agentNum: "",
    caseName: "",
    customer: "",
    customerGroup: "",
    undertakingGroup: "",
    groupLeader: "",
    rightType: "",
    caseId: "",
    custId: "",
    custGroupId: "",
    source: "",
    province: "",
    city: "",
    provinceCode: "",
    cityCode: "",
    rightsInfo: [],
    infringers: [],
    specialCase: false,
    instructionSummary: "",
    background: "",
    requirement: "",
    refinedRequirement: "",
    scoreTypeId: "",
    workCategory: "",
    assigneeList: [],
    instructionAttachments: [],
    taskLimitDate: "",
    assignedBy: getCurrentUserName(),
    assignedUserId: getCurrentUserId(),
    createUserId: getCurrentUserId(),
    createUserIdStr: getCurrentUserName(),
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
  // 统一做一层字段兜底，后续切真实接口时只要保持字段名一致即可复用。
  const initial = buildInitialData();
  Object.keys(initial).forEach((key) => {
    formData[key] =
      props.taskData?.[key] !== undefined ? props.taskData[key] : initial[key];
  });
  formData.rightsInfo = normalizeRights(props.taskData?.rightsInfo || props.taskData?.rights);
  formData.infringers = normalizeInfringers(props.taskData?.infringers);
  formData.instructionAttachments = normalizeInstructionAttachments(
    props.taskData?.instructionAttachments || props.taskData?.attachments,
  );
  formData.taskLimitDate = props.taskData?.taskLimitDate || props.taskData?.deadline || "";
  if (!formData.taskLimitDate) {
    formData.taskLimitDate = getDefaultTaskLimitDate();
  }
  formData.assignedBy = props.taskData?.assignedBy || props.taskData?.createUserIdStr || formData.assignedBy;
  formData.assignedUserId = props.taskData?.assignedUserId || props.taskData?.createUserId || formData.assignedUserId;
  formData.createUserId = formData.assignedUserId;
  formData.createUserIdStr = formData.assignedBy;
  formData.assigneeList = normalizeAssignees(props.taskData?.assigneeList || props.taskData?.assignees);
  if (!isEdit.value && !isParallelCopy.value) {
    applyCurrentUser();
  }
  activeModules.value = isParallelCopy.value
    ? ["case", "instruction", "assignment"]
    : ["case", "instruction"];
  queriedAgentNum.value = formData.caseId ? (formData.agentNum || "") : "";
  formData.provinceCode = props.taskData?.provinceCode || props.options.provinceCodeMap?.[formData.province] || "";
  formData.cityCode = props.taskData?.cityCode || getCityCode(formData.province, formData.city);
  if (formData.province) {
    ensureCityList(formData.province).then(() => {
      formData.cityCode = props.taskData?.cityCode || getCityCode(formData.province, formData.city);
    });
  }
}

async function handleProvinceChange() {
  formData.provinceCode = props.options.provinceCodeMap?.[formData.province] || "";
  formData.city = "";
  formData.cityCode = "";
  await ensureCityList(formData.province);
}

function handleCityChange() {
  formData.cityCode = getCityCode(formData.province, formData.city);
}

function getCityCode(provinceName, cityName) {
  return cityCodeMap.value[provinceName]?.[cityName] ||
    props.options.cityCodeMap?.[provinceName]?.[cityName] ||
    "";
}

async function ensureCityList(provinceName) {
  if (!provinceName) {
    return;
  }
  if (cityMap.value[provinceName]?.length || props.options.cityMap?.[provinceName]?.length) {
    return;
  }
  const parentCode = props.options.provinceCodeMap?.[provinceName];
  if (!parentCode) {
    return;
  }
  cityLoading.value = true;
  try {
    const cityRows = await fetchInvestigationProtectionCities(parentCode, { isLoading: false });
    cityMap.value = {
      ...cityMap.value,
      [provinceName]: cityRows.map((item) => item.name),
    };
    cityCodeMap.value = {
      ...cityCodeMap.value,
      [provinceName]: cityRows.reduce((map, item) => {
        map[item.name] = item.code;
        return map;
      }, {}),
    };
  } catch {
    cityMap.value = {
      ...cityMap.value,
      [provinceName]: [],
    };
  } finally {
    cityLoading.value = false;
  }
}

async function handleInstructionAttachmentChange(uploadFile) {
  if (!uploadFile?.raw) {
    return;
  }
  if (uploadFile.raw.size > ATTACHMENT_MAX_SIZE) {
    ElMessage.warning(`单个文件大小不能超过 ${ATTACHMENT_MAX_SIZE_TEXT}`);
    return;
  }
  const localUrl = URL.createObjectURL(uploadFile.raw);
  try {
    const res = await uploadInvestigationProtectionMaterial(
      uploadFile.raw,
      { subject: "调查保护指令" },
      { isLoading: true },
    );
    const material = Array.isArray(res.data) ? res.data[0] : res.data || {};
    formData.instructionAttachments.unshift({
      uid: material.materialId || uploadFile.uid || `${Date.now()}-${Math.random()}`,
      name: material.materialName || material.fileName || uploadFile.name,
      type: material.fileType || getFileTypeLabel(uploadFile.name),
      fileName: material.fileName || material.materialName || uploadFile.name,
      fileSize: formatDisplayFileSize(material.fileSize || material.size || uploadFile.raw.size),
      fileType: material.fileType || getFileTypeLabel(uploadFile.name),
      uploadTime: material.createDate || formatNowTime(),
      creater: material.creater || material.createUserName || formData.assignedBy || "",
      uploadUser: material.createUserName || formData.assignedBy || "当前用户",
      bizFileType: 1,
      materialId: material.materialId,
      address: material.address,
      url: localUrl,
    });
    ElMessage.success("附件上传成功");
  } catch {
    URL.revokeObjectURL(localUrl);
    ElMessage.error("附件上传失败");
  }
}

function removeInstructionAttachment(index) {
  formData.instructionAttachments.splice(index, 1);
}

function validateParallelCopyFields() {
  if (!isParallelCopy.value) {
    return true;
  }
  if (!formData.scoreTypeId) {
    ElMessage.warning("请选择工作类别");
    return false;
  }
  if (!String(formData.refinedRequirement || "").trim()) {
    ElMessage.warning("请输入任务要求细化");
    return false;
  }
  if (!formData.assigneeList.length) {
    ElMessage.warning("请选择调查员");
    return false;
  }
  return true;
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) {
      return;
    }
    if (!formData.caseId || (formData.agentNum || "") !== (queriedAgentNum.value || "")) {
      ElMessage.warning("请先查询案件文号并带出案件信息后再提交指令");
      return;
    }
    if (!String(formData.background || "").trim()) {
      ElMessage.warning("请先填写案件背景信息后再提交指令");
      return;
    }
    if (!String(formData.requirement || "").trim()) {
      ElMessage.warning("请先填写工作要求后再提交指令");
      return;
    }
    if (!validateParallelCopyFields()) {
      return;
    }
    emit("submit", {
      ...buildSubmitPayload(),
      submitMode: isEdit.value ? "update" : "submit_instruction",
    });
  });
}

function handleSave() {
  if (isParallelCopy.value) {
    return;
  }
  if (!formData.agentNum || !formData.caseName) {
    ElMessage.warning("请至少填写案件文号和案件名称");
    return;
  }
  emit("save", {
    ...buildSubmitPayload(),
    submitMode: isEdit.value ? "update" : "save",
  });
}

function buildSubmitPayload() {
  const normalizedData = JSON.parse(JSON.stringify(formData));
  const rightsInfo = normalizedData.rightsInfo.filter(
    (item) => item.name || item.number || item.className,
  );
  const infringerRows = normalizedData.infringers.filter(
    (item) => item.name || item.address,
  );
  return {
    invtId: normalizedData.invtId,
    createUserId: normalizedData.assignedUserId || normalizedData.createUserId,
    createUserIdStr: normalizedData.assignedBy || normalizedData.createUserIdStr,
    caseId: normalizedData.caseId,
    agentNum: normalizedData.agentNum,
    caseName: normalizedData.caseName,
    custId: normalizedData.custId,
    custName: normalizedData.customer,
    custGroupId: normalizedData.custGroupId,
    custGroupName: normalizedData.customerGroup,
    rightType: normalizedData.rightType,
    provinceCode: normalizedData.provinceCode,
    provinceName: normalizedData.province,
    cityCode: normalizedData.cityCode,
    cityName: normalizedData.city,
    ...(normalizedData.taskLimitDate ? { taskLimitDate: normalizedData.taskLimitDate } : {}),
    isSpecial: normalizedData.specialCase ? 1 : 0,
    backgroundInfo: normalizedData.background,
    taskRequire: normalizedData.requirement,
    taskRequireDetail: normalizedData.refinedRequirement,
    caseSource: normalizedData.source,
    scoreTypeId: normalizedData.scoreTypeId,
    assignees: buildSubmitAssignees(normalizedData.assigneeList),
    rights: rightsInfo.map((item, index) => ({
      taskRightId: item.taskRightId,
      rightName: item.name,
      rightNo: item.number,
      tmCategory: item.className,
      sortNo: index + 1,
    })),
    infringers: infringerRows.map((item, index) => ({
      infringerId: item.infringerId,
      infringerName: item.name,
      infringerAddress: item.address,
      sortNo: index + 1,
    })),
    attachments: normalizedData.instructionAttachments.map((item, index) => ({
      attachmentId: item.attachmentId,
      materialId: item.materialId,
      address: item.address,
      fileName: item.fileName || item.name,
      fileSize: item.fileSize || item.size,
      fileType: item.fileType || item.type,
      creater: item.creater || item.uploadUser || formData.assignedBy || "",
      bizFileType: Number(item.bizFileType) === 2 ? 2 : 1,
      sortNo: index + 1,
    })),
  };
}

async function handleQueryCaseInfo() {
  if (!formData.agentNum) {
    ElMessage.warning("请输入案件文号");
    return;
  }
  caseQueryLoading.value = true;
  try {
    const res = await getInvestigationProtectionCaseInfo(
      { agentNum: formData.agentNum },
      { isLoading: true },
    );
    fillCaseInfo(res.data || {});
    if (!formData.caseId) {
      queriedAgentNum.value = "";
      ElMessage.warning("未查询到有效案件，请确认案件文号后重试");
      return;
    }
    ElMessage.success("案件信息已带出");
  } finally {
    caseQueryLoading.value = false;
  }
}

function fillCaseInfo(data) {
  formData.caseId = data.caseId || "";
  formData.agentNum = data.agentNum || formData.agentNum;
  queriedAgentNum.value = formData.caseId ? (formData.agentNum || "") : "";
  formData.caseName = data.caseName || formData.caseName;
  formData.custId = data.custId || formData.custId;
  formData.customer = data.custName || data.customer || formData.customer;
  formData.custGroupId = data.custGroupId || formData.custGroupId;
  formData.customerGroup = data.custGroupName || data.custGroup || data.customerGroup || formData.customerGroup;
  formData.rightType = data.rightType || formData.rightType;
  const caseName = data.caseName || formData.caseName || "";
  const rightsSource = data.rights || data.rightsInfo || [];
  formData.rightsInfo = normalizeRights(
    rightsSource.length
      ? rightsSource.map((item) => ({
        ...item,
        rightName: item.rightName || item.name || caseName,
      }))
      : [
        {
          rightName: data.rightName || caseName,
          rightNo: data.rightNo || "",
          tmCategory: data.tmCategory || "",
        },
      ],
  );
  formData.infringers = normalizeInfringers(data.infringers);
}

function addRightRow() {
  formData.rightsInfo.push({ name: "", number: "", className: "" });
}

function removeRightRow(index) {
  formData.rightsInfo.splice(index, 1);
}

function addInfringerRow() {
  formData.infringers.push({ name: "", address: "" });
}

function removeInfringerRow(index) {
  formData.infringers.splice(index, 1);
}

function normalizeRights(list = []) {
  const normalized = (Array.isArray(list) ? list : []).map((item) => ({
    name: item.name || item.rightName || "",
    number: item.number || item.rightNo || "",
    className: item.className || item.tmCategory || "",
  }));
  return normalized.length ? normalized : [{ name: "", number: "", className: "" }];
}

function normalizeInfringers(list = []) {
  const normalized = (Array.isArray(list) ? list : []).map((item) => ({
    name: item.name || item.infringerName || "",
    address: item.address || item.infringerAddress || "",
  }));
  return normalized.length ? normalized : [{ name: "", address: "" }];
}

function normalizeInstructionAttachments(list = []) {
  return (Array.isArray(list) ? list : [])
    .filter((item) => Number(item.bizFileType || 1) !== 2)
    .map((item, index) => ({
    uid: item.uid || item.attachmentId || item.materialId || item.address || index,
    attachmentId: item.attachmentId,
    materialId: item.materialId,
    address: item.address,
    url: item.url,
    name: item.name || item.fileName || item.materialName || item.address || "附件",
    type: item.type || item.fileType || getFileTypeLabel(item.fileName || item.name || item.address || ""),
    fileName: item.fileName || item.name || item.materialName || "",
    fileSize: item.fileSize || item.size || "",
    fileType: item.fileType || item.type || getFileTypeLabel(item.fileName || item.name || item.address || ""),
    uploadTime: item.uploadTime || item.createDate || item.modifyDate || "",
    uploadUser: item.uploadUser || item.createUserName || "",
    creater: item.creater || item.createUserName || item.uploadUser || "",
    bizFileType: Number(item.bizFileType || 1) === 2 ? 2 : 1,
  }));
}

function normalizeInvestigatorOptions(source = []) {
  const list = Array.isArray(source) ? source : [];
  return list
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
}

function normalizeWorkGroupOptions(source = []) {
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
              : source
                ? [source]
                : [];
  return list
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
}

function getInvestigatorById(userId) {
  return investigatorOptions.value.find((item) => String(item.userId) === String(userId));
}

function getWorkGroupById(workGroupId) {
  return workGroupOptions.value.find((item) => String(item.workGroupId) === String(workGroupId));
}

function getFirstUserWorkGroupId(source = []) {
  const groups = Array.isArray(source?.groups) ? source.groups : source;
  return normalizeWorkGroupOptions(groups)[0]?.workGroupId || "";
}

function normalizeAssignees(list = []) {
  return (Array.isArray(list) ? list : []).map((item) => {
    const userName = item.userName || item.name || "";
    const userOption = item.userId
      ? getInvestigatorById(item.userId)
      : investigatorOptions.value.find((option) => option.userName === userName);
    const workGroupName = item.workGroupName || item.groupName || "";
    const groupOption = item.workGroupId
      ? getWorkGroupById(item.workGroupId)
      : workGroupOptions.value.find((option) => option.workGroupName === workGroupName);
    return {
      userId: item.userId || userOption?.userId || userName,
      userName: userName || userOption?.userName || "",
      name: userName || userOption?.userName || "",
      workGroupId: item.workGroupId || item.wkgId || groupOption?.workGroupId || workGroupName,
      workGroupName: workGroupName || groupOption?.workGroupName || "",
      score: item.assigneeScore ?? item.score,
      assigneeScore: item.assigneeScore ?? item.score,
      addDate: item.addDate || new Date().toISOString().slice(0, 10),
    };
  });
}

function buildSubmitAssignees(list = []) {
  return normalizeAssignees(list)
    .filter((item) => item.userId || item.userName)
    .map((item) => ({
      userId: item.userId,
      userName: item.userName || item.name,
      name: item.userName || item.name,
      workGroupId: item.workGroupId,
      workGroupName: item.workGroupName,
      assigneeScore: item.assigneeScore ?? item.score,
      score: item.assigneeScore ?? item.score,
      addDate: item.addDate,
    }));
}

function findScoreTypeOption(scoreTypeId) {
  return props.options.workCategoryList?.find(
    (item) => String(item.scoreTypeId ?? item.value) === String(scoreTypeId),
  );
}

function formatScoreTypeLabel(scoreTypeId) {
  const target = findScoreTypeOption(scoreTypeId);
  if (!target) {
    return "";
  }
  if (Array.isArray(target.categoryPath) && target.categoryPath.length) {
    return target.categoryPath.filter(Boolean).join("/");
  }
  const categoryName = target.categoryName || "";
  const subCategoryName = target.subCategoryName || target.label || "";
  return [categoryName, subCategoryName].filter(Boolean).join("/");
}

function handleWorkCategoryChange(value) {
  const target = findScoreTypeOption(value);
  formData.workCategory = formatScoreTypeLabel(value) || target?.subCategoryName || "";
}

async function handleAssigneeChange(row) {
  const target = getInvestigatorById(row.userId);
  row.userId = target?.userId || row.userId || "";
  row.userName = target?.userName || row.userName || "";
  row.name = row.userName;
  row.workGroupId = target?.workGroupId || "";
  row.workGroupName = target?.workGroupName || "";

  if (!row.userId) {
    return;
  }
  try {
    const res = await queryWorkByUserId({ userId: row.userId });
    const firstWorkGroupId = getFirstUserWorkGroupId(res.data || []);
    const matchedGroup = getWorkGroupById(firstWorkGroupId);
    if (firstWorkGroupId) {
      row.workGroupId = firstWorkGroupId;
      row.workGroupName = matchedGroup?.workGroupName || "";
    }
  } catch {
    // 选择调查员不应阻断后续手工选择工作组。
  }
}

function handleAssigneeWorkGroupChange(row) {
  const target = getWorkGroupById(row.workGroupId);
  row.workGroupName = target?.workGroupName || row.workGroupName || "";
}

function addAssigneeRow() {
  formData.assigneeList.push({
    userId: "",
    userName: "",
    name: "",
    workGroupId: "",
    workGroupName: "",
    addDate: new Date().toISOString().slice(0, 10),
  });
}

function removeAssigneeRow(index) {
  formData.assigneeList.splice(index, 1);
}

function getFileTypeLabel(fileName = "") {
  const extension = fileName.includes(".")
    ? fileName.split(".").pop().toUpperCase()
    : "其他";
  return extension || "其他";
}

function formatFileSize(size = 0) {
  if (!size) {
    return "";
  }
  if (size >= 1024 * 1024 * 1024) {
    return `${(size / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }
  return `${(size / 1024 / 1024).toFixed(2)} MB`;
}

function formatDisplayFileSize(value) {
  if (value === undefined || value === null || value === "") {
    return "";
  }
  if (typeof value === "number") {
    return formatFileSize(value);
  }
  const text = `${value}`.trim();
  if (!text) {
    return "";
  }
  if (/^\d+(\.\d+)?$/.test(text)) {
    return formatFileSize(Number(text));
  }
  return text;
}

function handleViewAttachment(row) {
  const target = row?.url || (row?.address ? `/preView?address=ipdoc${row.address}` : "");
  if (!target) {
    ElMessage.warning("暂无可查看的附件地址");
    return;
  }
  window.open(target);
}

function handleDownloadAttachment(row) {
  const target = row?.url || (row?.address ? `/ipdoc${row.address}` : "");
  if (!target) {
    ElMessage.warning("暂无可下载的附件地址");
    return;
  }
  const link = document.createElement("a");
  link.href = target;
  link.setAttribute("download", row.name || "附件");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getAttachmentIcon(row) {
  const name = `${row?.name || row?.address || ""}`.toLowerCase();
  if (name.endsWith(".pdf")) {
    return "mdi mdi-file-pdf-box";
  }
  if (name.endsWith(".doc") || name.endsWith(".docx")) {
    return "mdi mdi-file-word-box";
  }
  if (name.endsWith(".xls") || name.endsWith(".xlsx")) {
    return "mdi mdi-file-excel-box";
  }
  if (name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png")) {
    return "mdi mdi-file-image";
  }
  return "mdi mdi-file-document-outline";
}

function formatNowTime() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = `${now.getMonth() + 1}`.padStart(2, "0");
  const dd = `${now.getDate()}`.padStart(2, "0");
  const hh = `${now.getHours()}`.padStart(2, "0");
  const mi = `${now.getMinutes()}`.padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

</script>

<style scoped lang="scss">
.task-form-panel {
  padding: 8px 14px 12px;
  background: #f7f9fc;
}

.panel-header {
  margin-bottom: 12px;
  padding: 2px 2px 0;
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.panel-subtitle {
  margin-top: 2px;
  font-size: 13px;
  color: #909399;
}

.panel-close {
  flex: none;
  width: 32px;
  height: 32px;
  color: #606266;
  font-size: 18px;

  &:hover {
    color: #1f2937;
    background: #eef2f7;
  }
}

.task-form {
  .task-modules {
    border: none;

    :deep(.el-collapse) {
      border-top: none;
      border-bottom: none;
    }

    :deep(.el-collapse-item) {
      margin-bottom: 16px;
      border: 1px solid #edf0f5;
      border-radius: 8px;
      background: #ffffff;
      overflow: hidden;
      box-shadow: 0 8px 20px rgba(31, 41, 55, 0.04);
    }

    :deep(.el-collapse-item__header) {
      height: auto;
      min-height: 48px;
      padding: 0 16px;
      border-bottom: 1px solid #eef1f6;
      background: #fff;
      color: #1f2937;
      font-size: 16px;
      font-weight: 700;
      line-height: 1.4;
    }

    :deep(.el-collapse-item__wrap) {
      border-bottom: none;
    }

    :deep(.el-collapse-item__content) {
      padding: 18px 18px 20px;
    }
  }

  :deep(.el-form-item) {
    margin-bottom: 14px;
  }

  :deep(.el-form-item__label) {
    padding-bottom: 0;
    line-height: 38px;
    font-size: 14px;
    color: #606266;
  }

  :deep(.el-form-item__content) {
    min-height: 38px;
  }

  :deep(.el-input__wrapper),
  :deep(.el-textarea__inner),
  :deep(.el-select__wrapper) {
    border-radius: 6px;
    background: #fbfdff;
    box-shadow: 0 0 0 1px #dce3ee inset;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper) {
    min-height: 38px;
  }

  :deep(.el-input__inner),
  :deep(.el-select__placeholder),
  :deep(.el-date-editor .el-range-input) {
    font-size: 14px;
  }

  :deep(.el-textarea__inner) {
    min-height: 72px !important;
    padding-top: 8px;
    line-height: 1.55;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 22px;
    align-items: start;
  }
}

.module-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 10px;
}

.module-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.module-desc {
  font-size: 12px;
  color: #909399;
}

.case-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.instruction-field-grid {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  margin-bottom: 4px;
}

.assignment-deadline-grid,
.assignment-category-grid {
  grid-template-columns: minmax(0, 1fr);
  margin-bottom: 4px;
}

.case-no-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 74px;
  gap: 8px;
  width: 100%;
}

.place-select-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 10px;
  width: 100%;
}

.editable-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 18px 0 10px;
  color: #4b5563;
  font-size: 14px;
  font-weight: 600;

  :deep(.el-button) {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 600;
  }
}

.inline-card-list,
.infringer-card-list,
.attachment-card-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.inline-edit-card,
.attachment-card {
  background: #fbfcff;
  border: 1px solid #edf1f7;
  border-radius: 8px;
}

.inline-edit-card {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 32px;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
}

.inline-card-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: #2563eb;
  font-weight: 700;
  background: #eff6ff;
  border-radius: 50%;
}

.inline-card-fields {
  display: grid;
  gap: 10px;
}

.rights-fields,
.assignee-fields {
  grid-template-columns: minmax(180px, 280px) minmax(160px, 240px) 130px;
}

.infringer-fields {
  grid-template-columns: minmax(180px, 280px) minmax(260px, 1fr);
}

.soft-empty {
  padding: 14px 16px;
  color: #6b7280;
  font-size: 13px;
  background: #f8fafc;
  border: 1px dashed #cfd8e6;
  border-radius: 8px;
}

.icon-danger-button {
  min-width: 28px;
  padding: 0;
  font-size: 18px;
}

.edit-text-grid {
  margin-top: 2px;

  :deep(.el-textarea__inner) {
    max-width: 760px;
    min-height: 92px !important;
    background: #fbfdff;
  }
}

.instruction-upload {
  display: block;
  max-width: 720px;

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    width: 100%;
    padding: 20px 16px;
    background: #f8fbff;
    border: 1px dashed #9db7e7;
    border-radius: 8px;
  }
}

.upload-drop-content {
  color: #4b5563;
  text-align: center;

  i {
    color: #2563eb;
    font-size: 34px;
  }
}

.upload-title {
  margin-top: 6px;
  color: #1f2937;
  font-size: 14px;
  font-weight: 700;
}

.upload-desc {
  margin-top: 4px;
  color: #6b7280;
  font-size: 12px;
}

.attachment-card-list {
  margin-top: 10px;
}

.attachment-card {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  max-width: 760px;
  padding: 10px 12px;
}

.attachment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #2563eb;
  font-size: 22px;
  background: #eff6ff;
  border-radius: 6px;
}

.attachment-main {
  min-width: 0;
}

.attachment-name {
  overflow: hidden;
  color: #1f2937;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attachment-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 3px;
  color: #6b7280;
  font-size: 12px;
}

.attachment-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.upload-empty {
  max-width: 720px;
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

.span-2-item {
  grid-column: span 2;
}

.inline-meta-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: end;
}

.inline-meta-item {
  margin-bottom: 6px;
}

.stack-text-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0;
}

.full-width-item {
  margin-bottom: 0;
}

.single-line-switch {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px;
  min-height: 34px;
}

.switch-label {
  color: #606266;
  font-size: 14px;
}

.switch-form-item {
  :deep(.el-form-item__content) {
    align-items: center;
  }
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
  padding: 12px 0 0;
  border-top: 1px solid #ebeef5;
  background: #f7f9fc;
  position: sticky;
  bottom: 0;
  z-index: 2;
}

@media (max-width: 900px) {
  .task-form {
    .form-grid {
      grid-template-columns: 1fr;
    }
  }

  .case-grid,
  .instruction-field-grid,
  .place-select-group,
  .rights-fields,
  .assignee-fields,
  .infringer-fields {
    grid-template-columns: 1fr;
  }

  .text-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 640px) {
  .inline-meta-row {
    grid-template-columns: 1fr;
  }

  .span-2-item {
    grid-column: auto;
  }

  .attachment-card {
    grid-template-columns: 34px minmax(0, 1fr);
  }

  .attachment-actions {
    grid-column: 2;
    justify-content: flex-start;
  }
}
</style>
