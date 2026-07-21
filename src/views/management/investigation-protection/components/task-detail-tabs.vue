<template>
  <div class="task-detail-tabs" v-if="detail">
    <el-tabs v-model="currentTab">
      <el-tab-pane v-if="false" label="流程办理" name="workflow">
        <div class="info-section">
          <div class="section-title">当前办理节点</div>
          <el-descriptions :column="3" border class="compact-descriptions">
            <el-descriptions-item label="当前节点">{{ detail.processNode }}</el-descriptions-item>
            <el-descriptions-item label="任务状态">{{ detail.taskStatus }}</el-descriptions-item>
            <el-descriptions-item label="待处理角色">{{ currentApproval.role }}</el-descriptions-item>
            <el-descriptions-item label="下一步">{{ currentApproval.nextStep }}</el-descriptions-item>
            <el-descriptions-item label="节点说明" :span="3">
              {{ currentApproval.description }}
            </el-descriptions-item>
          </el-descriptions>
          <div class="action-tag-row" v-if="currentApproval.actions?.length">
            <span class="mini-label">可执行动作：</span>
            <el-tag
              v-for="item in currentApproval.actions"
              :key="item"
              size="small"
              effect="plain"
            >
              {{ item }}
            </el-tag>
          </div>
        </div>

        <div class="info-section" v-if="canDoTask && (detail.processNode === '分配任务' || detail.processNode === '接受任务')">
          <div class="section-title">节点办理</div>
          <template v-if="detail.processNode === '分配任务'">
            <el-form label-position="top" class="workflow-form">
              <div class="double-grid">
                <el-form-item label="工作类别子类">
                  <el-cascader
                    v-model="workflowForm.scoreTypeId"
                    :options="options.scoreTypeTree"
                    :props="scoreTypeCascaderProps"
                    :show-all-levels="true"
                    separator="/"
                    filterable
                      clearable
                      style="width: 100%"
                      placeholder="请选择工作类别子类"
                      placement="bottom-start"
                      popper-class="invest-score-type-popper"
                      @change="handleWorkflowScoreTypeChange"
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
                <el-form-item label="指定调查员">
                  <el-select
                    v-model="workflowForm.investigators"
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
              </div>
              <el-form-item label="任务要求细化" class="full-span-item">
                <el-input
                  v-model="workflowForm.refinedRequirement"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入任务要求细化"
                />
              </el-form-item>
              <div class="form-footer">
                <el-button type="primary" @click="submitWorkflowAction('assign_task')">提交分配</el-button>
              </div>
            </el-form>
          </template>
          <template v-else>
            <div class="inline-action-bar">
              <div class="approval-desc">当前任务已分配给调查员，调查员确认后进入执行中。</div>
              <el-button type="primary" @click="submitWorkflowAction('accept_task')">接受任务</el-button>
            </div>
          </template>
        </div>

        <div class="info-section" v-if="canDoTask && detail.processNode === '执行中'">
          <div class="section-title">执行办理</div>
          <el-form label-position="top" class="workflow-form">
            <template v-if="detail.taskStatus === '已搁置'">
              <el-form-item label="搁置原因">
                <el-input
                  v-model="workflowForm.pauseReason"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入搁置原因"
                />
              </el-form-item>
              <div class="form-footer form-footer-start">
                <el-button v-if="canHoldTask" type="success" @click="submitWorkflowAction('resume_task')">恢复任务</el-button>
              </div>
            </template>
            <template v-else>
              <div class="workflow-grid-2">
                <el-form-item label="概要">
                  <el-input
                    v-model="workflowForm.brief"
                    type="textarea"
                    :rows="5"
                    placeholder="请输入概要，限制1000字"
                  />
                </el-form-item>
                <el-form-item label="正式报告">
                  <el-input
                    v-model="workflowForm.formalReport"
                    type="textarea"
                    :rows="5"
                    placeholder="请输入正式报告说明"
                  />
                </el-form-item>
              </div>
              <div class="workflow-grid-3">
                <el-form-item label="附件名称（模拟）">
                  <el-input
                    v-model="workflowForm.attachmentName"
                    placeholder="例如：调查报告.docx"
                  />
                </el-form-item>
              </div>
              <div class="form-footer form-footer-start">
                <el-button @click="submitWorkflowAction('submit_brief')">提交概要</el-button>
                <el-button @click="submitWorkflowAction('submit_formal_report')">提交正式报告</el-button>
                <el-button v-if="canHoldTask" type="warning" @click="submitWorkflowAction('pause_task')">搁置任务</el-button>
                <el-button type="primary" @click="submitWorkflowAction('complete_task')">生成报告</el-button>
              </div>
            </template>
          </el-form>
        </div>

        <div class="info-section" v-if="canDoTask && detail.processNode === '质量评估'">
          <div class="section-title">质量评估</div>
          <el-form label-position="top" class="workflow-form">
            <div class="workflow-grid-3">
              <el-form-item label="满意度评价">
                <el-radio-group v-model="workflowForm.satisfaction">
                  <el-radio label="满意">满意</el-radio>
                  <el-radio label="不满意">不满意</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="确认办结">
                <el-switch v-model="workflowForm.confirmFinished" />
              </el-form-item>
            </div>
            <el-form-item label="评估备注" class="full-span-item">
              <el-input
                v-model="workflowForm.qualityRemark"
                type="textarea"
                :rows="4"
                placeholder="请输入评估备注"
              />
            </el-form-item>
            <div class="form-footer">
              <el-button type="primary" @click="submitWorkflowAction('quality_evaluate')">提交评估</el-button>
            </div>
          </el-form>
        </div>

        <div class="info-section" v-if="canDoTask && detail.processNode === '绩效调整'">
          <div class="section-title">绩效打分</div>
          <el-form label-position="top" class="workflow-form">
            <el-form-item label="调查员绩效分">
              <div class="editable-section-title score-editable-header">
                <span>调查员绩效分</span>
                <el-button type="primary" @click="addScoreAssigneeRow">
                  <i class="mdi mdi-plus-circle-outline"></i>
                  添加调查员
                </el-button>
              </div>
              <el-table :data="scoreAdjustAssigneeRows" border empty-text="暂无调查员">
                <el-table-column label="调查员" min-width="160">
                  <template #default="{ row }">
                    <el-select
                      v-if="isScoreAssigneeEditable(row)"
                      v-model="row.userId"
                      filterable
                      clearable
                      placeholder="调查员"
                      @change="handleBasicAssigneeChange(row)"
                    >
                      <el-option
                        v-for="user in investigatorOptions"
                        :key="user.userId || user.userName"
                        :label="user.userName || user.fullname || user.fullName || user.userIdStr || user.name || user.userId"
                        :value="user.userId"
                      />
                    </el-select>
                    <span v-else>{{ row.userName || row.name || "-" }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="所属承办组" min-width="160">
                  <template #default="{ row }">
                    <el-select
                      v-if="isScoreAssigneeEditable(row)"
                      v-model="row.workGroupId"
                      filterable
                      clearable
                      placeholder="所属承办组"
                      @change="handleBasicAssigneeWorkGroupChange(row)"
                    >
                      <el-option
                        v-for="group in workGroupOptions"
                        :key="group.workGroupId || group.workGroupName"
                        :label="group.workGroupName"
                        :value="group.workGroupId"
                      />
                    </el-select>
                    <span v-else>{{ row.workGroupName || "-" }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="绩效分" min-width="140">
                  <template #default="{ row }">
                    <el-input-number
                      v-model="row.assigneeScore"
                      :min="0"
                      :max="100"
                      :step="1"
                      controls-position="right"
                      @change="syncScoreAssigneeValue(row)"
                    />
                  </template>
                </el-table-column>
                <el-table-column label="加入日期" min-width="150">
                  <template #default="{ row }">
                    <el-date-picker
                      v-if="isScoreAssigneeEditable(row)"
                      v-model="row.addDate"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="加入日期"
                      style="width: 100%"
                    />
                    <span v-else>{{ row.addDate || "-" }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="90">
                  <template #default="{ row }">
                    <el-button
                      v-if="isScoreAssigneeEditable(row)"
                      type="danger"
                      link
                      @click="removeScoreAssigneeRow(row)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
            <el-form-item label="调整理由" class="full-span-item">
              <el-input
                v-model="basicEditForm.adjustReason"
                type="textarea"
                :rows="4"
                placeholder="请输入调整理由"
              />
            </el-form-item>
            <div class="form-footer">
              <el-button type="primary" @click="handleExternalAction('adjust_score')">提交绩效调整</el-button>
            </div>
          </el-form>
        </div>

        <div class="info-section" v-if="canDoTask && detail.processNode === '绩效审核'">
          <div class="section-title">绩效审核</div>
          <el-form label-position="top" class="workflow-form">
            <el-form-item label="审核意见">
              <el-input
                v-model="workflowForm.auditRemark"
                type="textarea"
                :rows="4"
                placeholder="请输入审核意见"
              />
            </el-form-item>
            <div class="form-footer form-footer-start">
              <el-button type="warning" @click="submitWorkflowAction('audit_score', 'reject')">退回调整</el-button>
              <el-button type="primary" @click="submitWorkflowAction('audit_score', 'approve')">审核通过</el-button>
            </div>
          </el-form>
        </div>

        <div class="info-section" v-if="detail.processNode === '已结案'">
          <div class="section-title">流程结果</div>
          <el-result icon="success" title="流程已结案" sub-title="调查保护任务已完成全部审批流转。" />
        </div>
      </el-tab-pane>
      <el-tab-pane label="基本信息" name="basic">
        <el-collapse v-model="basicActiveModules" class="basic-detail-page">
          <el-collapse-item name="overview">
            <template #title>
              <div class="collapse-title">
                <span>任务概览</span>
                <em>{{ detail.caseName || "调查保护任务" }}</em>
              </div>
            </template>
            <div class="view-overview-grid">
              <div class="view-overview-card task-no">
                <span>任务编号</span>
                <strong>{{ detail.invtNo || "-" }}</strong>
              </div>
              <div class="view-overview-card">
                <span>任务状态</span>
                <el-tag :type="getStatusTagType(detail.taskStatus)" effect="light">
                  {{ detail.taskStatus || "-" }}
                </el-tag>
              </div>
              <div class="view-overview-card">
                <span>流程状态</span>
                <el-tag :type="getStatusTagType(detail.processNode)" effect="light">
                  {{ detail.processNode || "-" }}
                </el-tag>
              </div>
              <div class="view-overview-card">
                <span>评分状态</span>
                <el-tag :type="getScoreStatusTagType(detail.score?.scoreStatus)" effect="plain">
                  {{ detail.score?.scoreStatus || "-" }}
                </el-tag>
              </div>
            </div>
          </el-collapse-item>

          <el-collapse-item title="案件信息" name="case">
            <template v-if="editMode && canEditBasicInfo">
              <el-form label-width="110px" class="basic-edit-form">
                <div class="form-grid case-grid">
                  <el-form-item label="案件文号">
                    <div class="case-no-field">
                      <el-input
                        v-model="basicEditForm.agentNum"
                        placeholder="请输入案件文号，回车查询"
                        @keyup.enter="handleBasicQueryCaseInfo"
                      />
                      <el-button :loading="caseQueryLoading" @click="handleBasicQueryCaseInfo">查询</el-button>
                    </div>
                  </el-form-item>
                  <el-form-item label="案件名称">
                    <el-input v-model="basicEditForm.caseName" placeholder="请输入案件名称" />
                  </el-form-item>
                  <el-form-item label="客户">
                    <el-input v-model="basicEditForm.customer" placeholder="请输入客户名称" />
                  </el-form-item>
                  <el-form-item label="客户组">
                    <el-input v-model="basicEditForm.customerGroup" placeholder="请输入客户组" />
                  </el-form-item>
                  <el-form-item label="权利类型">
                    <el-select v-model="basicEditForm.rightType" placeholder="请选择权利类型">
                      <el-option
                        v-for="item in options.rightTypeList"
                        :key="item"
                        :label="item"
                        :value="item"
                      />
                    </el-select>
                  </el-form-item>
                </div>
              </el-form>

              <div class="editable-section-title">
                <span>权利信息</span>
                <el-button type="primary" @click="addBasicRightRow">
                  <i class="mdi mdi-plus-circle-outline"></i>
                  添加权利
                </el-button>
              </div>
              <div class="inline-card-list">
                <div
                  v-for="(item, index) in basicEditForm.rightsInfo"
                  :key="index"
                  class="inline-edit-card right-card"
                >
                  <div class="inline-card-index">{{ index + 1 }}</div>
                  <div class="inline-card-fields rights-fields">
                    <el-input v-model="item.name" placeholder="权利名称" />
                    <el-input v-model="item.number" placeholder="权利号" />
                    <el-input v-model="item.className" placeholder="商标类别" />
                  </div>
                  <el-button type="danger" link class="icon-danger-button" @click="removeBasicRightRow(index)">
                    <i class="mdi mdi-delete-outline"></i>
                  </el-button>
                </div>
                <div v-if="!basicEditForm.rightsInfo.length" class="soft-empty">
                  暂无权利信息，点击“添加权利”补充。
                </div>
              </div>
            </template>
            <template v-else>
              <div class="view-field-grid">
                <div class="view-field-item">
                  <span>案件文号</span>
                  <strong>{{ detail.agentNum || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>案件名称</span>
                  <strong>{{ detail.caseName || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>客户</span>
                  <strong>{{ detail.customer || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>客户组</span>
                  <strong>{{ detail.customerGroup || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>权利类型</span>
                  <strong>{{ detail.rightType || "-" }}</strong>
                </div>
              </div>

              <div class="sub-section-title">权利信息</div>
              <el-table :data="detail.rightsInfo || []" size="small" class="compact-business-table" empty-text="暂无权利信息">
                <el-table-column prop="name" label="权利名称" min-width="120" show-overflow-tooltip />
                <el-table-column prop="number" label="权利号" min-width="120" show-overflow-tooltip />
                <el-table-column prop="className" label="商标类别" width="100" show-overflow-tooltip />
              </el-table>
            </template>
          </el-collapse-item>

          <el-collapse-item title="指令信息" name="instruction">
            <template v-if="editMode && canEditBasicInfo">
              <el-form label-width="110px" class="basic-edit-form">
                <div class="form-grid instruction-field-grid">
                  <el-form-item label="案发地" class="place-form-item">
                    <div class="place-select-group">
                      <el-select
                        v-model="basicEditForm.province"
                        filterable
                        clearable
                        placeholder="请选择省份"
                        @change="handleBasicProvinceChange"
                      >
                        <el-option
                          v-for="item in options.provinceList"
                          :key="item"
                          :label="item"
                          :value="item"
                        />
                      </el-select>
                      <el-select
                        v-model="basicEditForm.city"
                        filterable
                        clearable
                        :loading="cityLoading"
                        :disabled="!basicEditForm.province"
                        :placeholder="basicEditForm.province ? '请选择城市' : '请先选择省份'"
                        @change="handleBasicCityChange"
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
                  <el-form-item label="案件来源">
                    <el-select v-model="basicEditForm.source" placeholder="请选择案件来源">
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
                  <el-form-item label="任务时限">
                    <el-date-picker
                      v-model="basicEditForm.deadline"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="请选择任务时限"
                      style="width: 100%"
                      @change="handleBasicDeadlineChange"
                      @clear="handleBasicDeadlineClear"
                    />
                  </el-form-item>
                  <el-form-item label="是否特殊案件" class="switch-form-item">
                    <el-switch
                      v-model="basicEditForm.specialCase"
                      active-text="是"
                      inactive-text="否"
                      inline-prompt
                    />
                  </el-form-item>
                </div>
                <div class="form-grid instruction-field-grid">
                  <el-form-item label="下达日期">
                    <el-date-picker
                      v-model="basicEditForm.assignedDate"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="请选择下达日期"
                      style="width: 100%"
                    />
                  </el-form-item>
                  <el-form-item label="下达人">
                    <el-input v-model="basicEditForm.assignedBy" disabled placeholder="下达人" />
                  </el-form-item>
                </div>
                <div class="stack-text-grid edit-text-grid">
                  <el-form-item label="案件背景信息">
                    <el-input
                      v-model="basicEditForm.background"
                      type="textarea"
                      :rows="2"
                      placeholder="请输入案件背景信息"
                    />
                  </el-form-item>
                  <el-form-item label="工作要求">
                    <el-input
                      v-model="basicEditForm.requirement"
                      type="textarea"
                      :rows="2"
                      placeholder="请输入工作要求"
                    />
                  </el-form-item>
                </div>
              </el-form>

              <div class="editable-section-title">
                <span>侵权人</span>
                <el-button type="primary" @click="addBasicInfringerRow">
                  <i class="mdi mdi-plus-circle-outline"></i>
                  添加侵权人
                </el-button>
              </div>
              <div class="infringer-card-list">
                <div
                  v-for="(item, index) in basicEditForm.infringers"
                  :key="index"
                  class="inline-edit-card infringer-inline-card"
                >
                  <div class="inline-card-index">{{ index + 1 }}</div>
                  <div class="inline-card-fields infringer-fields">
                    <el-input v-model="item.name" placeholder="侵权人名称" />
                    <el-input v-model="item.address" placeholder="侵权人地址" />
                  </div>
                  <el-button type="danger" link class="icon-danger-button" @click="removeBasicInfringerRow(index)">
                    <i class="mdi mdi-delete-outline"></i>
                  </el-button>
                </div>
                <div v-if="!basicEditForm.infringers.length" class="soft-empty">
                  暂无侵权人信息，点击“添加侵权人”补充。
                </div>
              </div>

              <el-upload
                v-if="canEditBasicInfo"
                drag
                :auto-upload="false"
                :show-file-list="false"
                multiple
                class="instruction-upload"
                @change="handleBasicAttachmentChange"
              >
                <div class="upload-drop-content">
                  <i class="mdi mdi-cloud-upload-outline"></i>
                  <div class="upload-title">点击或拖拽文件到此处上传</div>
                  <div class="upload-desc">支持拖入多个文件，单个文件大小不超200MB</div>
                </div>
              </el-upload>
            </template>
            <template v-else>
              <div class="view-field-grid">
                <div class="view-field-item">
                  <span>案发地</span>
                  <strong>{{ [detail.province, detail.city].filter(Boolean).join(" / ") || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>案件来源</span>
                  <strong>{{ detail.source || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>任务时限</span>
                  <strong>{{ detail.deadline || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>是否特殊案件</span>
                  <el-tag
                    :type="detail.specialCase ? 'danger' : 'info'"
                    :effect="detail.specialCase ? 'dark' : 'plain'"
                    :class="['special-case-tag', { 'is-normal': !detail.specialCase }]"
                  >
                    <i v-if="detail.specialCase" class="mdi mdi-alert-circle-outline"></i>
                    {{ detail.specialCase ? "是" : "否" }}
                  </el-tag>
                </div>
                <div class="view-field-item">
                  <span>下达日期</span>
                  <strong>{{ detail.assignedDate || "-" }}</strong>
                </div>
                <div class="view-field-item">
                  <span>下达人</span>
                  <strong>{{ detail.assignedBy || "-" }}</strong>
                </div>
              </div>

              <div class="text-panel-grid">
                <div class="text-panel">
                  <div class="text-title">案件背景信息</div>
                  <p>{{ detail.background || "-" }}</p>
                </div>
                <div class="text-panel">
                  <div class="text-title">工作要求</div>
                  <p>{{ detail.requirement || "-" }}</p>
                </div>
              </div>

              <div class="sub-section-title">侵权人</div>
              <el-table :data="detail.infringers || []" size="small" class="compact-business-table" empty-text="暂无侵权人">
                <el-table-column prop="name" label="名称" min-width="120" show-overflow-tooltip />
                <el-table-column prop="address" label="地址" min-width="180" show-overflow-tooltip />
              </el-table>
            </template>

            <div class="sub-section-title">附件</div>
            <div
              v-if="attachmentList?.length"
              :class="editMode ? 'attachment-card-list' : 'attachment-list'"
            >
              <div
                v-for="(item, index) in attachmentList || []"
                :key="item.uid || item.materialId || item.address || index"
                :class="editMode ? 'attachment-card' : 'view-attachment-card'"
              >
                <div class="attachment-icon">
                  <i :class="['attachment-file-icon', getAttachmentIcon(item), getAttachmentIconColorClass(item)]"></i>
                </div>
                <div
                  :class="['attachment-main', { 'is-clickable': !isWordAttachment(item) }]"
                  @click="handleAttachmentInfoClick(item)"
                >
                  <div
                    :class="['attachment-name', { 'is-clickable': isWordAttachment(item) }]"
                    @click.stop="handleAttachmentNameClick(item)"
                  >
                    {{ item.name || "附件" }}
                  </div>
                  <div class="attachment-meta">
                    <span>{{ item.uploadTime || "-" }}</span>
                    <span>{{ item.creater || item.uploadUser || "-" }}</span>
                    <span>{{ item.fileSize || "-" }}</span>
                  </div>
                </div>
                <div class="attachment-actions">
                  <el-button type="primary" link @click="handleViewAttachment(item)">查看</el-button>
                  <el-button type="primary" link @click="handleDownloadAttachment(item)">下载</el-button>
                  <el-button
                    v-if="editMode && canEditBasicInfo"
                    type="danger"
                    link
                    class="icon-danger-button"
                    @click="removeBasicAttachment(index)"
                  >
                    <i class="mdi mdi-delete-outline"></i>
                  </el-button>
                </div>
              </div>
            </div>
            <div v-else-if="editMode && canEditBasicInfo" class="soft-empty upload-empty">
              暂无附件，拖拽文件到上传区或点击上传。
            </div>
            <el-empty v-else description="暂无附件" :image-size="64" />
          </el-collapse-item>

          <el-collapse-item title="任务分配" name="requirement">
            <template v-if="editMode && canEditAssignInfo">
              <el-form label-width="110px" class="basic-edit-form">
                <div class="form-grid case-grid">
                  <el-form-item label="工作类别">
                    <el-cascader
                      v-model="basicEditForm.scoreTypeId"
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
                      @change="handleBasicScoreTypeChange"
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
              </el-form>
              <el-form label-width="110px" class="basic-edit-form edit-block-form">
                <el-form-item label="任务要求细化">
                  <el-input
                    v-model="basicEditForm.refinedRequirement"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入任务要求细化"
                  />
                </el-form-item>
              </el-form>
              <div class="editable-section-title">
                <span>调查员</span>
                <el-button type="primary" @click="addBasicAssigneeRow">
                  <i class="mdi mdi-plus-circle-outline"></i>
                  添加调查员
                </el-button>
              </div>
              <div class="inline-card-list">
                <div
                  v-for="(item, index) in basicEditForm.assigneeList"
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
                      @change="handleBasicAssigneeChange(item)"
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
                      @change="handleBasicAssigneeWorkGroupChange(item)"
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
                  <el-button type="danger" link class="icon-danger-button" @click="removeBasicAssigneeRow(index)">
                    <i class="mdi mdi-delete-outline"></i>
                  </el-button>
                </div>
                <div v-if="!basicEditForm.assigneeList.length" class="soft-empty">
                  暂无调查员，点击“添加调查员”补充。
                </div>
              </div>
            </template>
            <template v-else>
              <div class="view-field-grid single-line">
                <div class="view-field-item">
                  <span>工作类别</span>
                  <strong>{{ detailWorkCategoryLabel }}</strong>
                </div>
              </div>
              <div class="text-panel task-requirement-panel">
                <div class="text-title">任务要求细化</div>
                <p>{{ detail.refinedRequirement || "-" }}</p>
              </div>
              <div class="sub-section-title">调查员</div>
              <el-table :data="detail.assigneeList || []" size="small" class="compact-business-table" empty-text="暂无调查员">
                <el-table-column prop="name" label="调查员" min-width="110" show-overflow-tooltip />
                <el-table-column prop="workGroupName" label="所属承办组" min-width="140" show-overflow-tooltip />
                <el-table-column prop="addDate" label="加入日期" width="150" show-overflow-tooltip />
              </el-table>
            </template>
          </el-collapse-item>

          <el-collapse-item v-if="false" name="report">
            <template #title>
              <div class="collapse-title collapse-title-action">
                <span>任务报告</span>
              </div>
            </template>
            <template v-if="editMode">
              <el-form label-width="110px" class="basic-edit-form edit-block-form">
                <el-form-item label="概要">
                  <el-input
                    v-model="basicEditForm.summary"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入概要"
                  />
                </el-form-item>
              </el-form>
            </template>
            <template v-else>
              <div class="text-panel">
                <div class="text-title">概要</div>
                <p>{{ detail.reports?.brief || detail.summary || "暂无概要内容" }}</p>
              </div>
            </template>
            <div v-if="canEditReportInfo" class="collapse-extra-action report-action">
              <el-button type="primary" plain @click="openReportGenerateDialog">
                编辑正式报告
              </el-button>
            </div>
          </el-collapse-item>
        </el-collapse>

        <el-dialog
          v-model="reportGenerateVisible"
          title="正式报告"
          width="760px"
          destroy-on-close
        >
          <div class="report-generate-dialog">
            <div class="report-dialog-meta">
              <span>{{ detail.invtNo || "-" }}</span>
              <span>{{ detail.agentNum || "-" }}</span>
              <span>{{ detail.caseName || "-" }}</span>
            </div>
            <el-input
              type="textarea"
              :rows="10"
              model-value=""
              placeholder="正式报告生成相关内容区域预留，后续接入模板生成接口。"
            />
          </div>
          <template #footer>
            <el-button @click="reportGenerateVisible = false">取消</el-button>
            <el-button type="primary" @click="confirmGenerateReport">确认</el-button>
          </template>
        </el-dialog>

        <el-dialog
          v-model="flowAssignDialogVisible"
          title="任务分配"
          width="760px"
          append-to-body
          destroy-on-close
        >
          <el-form label-width="110px" class="basic-edit-form flow-dialog-form">
            <el-form-item label="任务时限" class="flow-dialog-deadline">
              <el-date-picker
                v-model="basicEditForm.deadline"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择任务时限"
                style="width: 100%"
                @change="handleBasicDeadlineChange"
                @clear="handleBasicDeadlineClear"
              />
            </el-form-item>
            <el-form-item label="工作类别">
              <el-cascader
                v-model="basicEditForm.scoreTypeId"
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
                @change="handleBasicScoreTypeChange"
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
            <el-form-item label="任务要求细化">
              <el-input
                v-model="basicEditForm.refinedRequirement"
                type="textarea"
                :rows="3"
                placeholder="请输入任务要求细化"
              />
            </el-form-item>
            <div class="editable-section-title flow-dialog-subtitle">
              <span>调查员</span>
              <el-button type="primary" @click="addBasicAssigneeRow">
                <i class="mdi mdi-plus-circle-outline"></i>
                添加调查员
              </el-button>
            </div>
            <el-table
              :data="basicEditForm.assigneeList"
              border
              class="flow-assignee-table"
              empty-text="暂无调查员"
            >
              <el-table-column type="index" label="序号" width="64" align="center" />
              <el-table-column label="调查员" min-width="180">
                <template #default="{ row }">
                  <el-select
                    v-model="row.userId"
                    filterable
                    clearable
                    placeholder="调查员"
                    @change="handleBasicAssigneeChange(row)"
                  >
                    <el-option
                      v-for="user in investigatorOptions"
                      :key="user.userId || user.userName"
                      :label="user.userName || user.fullname || user.fullName || user.userIdStr || user.name || user.userId"
                      :value="user.userId"
                    />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="所属承办组" min-width="180">
                <template #default="{ row }">
                  <el-select
                    v-model="row.workGroupId"
                    filterable
                    clearable
                    placeholder="所属承办组"
                    @change="handleBasicAssigneeWorkGroupChange(row)"
                  >
                    <el-option
                      v-for="group in workGroupOptions"
                      :key="group.workGroupId || group.workGroupName"
                      :label="group.workGroupName"
                      :value="group.workGroupId"
                    />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="加入日期" width="170">
                <template #default="{ row }">
                  <el-date-picker
                    v-model="row.addDate"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="加入日期"
                    style="width: 100%"
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" align="center">
                <template #default="{ $index }">
                  <el-button type="danger" link class="icon-danger-button" @click="removeBasicAssigneeRow($index)">
                    <i class="mdi mdi-delete-outline"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form>
          <template #footer>
            <el-button @click="flowAssignDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitFlowAssign">分配</el-button>
          </template>
        </el-dialog>

        <el-dialog
          v-model="flowEvaluateDialogVisible"
          title="客户满意度评价"
          width="620px"
          append-to-body
          destroy-on-close
        >
          <el-form label-width="110px" class="basic-edit-form flow-dialog-form">
            <el-form-item label="满意度评价">
              <el-radio-group v-model="workflowForm.satisfaction">
                <el-radio label="满意">满意</el-radio>
                <el-radio label="不满意">不满意</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="评价备注">
              <el-input
                v-model="workflowForm.qualityRemark"
                type="textarea"
                :rows="4"
                placeholder="请输入评价备注"
              />
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="flowEvaluateDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitFlowEvaluate">提交</el-button>
          </template>
        </el-dialog>
      </el-tab-pane>

      <el-tab-pane label="流程进展" name="flow">
        <div v-loading="flowRecordLoading">
          <div class="info-section flow-progress-section">
            <div class="section-title">流程进展</div>
            <div class="flow-step-bar">
              <div
                v-for="(item, index) in flowStepItems"
                :key="item.name"
                class="flow-step-item"
                :class="`is-${item.status}`"
              >
                <div class="flow-step-line" v-if="index > 0"></div>
                <div class="flow-step-node">
                  <i v-if="item.status === 'completed'" class="mdi mdi-check"></i>
                  <span v-else>{{ index + 1 }}</span>
                </div>
                <div class="flow-step-name">{{ item.name }}</div>
                <div class="flow-step-extra">
                  <template v-if="item.status === 'current'">
                    当前节点
                  </template>
                  <template v-else-if="item.time">
                    {{ formatStepTime(item.time) }}
                  </template>
                </div>
              </div>
            </div>
          </div>
          <div class="info-section flow-todo-section" v-if="currentTodo">
            <div class="section-title">当前待办</div>
            <div class="todo-highlight-card">
              <div class="todo-icon">
                <i class="mdi mdi-account-multiple"></i>
              </div>
              <div class="todo-main">
                <div class="todo-label">待办事项</div>
                <div class="todo-title">{{ currentTodo.taskName }}</div>
                <div class="todo-desc">{{ currentTodo.description }}</div>
              </div>
              <div class="todo-meta">
                <span>当前任务人</span>
                <strong>{{ currentTodo.user }}</strong>
              </div>
              <div class="todo-meta todo-limit">
                <span>剩余处理时限</span>
                <strong>{{ currentTodo.remainingTime }}</strong>
                <em v-if="currentTodo.deadline">预计 {{ currentTodo.deadline }} 前处理</em>
              </div>
              <div v-if="canDoTask" class="todo-actions">
                <el-button type="primary" @click="handleFlowTodoAction('handle')">立即处理</el-button>
                <el-button @click="handleFlowTodoAction('transfer')">转交任务</el-button>
              </div>
            </div>
          </div>
          <div class="info-section">
            <div class="section-title">流程记录</div>
            <el-table
              v-if="flowTimeline.length"
              :data="flowTimeline"
              border
              class="flow-record-table"
            >
              <el-table-column label="节点" min-width="180">
                <template #default="{ row }">
                  <div class="record-node-cell">
                    <span class="record-dot" :class="`is-${row.status}`"></span>
                    <strong>{{ row.title }}</strong>
                    <el-tag v-if="row.isCurrent" size="small" type="primary" effect="light">
                      当前节点
                    </el-tag>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="user" label="操作人" min-width="140" show-overflow-tooltip />
              <el-table-column prop="time" label="操作时间" min-width="180" />
              <el-table-column label="流程状态" min-width="130">
                <template #default="{ row }">
                  <el-tag
                    :type="row.status === 'completed' ? 'success' : 'warning'"
                    effect="light"
                  >
                    {{ row.statusText }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="desc" label="说明" min-width="260" show-overflow-tooltip />
            </el-table>
            <el-empty v-else description="暂无流程记录" :image-size="64" />
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="时限与提醒" name="limit">
        <div class="limit-remind-layout">
          <div class="limit-remind-panel report-panel">
            <div class="limit-remind-panel-header">
              <div class="report-panel-title limit-remind-title">时限</div>
            </div>
            <div class="limit-remind-table-wrap">
              <el-table :data="limitSummaryRows" border class="report-attachment-table limit-remind-table" empty-text="暂无时限信息">
                <el-table-column prop="limitType" label="时限类型" min-width="120" show-overflow-tooltip />
                <el-table-column prop="limitUser" label="时限员工" min-width="120" show-overflow-tooltip />
                <el-table-column prop="baseDate" label="基准日期" min-width="120" show-overflow-tooltip />
                <el-table-column prop="deadline" label="绝限日期" min-width="120" show-overflow-tooltip />
                <el-table-column prop="status" label="时限状态" min-width="100" show-overflow-tooltip />
                <el-table-column prop="content" label="时限内容" min-width="220" show-overflow-tooltip />
                <el-table-column prop="planName" label="提醒计划" min-width="160" show-overflow-tooltip />
                <el-table-column label="操作" width="140" fixed="right">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="handleViewLimit(row)">查看</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class="limit-remind-panel remind-panel report-panel">
            <div class="limit-remind-panel-header remind-panel-header">
              <div class="report-panel-title limit-remind-title">提醒</div>
            </div>
            <div class="limit-remind-table-wrap">
              <el-table :data="remindTableRows" border class="report-attachment-table limit-remind-table remind-table" empty-text="暂无提醒信息">
                <el-table-column label="提醒类型" min-width="210">
                  <template #default="{ row }">
                    <div class="remind-type-cell">
                      <div :class="['remind-type-icon', `is-${row.typeTheme}`]">
                        <i class="mdi mdi-bell-ring-outline"></i>
                      </div>
                      <div class="remind-type-content">
                        <span>{{ row.remindType }}</span>
                      </div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="提醒日期" min-width="130">
                  <template #default="{ row }">
                    <div class="remind-date-cell">
                      <span>{{ row.remindDateText.date }}</span>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="反馈内容" min-width="320">
                  <template #default="{ row }">
                    <div v-if="row.feedbackContent" class="remind-feedback-text">{{ row.feedbackContent }}</div>
                    <span v-else class="remind-empty-text">-</span>
                  </template>
                </el-table-column>
                <el-table-column prop="feedbackUser" label="反馈人" min-width="100" />
                <el-table-column label="反馈时间" min-width="150">
                  <template #default="{ row }">
                    <div class="remind-date-cell">
                      <span>{{ row.feedbackTimeText.date }}</span>
                      <em>{{ row.feedbackTimeText.time }}</em>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="110" fixed="right">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      link
                      class="remind-link-button"
                      @click="openRemindFeedbackDialog(row)"
                    >
                      {{ row.feedbackContent ? "修改" : "去反馈" }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-dialog
        v-model="remindFeedbackDialogVisible"
        title="反馈提醒"
        width="560px"
        append-to-body
      >
        <div class="remind-dialog-meta">
          <div><span>提醒类型：</span>{{ activeRemindRow?.remindType || "-" }}</div>
          <div><span>提醒日期：</span>{{ activeRemindRow?.remindDateText?.date || "-" }}</div>
        </div>
        <el-input
          v-model="remindFeedbackForm"
          type="textarea"
          :rows="5"
          maxlength="500"
          show-word-limit
          placeholder="请输入反馈内容"
        />
        <template #footer>
          <el-button @click="remindFeedbackDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitRemindFeedback">确定</el-button>
        </template>
      </el-dialog>

      <el-tab-pane label="报告与附件" name="report">
        <div class="report-page">
          <div class="info-section report-panel">
            <div class="report-panel-title">
              <i class="mdi mdi-text-box-outline"></i>
              <span>概要</span>
            </div>
            <p v-if="editMode && canEditReportInfo" class="report-panel-tip">
              请对本次调查的主要发现、结论及建议进行简要说明（最多2000字）
            </p>
            <el-input
              v-if="editMode && canEditReportInfo"
              v-model="basicEditForm.summary"
              type="textarea"
              :rows="9"
              maxlength="2000"
              show-word-limit
              placeholder="请输入报告概要..."
              class="report-summary-input"
            />
            <div v-else class="report-summary-text">
              <p>{{ detail.summary || "暂无概要内容" }}</p>
              <span class="report-summary-count">共 {{ (detail.summary || "").length }} 字</span>
            </div>
          </div>

          <div class="info-section report-panel">
            <div class="report-panel-title">
              <i class="mdi mdi-paperclip"></i>
              <span>调查报告</span>
              <em>（共 {{ reportAttachmentStats.count }} 个，{{ reportAttachmentStats.sizeText }}）</em>
            </div>
            <el-upload
              v-if="editMode && canEditReportInfo"
              class="upload-box report-upload"
              drag
              action=""
              :auto-upload="false"
              :show-file-list="false"
              :on-change="handleReportAttachmentChange"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.zip,.rar,.txt"
            >
              <i class="mdi mdi-cloud-upload-outline upload-icon"></i>
              <div class="upload-text">点击或拖拽文件到区域上传</div>
              <div class="upload-desc">支持 PDF、Word、Excel、图片等格式，单个文件大小不超过 200MB</div>
            </el-upload>
            <el-table :data="reportAttachmentRows" border class="report-attachment-table" empty-text="暂无附件">
              <el-table-column label="文件名称" min-width="260" show-overflow-tooltip>
                <template #default="{ row }">
                  <div class="report-file-name-cell">
                    <i :class="[getAttachmentIcon(row), getAttachmentIconColorClass(row)]"></i>
                    <span>{{ row.name || "-" }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="type" label="文件类型" width="110" show-overflow-tooltip />
              <el-table-column prop="fileSize" label="大小" width="110" show-overflow-tooltip />
              <el-table-column prop="uploadUser" label="上传人" width="110" show-overflow-tooltip />
              <el-table-column prop="uploadTime" label="上传时间" min-width="160" />
              <el-table-column label="操作" width="170" fixed="right">
                <template #default="{ row, $index }">
                  <el-button type="primary" link @click="handleViewAttachment(row)">预览</el-button>
                  <el-button type="primary" link @click="handleDownloadAttachment(row)">下载</el-button>
                  <el-button
                    v-if="editMode && canEditReportInfo"
                    type="danger"
                    link
                    @click="removeReportAttachment($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane v-if="canViewScoreTab" label="绩效评分" name="score">
        <div class="info-section">
          <div class="section-title">客户组满意度</div>
          <el-descriptions :column="1" border class="score-summary">
            <el-descriptions-item label="满意度评价">
              <el-radio-group
                v-if="editMode && canEditSatisfactionInfo"
                v-model="basicEditForm.satisfaction"
              >
                <el-radio label="满意">满意</el-radio>
                <el-radio label="不满意">不满意</el-radio>
              </el-radio-group>
              <el-tag v-else :type="detail.satisfaction === '不满意' ? 'danger' : 'success'" effect="light">
                {{ detail.satisfaction || "-" }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="评价备注">
              <el-input
                v-if="editMode && canEditSatisfactionInfo"
                type="textarea"
                :rows="3"
                v-model="basicEditForm.qualityRemark"
                placeholder="请输入评价备注"
              />
              <el-input
                v-else
                type="textarea"
                :rows="3"
                :model-value="detail.qualityRemark || '-'"
                disabled
              />
            </el-descriptions-item>
          </el-descriptions>
        </div>
        <div class="info-section">
          <div class="section-title section-title-with-action">
            <span>人员绩效</span>
            <el-button
              v-if="editMode && canEditScoreInfo"
              type="primary"
              @click="addScoreAssigneeRow"
            >
              <i class="mdi mdi-plus-circle-outline"></i>
              添加调查员
            </el-button>
          </div>
          <el-descriptions :column="2" border class="score-summary">
            <el-descriptions-item label="基础分">
              {{ detail.score?.baseScore ?? detail.baseScore ?? "-" }}
            </el-descriptions-item>
            <el-descriptions-item label="附加分">
              {{ detail.score?.extraScore ?? 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="自动分">
              {{ detail.score?.autoScore ?? "-" }}
            </el-descriptions-item>
            <el-descriptions-item label="最终绩效分">
              {{ editMode && canEditScoreInfo ? editScoreFinalScore : (detail.score?.finalScore ?? detail.performanceScore ?? "-") }}
            </el-descriptions-item>
          </el-descriptions>
          <el-table :data="performanceAssigneeRows" border empty-text="暂无调查员" class="section-table">
            <el-table-column label="调查员" min-width="140" show-overflow-tooltip>
              <template #default="{ row }">
                <el-select
                  v-if="editMode && canEditScoreInfo && isScoreAssigneeEditable(row)"
                  v-model="row.userId"
                  filterable
                  clearable
                  placeholder="调查员"
                  @change="handleBasicAssigneeChange(row)"
                >
                  <el-option
                    v-for="user in investigatorOptions"
                    :key="user.userId || user.userName"
                    :label="user.userName || user.fullname || user.fullName || user.userIdStr || user.name || user.userId"
                    :value="user.userId"
                  />
                </el-select>
                <span v-else>{{ row.userName || row.name || "-" }}</span>
              </template>
            </el-table-column>
            <el-table-column label="所属承办组" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <el-select
                  v-if="editMode && canEditScoreInfo && isScoreAssigneeEditable(row)"
                  v-model="row.workGroupId"
                  filterable
                  clearable
                  placeholder="所属承办组"
                  @change="handleBasicAssigneeWorkGroupChange(row)"
                >
                  <el-option
                    v-for="group in workGroupOptions"
                    :key="group.workGroupId || group.workGroupName"
                    :label="group.workGroupName"
                    :value="group.workGroupId"
                  />
                </el-select>
                <span v-else>{{ row.workGroupName || "-" }}</span>
              </template>
            </el-table-column>
            <el-table-column label="绩效分" min-width="140">
              <template #default="{ row }">
                <el-input-number
                  v-if="editMode && canEditScoreInfo"
                  v-model="row.assigneeScore"
                  :min="0"
                  :max="100"
                  :step="1"
                  controls-position="right"
                  @change="syncScoreAssigneeValue(row)"
                />
                <span v-else>{{ row.score ?? row.assigneeScore ?? "-" }}</span>
              </template>
            </el-table-column>
            <el-table-column label="加入日期" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">
                <el-date-picker
                  v-if="editMode && canEditScoreInfo && isScoreAssigneeEditable(row)"
                  v-model="row.addDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="加入日期"
                  style="width: 100%"
                />
                <span v-else>{{ row.addDate || "-" }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="editMode && canEditScoreInfo" label="操作" width="90">
              <template #default="{ row }">
                <el-button v-if="isScoreAssigneeEditable(row)" type="danger" link @click="removeScoreAssigneeRow(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-descriptions :column="1" border class="score-summary section-table">
            <el-descriptions-item label="调整原因">
              <el-input
                v-if="editMode && canEditScoreInfo"
                v-model="basicEditForm.adjustReason"
                type="textarea"
                :rows="3"
                placeholder="请输入调整原因"
              />
              <el-input
                v-else
                type="textarea"
                :rows="3"
                :model-value="detail.score?.adjustReason || '当前未做人工调整。'"
                disabled
              />
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </el-tab-pane>

      <el-tab-pane label="沟通记录" name="communication">
        <div class="communication-layout">
          <div class="communication-main" v-loading="communicationLoading">
            <div class="communication-toolbar">
              <el-input v-model="communicationSearchKeyword" clearable class="communication-search" placeholder="搜索沟通内容、操作人...">
                <template #prefix>
                  <i class="mdi mdi-magnify"></i>
                </template>
              </el-input>
            </div>

            <div v-if="communicationRecords.length" class="communication-list">
              <div v-for="item in communicationRecords" :key="item.id" class="communication-card">
                <div class="communication-avatar">{{ getAvatarText(item.operator) }}</div>
                <div class="communication-content">
                  <div class="communication-head">
                    <div>
                      <strong>{{ item.operator || "-" }}</strong>
                      <el-tag v-if="item.role" size="small" effect="light" :type="item.roleType">{{ item.role }}</el-tag>
                      <span>{{ item.time || "-" }}</span>
                    </div>
                    <el-dropdown trigger="click" @command="handleCommunicationCommand($event, item)">
                      <el-button link>
                        <i class="mdi mdi-dots-horizontal"></i>
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item command="reply">回复</el-dropdown-item>
                          <el-dropdown-item v-if="item.isOwn" command="edit">编辑</el-dropdown-item>
                          <el-dropdown-item v-if="item.isOwn" command="delete" class="danger-dropdown-item">删除</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                  <p>{{ item.content || "-" }}</p>
                  <div v-if="item.attachments?.length" class="communication-files">
                    <div v-for="file in item.attachments" :key="file.name" class="communication-file" @click="openCommunicationFile(file)">
                      <i class="mdi mdi-paperclip"></i>
                      <span>{{ file.name }}</span>
                      <em>{{ file.size || "-" }}</em>
                      <i class="mdi mdi-download"></i>
                    </div>
                  </div>
                  <div class="communication-foot">
                    <span v-if="item.edited" class="edited-flag">已编辑</span>
                    <el-button link @click="startReply(item)">回复</el-button>
                  </div>
                  <div v-if="item.replies?.length" class="communication-replies">
                    <div v-for="reply in item.replies" :key="reply.id" class="communication-reply">
                      <div class="communication-avatar small">{{ getAvatarText(reply.operator) }}</div>
                      <div>
                        <div class="communication-head compact">
                          <div>
                            <strong>{{ reply.operator || "-" }}</strong>
                            <el-tag v-if="reply.role" size="small" effect="light" :type="reply.roleType">{{ reply.role }}</el-tag>
                            <span>{{ reply.time || "-" }}</span>
                          </div>
                          <el-dropdown trigger="click" @command="handleCommunicationCommand($event, reply, item)">
                            <el-button link>
                              <i class="mdi mdi-dots-horizontal"></i>
                            </el-button>
                            <template #dropdown>
                              <el-dropdown-menu>
                                <el-dropdown-item command="reply">回复</el-dropdown-item>
                                <el-dropdown-item v-if="reply.isOwn" command="edit">编辑</el-dropdown-item>
                                <el-dropdown-item v-if="reply.isOwn" command="delete" class="danger-dropdown-item">删除</el-dropdown-item>
                              </el-dropdown-menu>
                            </template>
                          </el-dropdown>
                        </div>
                        <p>{{ reply.content || "-" }}</p>
                        <div v-if="reply.attachments?.length" class="communication-files">
                          <div v-for="file in reply.attachments" :key="file.name" class="communication-file" @click="openCommunicationFile(file)">
                            <i class="mdi mdi-paperclip"></i>
                            <span>{{ file.name }}</span>
                            <em>{{ file.size || "-" }}</em>
                            <i class="mdi mdi-download"></i>
                          </div>
                        </div>
                        <span v-if="reply.edited" class="edited-flag">已编辑</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无沟通记录，发起第一条沟通" :image-size="80" />

            <div class="communication-editor">
              <div v-if="communicationReplyTarget" class="reply-target-bar">
                回复 {{ communicationReplyTarget.operator }}
                <el-button link @click="cancelCommunicationReply">取消</el-button>
              </div>
              <el-input
                v-model="communicationInput"
                type="textarea"
                :rows="3"
                placeholder="输入沟通内容，支持 @ 提及相关人员..."
              />
              <div class="communication-editor-actions">
                <div>
                  <el-upload
                    class="communication-upload"
                    :auto-upload="false"
                    :show-file-list="false"
                    :on-change="handleCommunicationUpload"
                  >
                    <el-button link>
                      <i class="mdi mdi-paperclip"></i>
                      附件
                    </el-button>
                  </el-upload>
                  <el-button link @click="mentionCommunicationMember">
                    <i class="mdi mdi-at"></i>
                    提及
                  </el-button>
                </div>
                <el-button type="primary" :disabled="!communicationInput.trim()" @click="sendCommunicationRecord">发送</el-button>
              </div>
              <div v-if="communicationDraftAttachments.length" class="communication-draft-files">
                <div
                  v-for="file in communicationDraftAttachments"
                  :key="file.id"
                  class="communication-file"
                >
                  <i class="mdi mdi-paperclip"></i>
                  <span>{{ file.name }}</span>
                  <em>{{ file.size || "-" }}</em>
                  <el-button link @click.stop="removeCommunicationDraftAttachment(file.id)">
                    移除
                  </el-button>
                </div>
              </div>
            </div>
          </div>

          <aside class="communication-side">
            <div class="side-panel">
              <div class="side-title">
                <span>任务信息</span>
              </div>
              <div class="side-info-list">
                <div><span>任务编号</span><strong>{{ detail.invtNo || detail.taskId || "-" }}</strong></div>
                <div><span>当前节点</span><strong>{{ currentTodo?.taskName || detail.processNode || "-" }}</strong></div>
                <div><span>任务人</span><strong>{{ communicationTaskUser }}</strong></div>
                <div class="time-left"><span>任务时限</span><strong>{{ currentTodo?.remainingTime || detail.deadline || "-" }}</strong></div>
              </div>
            </div>
            <div class="side-panel">
              <div class="side-title">
                <span>相关人员（{{ communicationMembers.length }}）</span>
                <el-icon v-if="communicationRelatedUsersLoading" class="is-loading"><Loading /></el-icon>
              </div>
              <div v-if="communicationMembers.length" class="member-grid">
                <div
                  v-for="member in communicationMembers"
                  :key="member.userId || member.name + member.role"
                  :class="['member-item', { 'is-current': member.isCurrent }]"
                >
                  <div
                    :class="[
                      'communication-avatar',
                      'member-avatar',
                      member.avatarClass,
                    ]"
                  >
                    {{ getAvatarText(member.name) }}
                  </div>
                  <div class="member-card-main">
                    <strong>{{ member.name }}</strong>
                    <el-tooltip
                      :disabled="member.roles.length <= 1"
                      :content="member.roles.join('、')"
                      placement="top"
                    >
                      <div class="member-role-row">
                        <span :class="['member-role-pill', member.badgeClass]">{{ member.roles[0] || "相关人员" }}</span>
                      </div>
                    </el-tooltip>
                  </div>
                </div>
              </div>
              <el-empty v-else description="暂无相关人员" :image-size="52" />
            </div>
            <div class="side-panel">
              <div class="side-title">
                <span>相关文件</span>
              </div>
              <div v-if="communicationAttachments.length" class="side-file-list">
                <div v-for="file in communicationAttachments" :key="file.id" class="side-file-item" @click="openCommunicationFile(file)">
                  <i :class="[getAttachmentIcon(file), getAttachmentIconColorClass(file)]"></i>
                  <span>{{ file.name }}</span>
                  <em>{{ file.size || file.uploadTime || "-" }}</em>
                </div>
              </div>
              <el-empty v-else description="暂无附件" :image-size="54" />
            </div>
          </aside>
        </div>
      </el-tab-pane>

      <el-tab-pane v-if="false" label="操作日志" name="logs">
        <div class="info-section">
          <div class="section-title">操作记录</div>
          <el-table :data="detail.operationLogs || []" border>
            <el-table-column prop="action" label="操作" min-width="120" />
            <el-table-column prop="operator" label="操作人" min-width="100" />
            <el-table-column prop="time" label="操作时间" min-width="160" />
            <el-table-column prop="remark" label="备注" min-width="260" show-overflow-tooltip />
          </el-table>
        </div>
        <div class="info-section">
          <div class="section-title">追加/并行流程</div>
          <el-table :data="detail.parallelTasks || []" border empty-text="暂无并行流程">
            <el-table-column prop="taskId" label="流程编号" min-width="140" />
            <el-table-column prop="workCategory" label="工作类别子类" min-width="180" />
            <el-table-column prop="investigator" label="调查员" min-width="100" />
            <el-table-column prop="status" label="状态" min-width="100" />
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { computed, defineEmits, defineExpose, defineProps, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Loading } from "@element-plus/icons-vue";
import { deleteMaterialById } from "@/api/caseList";
import {
  createInvestigationProtectionCommunication,
  deleteInvestigationProtectionCommunication,
  fetchInvestigationProtectionCities,
  getInvestigationProtectionCaseInfo,
  queryInvestigationProtectionCommunicationList,
  queryInvestigationProtectionCommunicationRelatedUsers,
  queryInvestigationProtectionTaskRecord,
  recordInvestigationProtectionOnlineEdit,
  updateInvestigationProtectionCommunication,
  uploadInvestigationProtectionMaterial,
  viewInvestigationProtectionMaterialPdf,
} from "@/api/investigationProtection";
import { queryWorkByUserId } from "@/api/systemList";
import { doEditInOffice, getProgID } from "@/utils/editInOffice";
import {
  canDoInvestigationTask,
  hasInvestigationPermission,
  normalizeInvestigationPermission,
} from "../utils/permission";
import { getDefaultTaskLimitDate } from "../utils/task-limit-date";

const props = defineProps({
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
    }),
  },
  editMode: {
    type: Boolean,
    default: false,
  },
  activeTab: {
    type: String,
    default: "basic",
  },
  currentUser: {
    type: Object,
    default: () => ({}),
  },
  submitActionHandler: {
    type: Function,
    default: null,
  },
});

const emit = defineEmits(["submit-action", "update:activeTab", "update-basic"]);

const REPORT_ATTACHMENT_MAX_SIZE = 200 * 1024 * 1024;
const REPORT_ATTACHMENT_MAX_SIZE_TEXT = "200MB";
const reportUploadingFileKeys = new Set();
let reportUploadSuccessCount = 0;
let reportUploadMessageTimer = null;

const currentTab = ref(props.activeTab || props.defaultTab);
const investigatorOptions = computed(() => normalizeInvestigatorOptions(props.options.investigatorOptions || props.options.investigatorList || []));
const workGroupOptions = computed(() => normalizeWorkGroupOptions(props.options.workGroupOptions || []));
const workflowForm = ref(buildWorkflowForm());
const basicEditForm = ref(buildBasicEditForm());
const basicDeadlineCleared = ref(false);
const reportGenerateVisible = ref(false);
const flowAssignDialogVisible = ref(false);
const flowEvaluateDialogVisible = ref(false);
const remindFeedbackDialogVisible = ref(false);
const remindFeedbackForm = ref("");
const activeRemindRow = ref(null);
const basicActiveModules = ref(["overview", "case", "instruction", "requirement"]);
const cityMap = ref({});
const cityCodeMap = ref({});
const cityLoading = ref(false);
const caseQueryLoading = ref(false);
const flowRecordLoading = ref(false);
const flowRecords = ref([]);
const flowNextTask = ref(null);
const flowLoadedInvtId = ref("");
const communicationSearchKeyword = ref("");
const communicationInput = ref("");
const communicationRecordRows = ref([]);
const communicationAttachmentRows = ref([]);
const communicationRelatedUserRows = ref([]);
const communicationLoading = ref(false);
const communicationRelatedUsersLoading = ref(false);
const communicationReplyTarget = ref(null);
const communicationDraftAttachments = ref([]);
const scoreTypeCascaderProps = {
  value: "value",
  label: "label",
  children: "children",
  disabled: "disabled",
  emitPath: false,
  expandTrigger: "hover",
};
const permission = computed(() => normalizeInvestigationPermission(props.detail?.permission));
const canDoTask = computed(() => canDoInvestigationTask(permission.value));
const canEditBasicInfo = computed(() => hasInvestigationPermission(permission.value, "canEditBasic"));
const canEditAssignInfo = computed(() => hasInvestigationPermission(permission.value, "canEditAssign"));
const canEditReportInfo = computed(() => hasInvestigationPermission(permission.value, "canEditReport"));
const canEditSatisfactionInfo = computed(() => hasInvestigationPermission(permission.value, "canEditSatisfaction"));
const canEditScoreInfo = computed(() => hasInvestigationPermission(permission.value, "canEditScore"));
const canViewScoreTab = computed(() => permission.value.canViewScore === true);
const canHoldTask = computed(() => permission.value.canHold === true);
const editScoreFinalScore = computed(() => (basicEditForm.value.assigneeList || [])
  .reduce((total, item) => total + Number(item.assigneeScore ?? item.score ?? 0), 0));

const flowSteps = [
  "下达指令",
  "分配任务",
  "接受任务",
  "生成报告",
  "质量评估",
  "绩效调整",
  "绩效审核",
  "完成",
];

const remindRows = ref([]);

const currentStepIndex = computed(() => {
  const node = props.detail?.processNode;
  const normalizedNode = node === "已结案"
    ? "完成"
    : node === "执行中"
      ? "接受任务"
      : node === "完成任务"
        ? "生成报告"
        : node;
  const index = flowSteps.findIndex((item) => item === normalizedNode);
  return index < 0 ? 1 : index + 1;
});

const fallbackTimeline = computed(() => props.detail?.timeline || []);

const flowTimeline = computed(() => {
  const source = flowRecords.value.length
    ? flowRecords.value
    : fallbackTimeline.value;
  const records = source
    .map((item) => normalizeFlowRecord(item))
    .filter((item) => item && item.status !== "pending")
    .sort((a, b) => {
      if (a.status === b.status) {
        return 0;
      }
      return a.status === "processing" ? 1 : -1;
    });

  if (!currentTodo.value) {
    return records;
  }

  const todoRecord = {
    title: currentTodo.value.taskName,
    user: currentTodo.value.user,
    time: currentTodo.value.arriveTime,
    status: "processing",
    statusText: "处理中",
    desc: currentTodo.value.description,
    isCurrent: true,
  };
  const currentExists = records.some((item) =>
    item.isCurrent || (item.status === "processing" && item.title === todoRecord.title),
  );
  return currentExists ? records : records.concat(todoRecord);
});

const flowStepItems = computed(() => {
  const isFinished = !currentTodo.value && (
    Boolean(flowLoadedInvtId.value) ||
    ["已结案", "已完成", "完成"].includes(props.detail?.processNode)
  );
  const currentName = isFinished
    ? ""
    : currentTodo.value?.taskName || flowSteps[currentStepIndex.value - 1] || flowSteps[0];
  const currentIndex = Math.max(flowSteps.findIndex((item) => item === currentName), 0);
  const completedTimeMap = flowTimeline.value.reduce((map, item) => {
    if (item.status === "completed" && item.title) {
      map[item.title] = item.time;
    }
    return map;
  }, {});

  return flowSteps.map((name, index) => {
    if (isFinished) {
      return {
        name,
        status: "completed",
        time: completedTimeMap[name] || "",
      };
    }
    let status = "pending";
    if (index < currentIndex || completedTimeMap[name]) {
      status = "completed";
    }
    if (index === currentIndex && !completedTimeMap[name]) {
      status = "current";
    }
    if (currentIndex >= flowSteps.length - 1 && Object.keys(completedTimeMap).length >= flowSteps.length - 1) {
      status = index < flowSteps.length - 1 ? "completed" : status;
    }
    return {
      name,
      status,
      time: completedTimeMap[name] || "",
    };
  });
});

const currentTodo = computed(() => {
  if (!flowNextTask.value) {
    return null;
  }
  const task = flowNextTask.value;
  const taskName = normalizeFlowNodeName(
    task.taskName ||
    task.progress ||
    task.progressName ||
    props.detail?.processNode ||
    "-",
  );
  if (!taskName || taskName === "-") {
    return null;
  }
  const user = formatTaskCandidates(task);
  const deadline = formatDateTime(task.deadline || task.limitTime || task.dueTime || props.detail?.deadline || "");
  const arriveTime = formatDateTime(
    task.arriveTime ||
    task.arriveDate ||
    task.arrivalTime ||
    task.taskArriveTime ||
    task.todoArriveTime ||
    task.receiveTime ||
    task.receiveDate ||
    task.startTime ||
    task.taskStartTime ||
    "",
  );
  return {
    taskName,
    user: user || "-",
    arriveTime,
    deadline: deadline === "-" ? "" : deadline,
    remainingTime: task.remainingTime || task.remainTime || task.timeLimit || calculateRemainingTime(task.deadline || task.limitTime || task.dueTime || props.detail?.deadline),
    description: task.remark || task.desc || task.description || getFlowTodoDescription(taskName),
  };
});

function normalizeVisibleTab(value) {
  if (value === "score" && !canViewScoreTab.value) {
    return "basic";
  }
  return value || props.defaultTab;
}

const attachmentList = computed(() =>
  Array.isArray(props.editMode ? basicEditForm.value?.instructionAttachments : props.detail?.instructionAttachments)
    ? (props.editMode ? basicEditForm.value.instructionAttachments : props.detail.instructionAttachments)
    : [],
);
const reportAttachmentRows = computed(() => {
  const detailReportAttachments = (props.detail?.reportAttachments || props.detail?.attachments || [])
    .filter((item) => Number(item.bizFileType || 1) === 2);
  const source = props.editMode && canEditReportInfo.value
    ? (basicEditForm.value?.reportAttachments || [])
    : detailReportAttachments;
  return (Array.isArray(source) ? source : []).map((item, index) => ({
    ...item,
    uid: item.uid || item.materialId || item.attachmentId || item.address || index,
    name: item.name || item.fileName || item.materialName || "附件",
    type: item.type || item.fileType || getFileTypeLabel(item.name || item.fileName || ""),
    fileSize: formatDisplayFileSize(item.fileSize || item.size),
    bizFileType: Number(item.bizFileType || 2) === 2 ? 2 : 1,
    uploadUser: item.uploadUser || item.creater || item.createUserName || "-",
    uploadTime: item.uploadTime || item.createDate || "-",
  }));
});
const reportAttachmentStats = computed(() => {
  const totalBytes = reportAttachmentRows.value.reduce(
    (sum, item) => sum + parseFileSizeToBytes(item.fileSize),
    0,
  );
  return {
    count: reportAttachmentRows.value.length,
    sizeText: totalBytes > 0 ? formatFileSize(totalBytes) : "0 B",
  };
});

const availableCityList = computed(() =>
  cityMap.value[basicEditForm.value.province] ||
  props.options.cityMap?.[basicEditForm.value.province] ||
  [],
);

const detailWorkCategoryLabel = computed(() =>
  formatScoreTypeLabel(props.detail?.scoreTypeId) || props.detail?.workCategory || "-",
);

const limitSummaryRows = computed(() => {
  const source = Array.isArray(props.detail?.timelimitList)
    ? props.detail.timelimitList
    : [];
  return source.map((item, index) => ({
    id: item.id || item.limitId || index,
    limitType: item.typeName || "",
    limitUser: item.timeUser || "",
    baseDate: item.sendDate || "",
    deadline: item.abslimitDate || "",
    status: String(item.isSign) === "0" ? "未核销" : "已核销",
    content: item.caption || "",
    planName: item.planName || "",
    raw: item,
  }));
});

const remindTableRows = computed(() => remindRows.value.map((item) => ({
  ...item,
  remindDateText: splitDateTime(item.remindDate),
  feedbackTimeText: splitDateTime(item.feedbackTime),
})));

const scoreAdjustAssigneeRows = computed(() =>
  Array.isArray(basicEditForm.value.assigneeList) ? basicEditForm.value.assigneeList : [],
);

const performanceAssigneeRows = computed(() => {
  if (props.editMode && canEditScoreInfo.value) {
    return Array.isArray(basicEditForm.value.assigneeList) ? basicEditForm.value.assigneeList : [];
  }
  return (props.detail?.assigneeList || []).map((item) => ({
    ...item,
    score: item.score ?? item.assigneeScore ?? props.detail?.score?.finalScore ?? props.detail?.performanceScore ?? "-",
  }));
});

const normalizedCommunicationRecords = computed(() => {
  const list = Array.isArray(communicationRecordRows.value) ? communicationRecordRows.value : [];
  return list.map((item, index) => {
    const commentId = item.commentId || item.id || item.recordId || index;
    return {
    id: commentId,
    commentId,
    parentId: item.parentId || "",
    operator: item.operator || item.operatorName || item.createUserName || item.userName || "-",
    role: item.role || item.operatorRole || "",
    roleType: item.roleType || "primary",
    time: formatDateTime(item.createTime || item.createDate || item.operateTime || ""),
    content: item.content || item.remark || item.description || item.comment || "",
    isOwn: isOwnCommunication(item),
    edited: Boolean(item.edited || item.isEdited),
    attachments: normalizeCommunicationFiles(item.attachments || item.files || item.fileList || []),
    replies: (Array.isArray(item.replies) ? item.replies : []).map((reply, replyIndex) => {
      const replyCommentId = reply.commentId || reply.id || reply.recordId || `${index}-${replyIndex}`;
      return {
      id: replyCommentId,
      commentId: replyCommentId,
      parentId: reply.parentId || commentId,
      operator: reply.operator || reply.operatorName || reply.createUserName || reply.userName || "-",
      role: reply.role || reply.operatorRole || "",
      roleType: reply.roleType || "primary",
      time: formatDateTime(reply.time || reply.createTime || reply.createDate || reply.operateTime || ""),
      content: reply.content || reply.remark || reply.description || reply.comment || "",
      isOwn: isOwnCommunication(reply),
      edited: Boolean(reply.edited || reply.isEdited),
      attachments: normalizeCommunicationFiles(reply.attachments || reply.files || reply.fileList || []),
      };
    }),
    };
  });
});

const communicationRecords = computed(() => {
  const keyword = communicationSearchKeyword.value.trim().toLowerCase();
  const records = normalizedCommunicationRecords.value;
  if (!keyword) {
    return records;
  }
  return records.filter((item) =>
    [item.operator, item.role, item.time, item.content]
      .some((value) => `${value || ""}`.toLowerCase().includes(keyword)) ||
    (item.attachments || []).some((file) => `${file.name || ""}`.toLowerCase().includes(keyword)) ||
    (item.replies || []).some((reply) =>
      [reply.operator, reply.role, reply.time, reply.content]
        .some((value) => `${value || ""}`.toLowerCase().includes(keyword)) ||
      (reply.attachments || []).some((file) => `${file.name || ""}`.toLowerCase().includes(keyword)),
    ),
  );
});

const communicationTaskUser = computed(() =>
  currentTodo.value?.user ||
  props.detail?.investigators?.join("、") ||
  props.detail?.assignedBy ||
  "-",
);

const fallbackCommunicationMembers = computed(() => {
  const rows = [];
  if (props.detail?.assignedBy) {
    rows.push(buildCommunicationMember({
      userId: props.detail.assignedUserId || props.detail.createUserId || props.detail.assignedBy,
      name: props.detail.assignedBy,
      role: "当前处理人",
      roles: ["当前处理人"],
      wkgId: "",
      wkgName: "",
    }));
  }
  (props.detail?.assigneeList || []).forEach((item, index) => {
    const name = item.userName || item.name;
    if (name) {
      rows.push(buildCommunicationMember({
        userId: item.userId || name,
        name,
        role: index === 0 ? "执行人员" : "协助人员",
        roles: [index === 0 ? "执行人员" : "协助人员"],
        wkgId: item.workGroupId,
        wkgName: item.workGroupName,
      }));
    }
  });
  return rows.filter((item, index, list) => list.findIndex((target) => target.userId === item.userId) === index);
});

const communicationMembers = computed(() => {
  if (!communicationRelatedUserRows.value.length) {
    return fallbackCommunicationMembers.value;
  }
  return communicationRelatedUserRows.value
    .map((item) => {
      const role = item.roleNames || item.roleName || item.roleType || "相关人员";
      const roles = splitCommunicationRoles(role);
      return buildCommunicationMember({
        userId: item.userId,
        name: item.userName || item.name || "-",
        role,
        roles,
        roleName: item.roleName,
        roleNames: item.roleNames,
        roleType: item.roleType,
        wkgId: item.wkgId,
        wkgName: item.wkgName,
      });
    })
    .filter((item) => item.name && item.name !== "-");
});

const communicationAttachments = computed(() => {
  const merged = normalizeCommunicationFiles([
    ...(props.detail?.instructionAttachments || []),
    ...(props.detail?.reports?.attachments || []),
    ...communicationAttachmentRows.value,
    ...normalizedCommunicationRecords.value.flatMap((item) => [
      ...(item.attachments || []),
      ...(item.replies || []).flatMap((reply) => reply.attachments || []),
    ]),
  ]);
  const seen = new Set();
  const unique = merged.filter((file) => {
    const key = file.materialId ||
      file.fileId ||
      file.address ||
      `${file.fileName || file.name || ""}|${file.fileSize || file.size || ""}`;
    if (!key) {
      return false;
    }
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
  return unique.slice(0, 6);
});

const currentApproval = computed(() => {
  const node = props.detail?.processNode;

  if (node === "下达指令") {
    return {
      role: "客户组成员",
      description: "客户组填写任务要求并提交后，流程进入管理小组分配。",
      nextStep: "提交指令后进入分配任务",
      actions: ["提交指令", "保存草稿"],
    };
  }
  if (node === "分配任务") {
    return {
      role: "调查保护管理小组",
      description: "管理小组需为当前指令选择一个工作类别子类并指定调查员；若需新增类别，应追加为新的并行流程。",
      nextStep: "提交分配后进入接受任务",
      actions: ["提交分配", "追加并行流程"],
    };
  }
  if (node === "接受任务") {
    return {
      role: "调查员",
      description: "调查员确认接受后进入执行中，之后承办组组长可搁置/恢复。",
      nextStep: "接受任务后进入执行中",
      actions: ["接受任务"],
    };
  }
  if (node === "执行中") {
    if (props.detail?.taskStatus === "已搁置") {
      return {
        role: "承办组组长",
        description: "任务当前处于搁置状态，待承办组组长恢复后继续执行。",
        nextStep: "恢复后返回执行中",
        actions: ["恢复任务"],
      };
    }

    return {
      role: "调查员 / 承办组组长",
      description: "调查员持续办理并提交概要、正式报告；组长可根据需要搁置。",
      nextStep: "生成报告后进入质量评估",
      actions: ["提交概要", "提交正式报告", "生成报告", "搁置任务"],
    };
  }
  if (node === "质量评估") {
    return {
      role: "客户组成员",
      description: "客户组确认办结并做满意度评价，无论满意与否都进入绩效打分。",
      nextStep: "提交评估后进入绩效调整",
      actions: ["确认办结", "满意度评价"],
    };
  }
  if (node === "绩效调整") {
    return {
      role: "承办组组长",
      description: "承办组组长可修改绩效分、追加案件办理人并说明理由。",
      nextStep: "提交打分后进入绩效审核",
      actions: ["调整绩效分", "追加办理人"],
    };
  }
  if (node === "绩效审核") {
    return {
      role: "管理小组组长",
      description: "管理小组组长审核绩效调整结果，审核通过后流程结束。",
      nextStep: "审核通过则结案，退回则回到绩效调整",
      actions: ["审核通过", "退回调整"],
    };
  }
  if (node === "已结案") {
    return {
      role: "流程结束",
      description: "当前任务已完成审批闭环，可继续查看材料、日志和评分结果。",
      nextStep: "流程结束",
      actions: ["查看归档信息"],
    };
  }

  return {
    role: "待确认",
    description: "当前节点信息待补充。",
    nextStep: "待确认",
    actions: ["查看流程"],
  };
});

watch(
  () => props.detail,
  () => {
    // 详情切换后同步重建办理表单，避免不同任务之间残留上一次输入内容。
    workflowForm.value = buildWorkflowForm();
    basicEditForm.value = buildBasicEditForm();
    basicDeadlineCleared.value = false;
    flowRecords.value = [];
    flowNextTask.value = null;
    flowLoadedInvtId.value = "";
    communicationSearchKeyword.value = "";
    communicationInput.value = "";
    communicationRecordRows.value = [];
    communicationAttachmentRows.value = [];
    communicationRelatedUserRows.value = [];
    communicationReplyTarget.value = null;
    communicationDraftAttachments.value = [];
    currentTab.value = normalizeVisibleTab(currentTab.value);
    if (currentTab.value === "flow") {
      fetchFlowRecords();
    }
    if (currentTab.value === "communication") {
      fetchCommunicationTabData();
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => props.activeTab,
  (value) => {
    currentTab.value = normalizeVisibleTab(value);
  },
);

watch(currentTab, (value) => {
  emit("update:activeTab", value);
  if (value === "flow") {
    fetchFlowRecords();
  }
  if (value === "communication") {
    fetchCommunicationTabData();
  }
});

watch(
  () => props.editMode,
  (value) => {
    if (value) {
      basicEditForm.value = buildBasicEditForm();
      basicDeadlineCleared.value = false;
      ensureCityList(basicEditForm.value.province).then(() => {
        basicEditForm.value.cityCode = basicEditForm.value.cityCode ||
          getCityCode(basicEditForm.value.province, basicEditForm.value.city);
      });
    }
  },
);

watch(
  () => props.options.provinceCodeMap,
  () => {
    if (props.editMode && basicEditForm.value.province) {
      ensureCityList(basicEditForm.value.province).then(() => {
        basicEditForm.value.cityCode = basicEditForm.value.cityCode ||
          getCityCode(basicEditForm.value.province, basicEditForm.value.city);
      });
    }
  },
  { deep: true },
);

async function fetchFlowRecords(force = false) {
  const invtId = props.detail?.invtId;
  if (!invtId || flowRecordLoading.value) {
    return;
  }
  if (!force && String(flowLoadedInvtId.value) === String(invtId)) {
    return;
  }
  flowRecordLoading.value = true;
  try {
    const res = await queryInvestigationProtectionTaskRecord(
      { invtId },
      { isLoading: false, showErrorMessage: false },
    );
    const data = res.data || {};
    flowRecords.value = Array.isArray(data.records) ? data.records : [];
    flowNextTask.value = data.nextTask || null;
    flowLoadedInvtId.value = invtId;
  } catch {
    flowRecords.value = [];
    flowNextTask.value = null;
    flowLoadedInvtId.value = invtId;
  } finally {
    flowRecordLoading.value = false;
  }
}

async function fetchCommunicationRecords() {
  const invtId = props.detail?.invtId;
  if (!invtId || communicationLoading.value) {
    return;
  }
  communicationLoading.value = true;
  try {
    const res = await queryInvestigationProtectionCommunicationList(
      { invtId },
      { isLoading: false, showErrorMessage: false },
    );
    const data = res.data || {};
    const records = Array.isArray(data.records)
      ? data.records
      : Array.isArray(data.list)
        ? data.list
        : Array.isArray(data)
          ? data
          : [];
    communicationRecordRows.value = records;
    communicationAttachmentRows.value = Array.isArray(data.attachments) ? data.attachments : [];
  } catch {
    communicationRecordRows.value = [];
    communicationAttachmentRows.value = [];
  } finally {
    communicationLoading.value = false;
  }
}

function fetchCommunicationTabData() {
  fetchCommunicationRecords();
  fetchCommunicationRelatedUsers();
}

async function fetchCommunicationRelatedUsers() {
  const invtId = props.detail?.invtId;
  if (!invtId || communicationRelatedUsersLoading.value) {
    return;
  }
  communicationRelatedUsersLoading.value = true;
  try {
    const res = await queryInvestigationProtectionCommunicationRelatedUsers(
      { invtId },
      { isLoading: false, showErrorMessage: false },
    );
    communicationRelatedUserRows.value = Array.isArray(res.data) ? res.data : [];
  } catch {
    communicationRelatedUserRows.value = [];
  } finally {
    communicationRelatedUsersLoading.value = false;
  }
}

function normalizeFlowNodeName(name = "") {
  const node = `${name || ""}`.trim();
  const nodeMap = {
    已结案: "完成",
    已完成: "完成",
    完成任务: "生成报告",
    执行中: "接受任务",
    待分配: "分配任务",
    待接受: "接受任务",
    待评估: "质量评估",
    任务分配: "分配任务",
    绩效跳转: "绩效调整",
  };
  if (nodeMap[node]) {
    return nodeMap[node];
  }
  const compactNode = node.replace(/\s/g, "").replace(/流程进展|当前节点|当前待办|待办事项|待办节点|[:：-]/g, "");
  if (compactNode.includes("绩效审核")) {
    return "绩效审核";
  }
  if (compactNode.includes("绩效") && (compactNode.includes("调整") || compactNode.includes("跳转"))) {
    return "绩效调整";
  }
  if (compactNode.includes("质量评估") || compactNode.includes("满意度")) {
    return "质量评估";
  }
  if (compactNode.includes("生成报告") || compactNode.includes("报告")) {
    return "生成报告";
  }
  if (compactNode.includes("接受")) {
    return "接受任务";
  }
  if (compactNode.includes("分配")) {
    return "分配任务";
  }
  if (compactNode.includes("下达") || compactNode.includes("提交指令")) {
    return "下达指令";
  }
  if (compactNode.includes("完成") || compactNode.includes("结案")) {
    return "完成";
  }
  return node;
}

function normalizeFlowStatus(item = {}) {
  const rawStatus = `${item.status || item.flowStatus || item.progressStatus || item.taskStatus || ""}`.trim();
  const rawText = `${item.statusText || item.flowStatusText || item.stateName || ""}`.trim();
  const combined = `${rawStatus}${rawText}`;
  if (/pending|wait|未开始|待处理|待办理/i.test(combined)) {
    return "pending";
  }
  if (/processing|process|处理中|当前节点|当前处理|办理中/i.test(combined)) {
    return "processing";
  }
  if (/completed|complete|success|已完成|完成|通过/i.test(combined)) {
    return "completed";
  }
  if (item.progressName || item.title || item.createTime || item.time) {
    return "completed";
  }
  return "pending";
}

function normalizeFlowRecord(item = {}) {
  const title = normalizeFlowNodeName(item.progressName || item.title || item.taskName || item.nodeName || "");
  const status = normalizeFlowStatus(item);
  const user = item.operatorName || item.operator || item.user || item.assigneeName || "";
  const time = formatDateTime(item.createTime || item.time || item.operatorTime || item.finishTime || "");
  const desc = item.remark || item.desc || item.description || item.comment || "";
  if (!title || title === "-" || (status === "pending" && !time && !user && !desc)) {
    return null;
  }
  return {
    title,
    user: user || "-",
    time,
    status,
    statusText: status === "completed" ? "已完成" : "处理中",
    desc: desc || (status === "completed" ? `${title}已完成` : "当前处理中"),
    isCurrent: status === "processing",
  };
}

function formatTaskCandidates(task = {}) {
  const candidates = task.taskCandidates;
  const names = Array.isArray(candidates)
    ? candidates.map((item) => {
      if (item && typeof item === "object") {
        return item.userName || item.name || item.candidateName || item.nickName || "";
      }
      return item;
    })
    : typeof candidates === "string"
      ? candidates.split(/[;；、,\s]+/)
      : [];
  return names.map((item) => `${item || ""}`.trim()).filter(Boolean).join(";");
}

function formatDateTime(value) {
  if (!value) {
    return "-";
  }
  const normalized = `${value}`.trim().replace(/\//g, "-");
  const match = normalized.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2})(?::(\d{2}))?)?/);
  if (match) {
    return `${match[1]} ${match[2] || "00:00"}:${match[3] || "00"}`;
  }
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return normalized;
  }
  return [
    date.getFullYear(),
    `${date.getMonth() + 1}`.padStart(2, "0"),
    `${date.getDate()}`.padStart(2, "0"),
  ].join("-") + ` ${[
    `${date.getHours()}`.padStart(2, "0"),
    `${date.getMinutes()}`.padStart(2, "0"),
    `${date.getSeconds()}`.padStart(2, "0"),
  ].join(":")}`;
}

function formatStepTime(value) {
  const formatted = formatDateTime(value);
  return formatted === "-" ? "" : formatted.slice(5, 16);
}

function calculateRemainingTime(value) {
  if (!value) {
    return "-";
  }
  const target = new Date(`${value}`.replace(/-/g, "/"));
  if (Number.isNaN(target.getTime())) {
    return "-";
  }
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return "已超时";
  }
  const totalMinutes = Math.ceil(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) {
    return `${days}天${hours}小时${minutes}分钟`;
  }
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  }
  return `${minutes}分钟`;
}

function getFlowTodoDescription(taskName) {
  const descriptionMap = {
    下达指令: "请补充调查保护任务信息并提交指令。",
    分配任务: "请选择工作类别、调查员并描述任务要求。",
    接受任务: "请确认接受任务并进入调查办理。",
    生成报告: "请整理调查结果并生成或上传正式报告。",
    质量评估: "请对调查报告质量进行评价。",
    绩效调整: "请确认办理人绩效并提交调整结果。",
    绩效审核: "请审核绩效调整结果。",
    完成: "流程已完成。",
  };
  return descriptionMap[taskName] || "请处理当前流程节点。";
}

async function handleFlowTodoAction(type) {
  if (!canDoTask.value) {
    return;
  }
  if (type === "transfer") {
    ElMessage.info("转交任务功能待接入。");
    return;
  }
  const taskName = normalizeFlowNodeName(currentTodo.value?.taskName);
  if (!taskName) {
    return;
  }
  if (taskName === "下达指令") {
    await confirmAndSubmit("确定提交吗？", "submit_instruction");
    return;
  }
  if (taskName === "分配任务") {
    await handleExternalAction("assign_task");
    return;
  }
  if (taskName === "接受任务") {
    await confirmAndSubmit("确定接受任务吗？", "accept_task");
    return;
  }
  if (taskName === "生成报告") {
    currentTab.value = "report";
    return;
  }
  if (taskName === "质量评估") {
    openFlowEvaluateDialog();
    return;
  }
  if (taskName === "绩效调整" || taskName === "绩效跳转") {
    currentTab.value = normalizeVisibleTab("score");
    return;
  }
  if (taskName === "绩效审核") {
    await confirmAndSubmit("确定审核完成吗？", "audit_score", "approve");
    return;
  }
  ElMessage.warning(`暂不支持处理节点：${currentTodo.value?.taskName || "-"}`);
}

async function confirmAndSubmit(message, actionType, auditResult) {
  try {
    await ElMessageBox.confirm(message, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }
  await submitWorkflowAction(actionType, auditResult);
}

function openFlowAssignDialog() {
  if (!canDoTask.value) {
    return;
  }
  if (!props.editMode) {
    basicEditForm.value = buildBasicEditForm();
    basicDeadlineCleared.value = false;
  }
  if (!basicEditForm.value.deadline) {
    basicEditForm.value.deadline = getDefaultTaskLimitDate();
    basicDeadlineCleared.value = false;
  }
  if (!basicEditForm.value.assigneeList.length) {
    addBasicAssigneeRow();
  }
  flowAssignDialogVisible.value = true;
}

function handleBasicDeadlineChange(value) {
  basicDeadlineCleared.value = !value;
}

function handleBasicDeadlineClear() {
  basicDeadlineCleared.value = true;
}

async function dispatchSubmitAction(payload) {
  if (typeof props.submitActionHandler === "function") {
    return await props.submitActionHandler(payload);
  }
  emit("submit-action", payload);
  return true;
}

async function handleExternalAction(actionType) {
  if (actionType === "assign_task") {
    if (props.editMode && canEditAssignInfo.value) {
      return await submitFlowAssign(false);
    }
    openFlowAssignDialog();
    return "handled";
  }
  if (actionType === "quality_evaluate") {
    if (props.editMode && currentTab.value === "score") {
      const { satisfaction, qualityRemark } = getEvaluateDraftValues();
      if (!satisfaction) {
        ElMessage.warning("请先选择客户组满意度后再提交评估");
        return true;
      }
      if (!qualityRemark) {
        ElMessage.warning("请先填写评价备注后再提交评估");
        return true;
      }
      return await dispatchSubmitAction({
        actionType: "quality_evaluate",
        satisfaction,
        qualityRemark,
      });
    }
    openFlowEvaluateDialog();
    return "handled";
  }
  if (actionType === "adjust_score") {
    currentTab.value = normalizeVisibleTab("score");
    const adjustReason = String(basicEditForm.value.adjustReason || "").trim();
    if (!adjustReason) {
      ElMessage.warning("请输入调整理由");
      return false;
    }
    const assignees = buildSubmitAssignees(basicEditForm.value.assigneeList);
    return await dispatchSubmitAction({
      actionType: "adjust_score",
      assignees,
      assigneeList: basicEditForm.value.assigneeList,
      scoreTypeId: basicEditForm.value.scoreTypeId,
      baseScore: basicEditForm.value.score?.baseScore ?? props.detail?.baseScore ?? 0,
      performanceScore: editScoreFinalScore.value,
      adjustReason,
      score: {
        ...(props.detail?.score || {}),
        ...(basicEditForm.value.score || {}),
        baseScore: basicEditForm.value.score?.baseScore ?? props.detail?.baseScore ?? 0,
        finalScore: editScoreFinalScore.value,
        adjustReason,
      },
    });
  }
  if (actionType === "complete_task") {
    return await submitWorkflowAction("complete_task");
  }
  return false;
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

function normalizeBasicAssignees(list = []) {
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
      assigneeId: item.assigneeId,
      userId: item.userId || userOption?.userId || userName,
      userName: userName || userOption?.userName || "",
      name: userName || userOption?.userName || "",
      workGroupId: item.workGroupId || item.wkgId || groupOption?.workGroupId || workGroupName,
      workGroupName: workGroupName || groupOption?.workGroupName || "",
      score: item.assigneeScore ?? item.score,
      assigneeScore: item.assigneeScore ?? item.score,
      addDate: item.addDate || new Date().toISOString().slice(0, 10),
      isNewScoreAssignee: Boolean(item.isNewScoreAssignee),
    };
  });
}

function buildSubmitAssignees(list = []) {
  return normalizeBasicAssignees(list)
    .filter((item) => item.userId || item.userName)
    .map((item) => ({
      assigneeId: item.assigneeId,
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

async function handleBasicAssigneeChange(row) {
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

function handleBasicAssigneeWorkGroupChange(row) {
  const target = getWorkGroupById(row.workGroupId);
  row.workGroupName = target?.workGroupName || row.workGroupName || "";
}

async function submitFlowAssign(shouldCloseDialog = true) {
  if (!canDoTask.value) {
    return false;
  }
  if (!basicEditForm.value.scoreTypeId) {
    ElMessage.warning("请选择工作类别");
    return false;
  }
  const refinedRequirement = String(basicEditForm.value.refinedRequirement || "").trim();
  if (!refinedRequirement) {
    ElMessage.warning("请输入任务要求细化");
    return false;
  }
  const assignees = buildSubmitAssignees(basicEditForm.value.assigneeList);
  if (!assignees.length) {
    ElMessage.warning("请添加调查员");
    return false;
  }
  const result = await dispatchSubmitAction({
    actionType: "assign_task",
    scoreTypeId: basicEditForm.value.scoreTypeId,
    workCategory: basicEditForm.value.workCategory,
    deadline: basicEditForm.value.deadline,
    taskLimitDate: basicEditForm.value.deadline,
    _taskLimitDateCleared: basicDeadlineCleared.value && !basicEditForm.value.deadline,
    refinedRequirement,
    taskRequireDetail: refinedRequirement,
    assignees,
    assigneeList: basicEditForm.value.assigneeList,
    investigators: assignees.map((item) => item.userName),
  });
  if (result && shouldCloseDialog) {
    flowAssignDialogVisible.value = false;
  }
  return result;
}

function openFlowEvaluateDialog() {
  if (!canDoTask.value) {
    return;
  }
  const { satisfaction, qualityRemark } = getEvaluateDraftValues();
  workflowForm.value.satisfaction = satisfaction;
  workflowForm.value.qualityRemark = qualityRemark;
  flowEvaluateDialogVisible.value = true;
}

function submitFlowEvaluate() {
  if (!canDoTask.value) {
    return;
  }
  if (!workflowForm.value.satisfaction) {
    ElMessage.warning("请先选择客户组满意度后再提交评估");
    return;
  }
  if (!workflowForm.value.qualityRemark) {
    ElMessage.warning("请先填写评价备注后再提交评估");
    return;
  }
  flowEvaluateDialogVisible.value = false;
  submitWorkflowAction("quality_evaluate");
}

function getEvaluateDraftValues() {
  const satisfaction = (props.editMode ? basicEditForm.value?.satisfaction : undefined)
    || workflowForm.value?.satisfaction
    || (props.detail?.satisfaction === "待评价" ? "" : props.detail?.satisfaction)
    || "";
  const qualityRemark = (props.editMode ? basicEditForm.value?.qualityRemark : undefined)
    || workflowForm.value?.qualityRemark
    || props.detail?.qualityRemark
    || "";
  return {
    satisfaction,
    qualityRemark: String(qualityRemark).trim(),
  };
}

function buildWorkflowForm() {
  return {
    workCategory: props.detail?.workCategory || "",
    scoreTypeId: props.detail?.scoreTypeId || "",
    investigators: props.detail?.investigators ? [...props.detail.investigators] : [],
    refinedRequirement: props.detail?.refinedRequirement || "",
    brief: props.detail?.summary || "",
    formalReport: props.detail?.reports?.formalReport || "",
    attachmentName: "",
    pauseReason: props.detail?.pauseReason || "",
    satisfaction: props.detail?.satisfaction === "待评价" ? "满意" : props.detail?.satisfaction || "满意",
    qualityRemark: props.detail?.qualityRemark || "",
    confirmFinished: Boolean(props.detail?.confirmFinished),
    adjustedScore: props.detail?.score?.finalScore ?? props.detail?.performanceScore ?? 0,
    extraHandlers: [],
    personScores: buildPersonScores(),
    adjustmentReason: props.detail?.score?.adjustReason || "",
    auditRemark: props.detail?.auditRemark || "",
  };
}

function buildPersonScores() {
  const existingScores = [];
  const baseMembers = props.detail?.investigators || [];
  const extraMembers = [];
  const members = [...baseMembers, ...extraMembers];

  return members.map((name) => {
    const matched = existingScores.find((item) => item.name === name);
    return {
      name,
      autoScore: matched?.autoScore ?? props.detail?.baseScore ?? 0,
      adjustedScore: matched?.adjustedScore ?? matched?.autoScore ?? props.detail?.baseScore ?? 0,
      addedDate: matched?.addedDate || props.detail?.assignedDate || "",
    };
  });
}

function syncWorkflowPersonScores() {
  const baseMembers = props.detail?.investigators || [];
  const extraMembers = workflowForm.value.extraHandlers.filter(
    (name) => !baseMembers.includes(name),
  );
  const members = [...baseMembers, ...extraMembers];

  workflowForm.value.personScores = members.map((name) => {
    const matched = workflowForm.value.personScores.find((item) => item.name === name);
    return {
      name,
      autoScore: matched?.autoScore ?? props.detail?.baseScore ?? 0,
      adjustedScore: matched?.adjustedScore ?? matched?.autoScore ?? props.detail?.baseScore ?? 0,
      addedDate: matched?.addedDate || props.detail?.assignedDate || formatNowTime(),
    };
  });
}

function buildBasicEditForm() {
  const detailScore = props.detail?.score || {};
  const specialCase = props.detail?.specialCase === true ||
    props.detail?.specialCase === "true" ||
    Number(props.detail?.isSpecial) === 1 ||
    Number(props.detail?.specialCase) === 1;
  return {
    taskId: props.detail?.taskId || "",
    caseId: props.detail?.caseId || "",
    agentNum: props.detail?.agentNum || "",
    caseName: props.detail?.caseName || "",
    custId: props.detail?.custId || "",
    customer: props.detail?.customer || "",
    custGroupId: props.detail?.custGroupId || "",
    customerGroup: props.detail?.customerGroup || "",
    undertakingGroup: props.detail?.undertakingGroup || "",
    groupLeader: props.detail?.groupLeader || "",
    rightType: props.detail?.rightType || "",
    province: props.detail?.province || "",
    city: props.detail?.city || "",
    provinceCode: props.detail?.provinceCode || props.options.provinceCodeMap?.[props.detail?.province] || "",
    cityCode: props.detail?.cityCode || "",
    deadline: props.detail?.deadline || getDefaultTaskLimitDate(),
    assignedBy: props.detail?.assignedBy || "",
    assignedUserId: props.detail?.assignedUserId || props.detail?.createUserId || "",
    createUserId: props.detail?.createUserId || props.detail?.assignedUserId || "",
    createUserIdStr: props.detail?.assignedBy || props.detail?.createUserIdStr || "",
    assignedDate: props.detail?.assignedDate || "",
    workCategory: props.detail?.workCategory || "",
    scoreTypeId: props.detail?.scoreTypeId || "",
    investigators: props.detail?.investigators ? [...props.detail.investigators] : [],
    assigneeList: normalizeBasicAssignees((props.detail?.assigneeList || []).map((item) => ({
      ...item,
      assigneeScore: item.assigneeScore ?? item.score ?? 0,
      score: item.assigneeScore ?? item.score ?? 0,
    }))),
    rightsInfo: props.detail?.rightsInfo ? props.detail.rightsInfo.map((item) => ({ ...item })) : [],
    source: props.detail?.source || "",
    specialCase,
    instructionSummary: props.detail?.instructionSummary || "",
    background: props.detail?.background || "",
    requirement: props.detail?.requirement || "",
    refinedRequirement: props.detail?.refinedRequirement || "",
    instructionAttachments: props.detail?.instructionAttachments
      ? props.detail.instructionAttachments.map((item) => ({ ...item }))
      : [],
    reportAttachments: ((props.detail?.reportAttachments || props.detail?.attachments || []).filter(
      (item) => Number(item.bizFileType || 1) === 2,
    )).map((item, index) => ({
      uid: item.uid || item.attachmentId || item.materialId || item.address || index,
      name: item.name || item.fileName || item.materialName || "附件",
      type: item.type || item.fileType || getFileTypeLabel(item.name || item.fileName || ""),
      fileName: item.fileName || item.name || item.materialName || "",
      fileSize: item.fileSize || item.size || "",
      fileType: item.fileType || item.type || "",
      uploadTime: item.uploadTime || item.createDate || "",
      uploadUser: item.uploadUser || item.creater || item.createUserName || "",
      bizFileType: 2,
      creater: item.creater || item.createUserName || "",
      materialId: item.materialId,
      address: item.address,
      url: item.url,
    })),
    infringers: props.detail?.infringers ? props.detail.infringers.map((item) => ({ ...item })) : [],
    summary: props.detail?.summary || "",
    satisfaction: props.detail?.satisfaction === "待评价" ? "满意" : props.detail?.satisfaction || "满意",
    qualityRemark: props.detail?.qualityRemark || "",
    score: {
      baseScore: detailScore.baseScore ?? props.detail?.baseScore ?? 0,
      extraScore: detailScore.extraScore ?? 0,
      autoScore: detailScore.autoScore ?? 0,
      finalScore: detailScore.finalScore ?? props.detail?.performanceScore ?? 0,
      adjustReason: detailScore.adjustReason || "",
    },
    adjustReason: detailScore.adjustReason || "",
  };
}

async function submitWorkflowAction(actionType, auditResult) {
  if (!canDoTask.value) {
    return false;
  }
  if (actionType === "assign_task") {
    return await handleExternalAction("assign_task");
  }
  if (actionType === "pause_task" && !workflowForm.value.pauseReason) {
    ElMessage.warning("请输入搁置原因");
    return false;
  }
  if (actionType === "quality_evaluate" && !workflowForm.value.satisfaction) {
    ElMessage.warning("请先选择客户组满意度后再提交评估");
    return false;
  }
  if (actionType === "quality_evaluate" && !String(workflowForm.value.qualityRemark || "").trim()) {
    ElMessage.warning("请先填写评价备注后再提交评估");
    return false;
  }
  if (actionType === "adjust_score" && !workflowForm.value.adjustmentReason) {
    ElMessage.warning("请输入调整理由");
    return false;
  }

  const reportPayload = actionType === "complete_task"
    ? buildReportSubmitPayload()
    : {};
  return await dispatchSubmitAction({
    actionType,
    auditResult,
    ...workflowForm.value,
    ...reportPayload,
  });
}

function removeBasicAttachment(index) {
  if (!canEditBasicInfo.value) {
    return;
  }
  basicEditForm.value.instructionAttachments.splice(index, 1);
}

async function removeReportAttachment(index) {
  if (!canEditReportInfo.value) {
    return;
  }
  const row = basicEditForm.value.reportAttachments[index];
  if (!row) {
    return;
  }
  if (!row.materialId) {
    basicEditForm.value.reportAttachments.splice(index, 1);
    return;
  }
  const caseId = row.caseId || basicEditForm.value.caseId || props.detail?.caseId;
  if (!caseId) {
    ElMessage.warning("缺少案件ID，无法删除附件");
    return;
  }
  try {
    await deleteMaterialById(
      {
        materialList: [
          {
            caseId,
            materialId: row.materialId,
          },
        ],
      },
    );
    basicEditForm.value.reportAttachments.splice(index, 1);
    ElMessage.success("删除成功");
  } catch {
    ElMessage.error("删除失败");
    return;
  }
}

function addBasicRightRow() {
  if (!canEditBasicInfo.value) {
    return;
  }
  basicEditForm.value.rightsInfo.push({ name: "", number: "", className: "" });
}

function removeBasicRightRow(index) {
  if (!canEditBasicInfo.value) {
    return;
  }
  basicEditForm.value.rightsInfo.splice(index, 1);
}

function addBasicInfringerRow() {
  if (!canEditBasicInfo.value) {
    return;
  }
  basicEditForm.value.infringers.push({ name: "", address: "" });
}

function removeBasicInfringerRow(index) {
  if (!canEditBasicInfo.value) {
    return;
  }
  basicEditForm.value.infringers.splice(index, 1);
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

function handleWorkflowScoreTypeChange(value) {
  const target = findScoreTypeOption(value);
  workflowForm.value.workCategory = formatScoreTypeLabel(value) || target?.subCategoryName || "";
}

function handleBasicScoreTypeChange(value) {
  const target = findScoreTypeOption(value);
  basicEditForm.value.workCategory = formatScoreTypeLabel(value) || target?.subCategoryName || "";
}

async function handleBasicQueryCaseInfo() {
  if (!basicEditForm.value.agentNum) {
    ElMessage.warning("请输入案件文号");
    return;
  }
  caseQueryLoading.value = true;
  try {
    const res = await getInvestigationProtectionCaseInfo(
      { agentNum: basicEditForm.value.agentNum },
      { isLoading: true },
    );
    fillBasicCaseInfo(res.data || {});
    ElMessage.success("案件信息已带出");
  } finally {
    caseQueryLoading.value = false;
  }
}

function fillBasicCaseInfo(data) {
  basicEditForm.value.caseId = data.caseId || basicEditForm.value.caseId;
  basicEditForm.value.agentNum = data.agentNum || basicEditForm.value.agentNum;
  basicEditForm.value.caseName = data.caseName || basicEditForm.value.caseName;
  basicEditForm.value.custId = data.custId || basicEditForm.value.custId;
  basicEditForm.value.customer = data.custName || data.customer || basicEditForm.value.customer;
  basicEditForm.value.custGroupId = data.custGroupId || basicEditForm.value.custGroupId;
  basicEditForm.value.customerGroup = data.custGroupName ||
    data.custGroup ||
    data.customerGroup ||
    basicEditForm.value.customerGroup;
  basicEditForm.value.rightType = data.rightType || basicEditForm.value.rightType;
  const caseName = data.caseName || basicEditForm.value.caseName || "";
  const rightsSource = data.rights || data.rightsInfo || [];
  basicEditForm.value.rightsInfo = normalizeBasicRights(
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
  basicEditForm.value.infringers = normalizeBasicInfringers(data.infringers);
}

function normalizeBasicRights(list = []) {
  const normalized = (Array.isArray(list) ? list : []).map((item) => ({
    taskRightId: item.taskRightId,
    name: item.name || item.rightName || "",
    number: item.number || item.rightNo || "",
    className: item.className || item.tmCategory || "",
  }));
  return normalized.length ? normalized : [{ name: "", number: "", className: "" }];
}

function normalizeBasicInfringers(list = []) {
  const normalized = (Array.isArray(list) ? list : []).map((item) => ({
    infringerId: item.infringerId,
    name: item.name || item.infringerName || "",
    address: item.address || item.infringerAddress || "",
  }));
  return normalized.length ? normalized : [{ name: "", address: "" }];
}

function addBasicAssigneeRow() {
  if (!canEditAssignInfo.value && !canDoTask.value) {
    return;
  }
  basicEditForm.value.assigneeList.push({
    userId: "",
    userName: "",
    name: "",
    workGroupId: "",
    workGroupName: "",
    addDate: new Date().toISOString().slice(0, 10),
  });
}

function removeBasicAssigneeRow(index) {
  if (!canEditAssignInfo.value && !canDoTask.value) {
    return;
  }
  basicEditForm.value.assigneeList.splice(index, 1);
}

function addScoreAssigneeRow() {
  if (!canEditScoreInfo.value) {
    return;
  }
  basicEditForm.value.assigneeList.push({
    assigneeId: "",
    userId: "",
    userName: "",
    name: "",
    workGroupId: "",
    workGroupName: "",
    score: 0,
    assigneeScore: 0,
    addDate: new Date().toISOString().slice(0, 10),
    isNewScoreAssignee: true,
  });
}

function removeScoreAssigneeRow(row) {
  if (!canEditScoreInfo.value) {
    return;
  }
  const list = Array.isArray(basicEditForm.value.assigneeList) ? basicEditForm.value.assigneeList : [];
  const idx = list.findIndex((item) =>
    item === row ||
    (item.userId && row.userId && String(item.userId) === String(row.userId) && item.addDate === row.addDate),
  );
  if (idx >= 0) {
    list.splice(idx, 1);
  }
}

function isScoreAssigneeEditable(row) {
  return row?.isNewScoreAssignee === true;
}

function syncScoreAssigneeValue(row) {
  const score = Number(row.assigneeScore ?? row.score ?? 0);
  row.assigneeScore = score;
  row.score = score;
}

async function handleBasicProvinceChange() {
  basicEditForm.value.provinceCode = props.options.provinceCodeMap?.[basicEditForm.value.province] || "";
  basicEditForm.value.city = "";
  basicEditForm.value.cityCode = "";
  await ensureCityList(basicEditForm.value.province);
}

function handleBasicCityChange() {
  basicEditForm.value.cityCode = getCityCode(basicEditForm.value.province, basicEditForm.value.city);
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

async function handleBasicAttachmentChange(uploadFile) {
  if (!canEditBasicInfo.value) {
    return;
  }
  if (!uploadFile?.raw) {
    return;
  }
  if (uploadFile.raw.size > REPORT_ATTACHMENT_MAX_SIZE) {
    ElMessage.warning(`单个文件大小不能超过 ${REPORT_ATTACHMENT_MAX_SIZE_TEXT}`);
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
    basicEditForm.value.instructionAttachments.unshift({
      uid: material.materialId || uploadFile.uid || `${Date.now()}-${Math.random()}`,
      name: material.materialName || material.fileName || uploadFile.name,
      type: material.fileType || getFileTypeLabel(uploadFile.name),
      fileName: material.fileName || material.materialName || uploadFile.name,
      fileSize: formatDisplayFileSize(material.fileSize || material.size || uploadFile.raw.size),
      fileType: material.fileType || getFileTypeLabel(uploadFile.name),
      uploadTime: material.createDate || formatNowTime(),
      uploadUser: material.creater || basicEditForm.value.assignedBy,
      creater: material.creater || material.createUserName || "",
      bizFileType: 1,
      materialId: material.materialId,
      address: material.address,
      url: localUrl,
    });
    ElMessage.success("附件上传成功");
  } catch {
    URL.revokeObjectURL(localUrl);
  }
}

function getReportUploadFileKey(uploadFile = {}) {
  return uploadFile.uid ||
    [
      uploadFile.name || "",
      uploadFile.raw?.size || "",
      uploadFile.raw?.lastModified || "",
    ].join("-");
}

function showReportUploadSuccess() {
  if (!reportUploadSuccessCount) {
    return;
  }
  const count = reportUploadSuccessCount;
  reportUploadSuccessCount = 0;
  ElMessage.success(count > 1 ? `成功上传 ${count} 个附件` : "附件上传成功");
}

function queueReportUploadSuccess() {
  reportUploadSuccessCount += 1;
  if (reportUploadMessageTimer) {
    clearTimeout(reportUploadMessageTimer);
  }
  reportUploadMessageTimer = setTimeout(() => {
    showReportUploadSuccess();
    reportUploadMessageTimer = null;
  }, 120);
}

async function uploadReportAttachment(uploadFile) {
  if (!canEditReportInfo.value) {
    return false;
  }
  if (!uploadFile?.raw) {
    return false;
  }
  if (uploadFile.raw.size > REPORT_ATTACHMENT_MAX_SIZE) {
    ElMessage.warning(`单个文件大小不能超过 ${REPORT_ATTACHMENT_MAX_SIZE_TEXT}`);
    return false;
  }
  const localUrl = URL.createObjectURL(uploadFile.raw);
  try {
    const res = await uploadInvestigationProtectionMaterial(
      uploadFile.raw,
      {
        subject: "调查保护指令报告",
        materialTypeId: 181,
        objType: 50,
        objInstId: props.detail?.invtId,
        caseIds: props.detail?.caseId ? [props.detail.caseId] : [],
      },
      { isLoading: true },
    );
    const material = Array.isArray(res.data) ? res.data[0] : res.data || {};
    basicEditForm.value.reportAttachments.unshift({
      uid: material.materialId || uploadFile.uid || `${Date.now()}-${Math.random()}`,
      name: material.materialName || material.fileName || uploadFile.name,
      type: material.fileType || getFileTypeLabel(uploadFile.name),
      fileName: material.fileName || material.materialName || uploadFile.name,
      fileSize: formatDisplayFileSize(material.fileSize || material.size || uploadFile.raw.size),
      fileType: material.fileType || getFileTypeLabel(uploadFile.name),
      uploadTime: material.createDate || formatNowTime(),
      uploadUser: material.creater || basicEditForm.value.assignedBy ,
      creater: material.creater || material.createUserName || "",
      bizFileType: 2,
      materialId: material.materialId,
      address: material.address,
      url: localUrl,
    });
    return true;
  } catch {
    URL.revokeObjectURL(localUrl);
    ElMessage.error("附件上传失败，请重试");
    return false;
  }
}

async function handleReportAttachmentChange(uploadFile) {
  const fileKey = getReportUploadFileKey(uploadFile);
  if (!fileKey || reportUploadingFileKeys.has(fileKey)) {
    return;
  }
  reportUploadingFileKeys.add(fileKey);
  try {
    const success = await uploadReportAttachment(uploadFile);
    if (success) {
      queueReportUploadSuccess();
    }
  } finally {
    reportUploadingFileKeys.delete(fileKey);
  }
}

function buildAttachmentPayload(list = [], bizFileType = 1) {
  return (Array.isArray(list) ? list : []).map((item, index) => ({
    attachmentId: item.attachmentId,
    materialId: item.materialId,
    fileName: item.fileName || item.name || `attachment-${index + 1}`,
    address: item.address || item.filePath || item.url || "",
    fileSize: item.fileSize || item.size || "",
    fileType: item.fileType || item.type || getFileTypeLabel(item.fileName || item.name || ""),
    creater: item.creater || item.uploadUser || "",
    bizFileType,
    sortNo: index + 1,
  }));
}

function openReportGenerateDialog() {
  if (!canEditReportInfo.value) {
    return;
  }
  reportGenerateVisible.value = true;
}

function confirmGenerateReport() {
  if (!canEditReportInfo.value) {
    return;
  }
  reportGenerateVisible.value = false;
  ElMessage.success("正式报告生成已预留，待接入模板生成接口。");
}

function splitDateTime(value = "") {
  const text = String(value || "").trim();
  if (!text || text === "-") {
    return { date: "-", time: "-" };
  }
  const [date = text, time = "-"] = text.split(" ");
  return { date, time };
}

function getCurrentUserDisplayName() {
  return props.currentUser?.fullname ||
    props.currentUser?.fullName ||
    props.currentUser?.userName ||
    props.currentUser?.nickName ||
    props.currentUser?.name ||
    "当前用户";
}

function handleViewLimit() {
  ElMessage.info("时限详情查看能力已预留。");
}

function openRemindFeedbackDialog(row) {
  activeRemindRow.value = row;
  remindFeedbackForm.value = row?.feedbackContent || "";
  remindFeedbackDialogVisible.value = true;
}

function submitRemindFeedback() {
  const content = String(remindFeedbackForm.value || "").trim();
  if (!content) {
    ElMessage.warning("请输入反馈内容");
    return;
  }
  const target = activeRemindRow.value;
  if (!target) {
    return;
  }
  const nowTime = formatNowTime();
  const targetIndex = remindRows.value.findIndex((item) => item.id === target.id);
  if (targetIndex < 0) {
    return;
  }
  remindRows.value[targetIndex] = {
    ...remindRows.value[targetIndex],
    feedbackContent: content,
    feedbackUser: getCurrentUserDisplayName(),
    feedbackTime: nowTime,
  };
  activeRemindRow.value = remindRows.value[targetIndex];
  remindFeedbackDialogVisible.value = false;
  ElMessage.success("反馈已记录");
}

function getAttachmentAddress(row = {}) {
  return row.address || row.filePath || row.path || "";
}

function getAttachmentDisplayName(row = {}) {
  return row.fileName || row.name || row.materialName || getAttachmentAddress(row) || row.url || "";
}

function getAttachmentExtension(row = {}) {
  const source = `${getAttachmentDisplayName(row)} ${getAttachmentAddress(row)} ${row.url || ""} ${row.fileType || row.type || ""}`.toLowerCase();
  const fileSources = [getAttachmentDisplayName(row), getAttachmentAddress(row), row.url || ""];
  for (const item of fileSources) {
    const fileName = item.split("?")[0];
    const ext = fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
    if (ext) {
      return ext;
    }
  }
  if (source.includes("word")) {
    return "docx";
  }
  if (source.includes("pdf")) {
    return "pdf";
  }
  return "";
}

function isWordAttachment(row) {
  return ["doc", "docx"].includes(getAttachmentExtension(row));
}

function isPdfAttachment(row) {
  return getAttachmentExtension(row) === "pdf";
}

function isImageAttachment(row) {
  return ["jpg", "jpeg", "png"].includes(getAttachmentExtension(row));
}

function shouldUseOfficePreview(row, address) {
  const ext = getAttachmentExtension(row);
  return Boolean(getProgID(address)) || ["xls", "xlsx", "ppt", "pptx", "eml", "msg"].includes(ext);
}

function buildPreviewUrl(address, row = {}) {
  const flag = row.mailId ? "mailId" : row.materialId ? "materialId" : "";
  const query = flag ? `&${flag}=${row[flag]}` : "";
  return `/preView?address=ipdoc${address.replace(/&/g, "%26")}${query}`.replace(/[+]/g, "%2B");
}

function openIpdocFile(address) {
  window.open(`/ipdoc${address}`.replace(/[+]/g, "%2B"));
}

async function handleViewAttachment(row) {
  if (isWordAttachment(row)) {
    await previewWordAttachment(row);
    return;
  }
  if (row?.url && !getAttachmentAddress(row)) {
    window.open(row.url);
    return;
  }
  const address = getAttachmentAddress(row);
  if (!address) {
    ElMessage.warning("暂无可查看的附件地址");
    return;
  }
  if (isPdfAttachment(row) || isImageAttachment(row)) {
    openIpdocFile(address);
    return;
  }
  if (shouldUseOfficePreview(row, address)) {
    window.open(buildPreviewUrl(address, row));
    return;
  }
  window.open(buildPreviewUrl(address, row));
}

async function previewWordAttachment(row) {
  const address = getAttachmentAddress(row);
  if (!address) {
    ElMessage.warning("暂无可查看的Word附件地址");
    return;
  }
  try {
    const res = await viewInvestigationProtectionMaterialPdf(
      { address },
      { isLoading: true },
    );
    const pdfAddress = res?.data?.pdfAddress;
    if (!pdfAddress) {
      ElMessage.warning("Word文档转PDF失败，请下载后查看");
      return;
    }
    openIpdocFile(pdfAddress);
  } catch {
    ElMessage.error("Word文档转PDF失败，请下载后查看");
  }
}

function handleAttachmentInfoClick(row) {
  if (isWordAttachment(row)) {
    return;
  }
  handleViewAttachment(row);
}

function handleAttachmentNameClick(row) {
  if (isWordAttachment(row)) {
    openWordAttachmentInWebdav(row);
    return;
  }
  handleViewAttachment(row);
}

async function openWordAttachmentInWebdav(row) {
  const address = getAttachmentAddress(row);
  if (!address) {
    ElMessage.warning("暂无可打开的Word附件地址");
    return;
  }
  try {
    const res = await recordInvestigationProtectionOnlineEdit(
      {
        materialId: row.materialId,
        address,
        fileName: row.fileName || row.name || "",
      },
      { isLoading: true },
    );
    const data = res?.data || {};
    const webDavUrl = data.webDavUrl || data.webdavUrl || data.address || data.filePath || address;
    doEditInOffice(webDavUrl, getProgID(webDavUrl));
  } catch {
    ElMessage.error("Word文档在线打开失败，请下载后查看");
  }
}

function handleDownloadAttachment(row) {
  if (row?.url) {
    const link = document.createElement("a");
    link.href = row.url;
    link.setAttribute("download", row.name || "附件");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }
  if (!row?.address) {
    ElMessage.warning("暂无可下载的附件地址");
    return;
  }
  const link = document.createElement("a");
  link.href = `/ipdoc${row.address}`;
  link.setAttribute("download", row.name || "附件");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getStatusTagType(value) {
  if (["已结案", "完成任务", "生成报告", "质量评估"].includes(value)) {
    return "success";
  }
  if (["执行中", "绩效调整", "绩效审核"].includes(value)) {
    return "primary";
  }
  if (["已搁置", "待接受"].includes(value)) {
    return "warning";
  }
  return "info";
}

function getScoreStatusTagType(value) {
  if (["已生效", "审核通过"].includes(value)) {
    return "success";
  }
  if (["待审核", "待评分"].includes(value)) {
    return "warning";
  }
  return value ? "primary" : "info";
}

function buildCommunicationMember(member = {}) {
  const roles = member.roles?.length ? member.roles : splitCommunicationRoles(member.role);
  const name = member.name || "-";
  return {
    ...member,
    name,
    roles,
    isCurrent: isCurrentCommunicationMember(name, roles),
    badgeClass: getCommunicationMemberBadgeClass(roles[0] || member.role || ""),
    avatarClass: getCommunicationAvatarClass(name),
  };
}

function isCurrentCommunicationMember(name = "", roles = []) {
  const roleText = roles.join(",");
  return roleText.includes("当前处理人") ||
    name === currentTodo.value?.user ||
    name === props.detail?.assignedBy;
}

function getCommunicationMemberBadgeClass(value = "") {
  const text = `${value}`;
  if (text.includes("管理小组") || text.includes("管理")) {
    return "is-management";
  }
  if (text.includes("组长")) {
    return "is-leader";
  }
  if (text.includes("调查员") || text.includes("执行人员") || text.includes("协助人员")) {
    return "is-investigator";
  }
  if (text.includes("创建人") || text.includes("创建")) {
    return "is-creator";
  }
  return "is-related";
}

function getCommunicationAvatarClass(name = "") {
  const seed = `${name || "member"}`.charCodeAt(0) || 0;
  return `avatar-color-${seed % 6}`;
}

function splitCommunicationRoles(value = "") {
  return `${value || "相关人员"}`
    .split(/[,，、/]/)
    .map((item) => item.trim())
    .filter(Boolean);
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

function getAttachmentIconColorClass(row) {
  const name = `${row?.name || row?.address || row?.fileType || row?.type || ""}`.toLowerCase();
  if (name.endsWith(".pdf") || name.includes("pdf")) {
    return "file-icon-pdf";
  }
  if (name.endsWith(".doc") || name.endsWith(".docx") || name.includes("word")) {
    return "file-icon-word";
  }
  if (name.endsWith(".xls") || name.endsWith(".xlsx") || name.includes("excel")) {
    return "file-icon-excel";
  }
  if (name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png") || name.includes("image")) {
    return "file-icon-image";
  }
  return "file-icon-default";
}

function normalizeCommunicationFiles(list = []) {
  return (Array.isArray(list) ? list : []).map((item, index) => {
    const displaySize = formatDisplayFileSize(item.fileSize || item.size);
    return {
      id: item.id || item.fileId || item.materialId || item.attachmentId || index,
      fileId: item.fileId || item.id,
      fileName: item.fileName || item.materialName || item.name || "",
      fileSize: displaySize,
      fileType: item.fileType || item.type || "",
      name: item.fileName || item.materialName || item.name || item.address || "附件",
      size: displaySize,
      uploadTime: item.uploadTime || item.createDate || item.time || "",
      address: item.address || item.filePath || item.path || "",
      url: item.url,
      materialId: item.materialId,
      type: item.fileType || item.type,
    };
  }).filter((item) => item.name);
}

function buildCommunicationAttachmentPayload(file = {}) {
  return {
    fileId: file.fileId,
    materialId: file.materialId,
    fileName: file.fileName || file.name || "",
    fileSize: file.fileSize || file.size || "",
    fileType: file.fileType || file.type || getFileTypeLabel(file.fileName || file.name || ""),
    address: file.address || file.url || "",
  };
}

function getAvatarText(name = "") {
  const value = `${name || ""}`.trim();
  return value ? value.slice(-2) : "-";
}

function getCommunicationCurrentUser() {
  return props.currentUser?.name ||
    props.currentUser?.userName ||
    props.currentUser?.fullname ||
    props.currentUser?.fullName ||
    props.currentUser?.nickName ||
    props.detail?.assignedBy ||
    "当前用户";
}

function getCommunicationCurrentUserId() {
  return props.currentUser?.userId ||
    props.currentUser?.id ||
    props.currentUser?.userCode ||
    "";
}

function getCurrentCommunicationMember() {
  const currentUserId = `${getCommunicationCurrentUserId() || ""}`;
  const currentUserName = `${getCommunicationCurrentUser() || ""}`;
  return communicationRelatedUserRows.value.find((item) => {
    const itemUserId = `${item.userId || item.id || item.userCode || ""}`;
    const itemUserName = `${item.userName || item.name || item.fullname || item.fullName || item.nickName || ""}`;
    return Boolean(
      (currentUserId && itemUserId && currentUserId === itemUserId) ||
      (currentUserName && itemUserName && currentUserName === itemUserName),
    );
  }) || null;
}

function getCurrentCommunicationRoleName() {
  const member = getCurrentCommunicationMember();
  return member?.roleName || "";
}

function isOwnCommunication(item = {}) {
  const currentUser = getCommunicationCurrentUser();
  return Boolean(item.isOwn || item.self || item.createUserName === currentUser || item.operator === currentUser || item.operatorName === currentUser);
}

function startReply(item, parent) {
  communicationReplyTarget.value = {
    ...item,
    parentCommentId: parent?.commentId || parent?.id || item.commentId || item.id,
  };
  communicationInput.value = `回复 ${item.operator || "-"}：`;
}

function cancelCommunicationReply() {
  communicationReplyTarget.value = null;
  communicationInput.value = "";
}

async function sendCommunicationRecord() {
  const content = communicationInput.value.trim();
  if (!content) {
    return;
  }
  const invtId = props.detail?.invtId;
  if (!invtId) {
    ElMessage.warning("缺少任务ID，无法发送沟通记录");
    return;
  }
  try {
    await createInvestigationProtectionCommunication(
      {
        invtId,
        parentId: communicationReplyTarget.value?.parentCommentId || "",
        content,
        roleName: getCurrentCommunicationRoleName(),
        attachments: communicationDraftAttachments.value.map((item) => buildCommunicationAttachmentPayload(item)),
      },
      { isLoading: true },
    );
    communicationInput.value = "";
    communicationReplyTarget.value = null;
    communicationDraftAttachments.value = [];
    await fetchCommunicationRecords();
    ElMessage.success("发送成功");
  } catch {
    ElMessage.error("发送失败");
  }
}

function buildCommunicationUpdatePayload(item, content) {
  return {
    commentId: item.commentId || item.id,
    content,
    attachments: (item.attachments || []).map((file) => buildCommunicationAttachmentPayload(file)),
  };
}

function handleCommunicationCommand(command, item, parent) {
  if (command === "reply") {
    startReply(item, parent);
    return;
  }
  if (command === "edit") {
    editCommunicationItem(item);
    return;
  }
  if (command === "delete") {
    deleteCommunicationItem(item);
  }
}

async function editCommunicationItem(item) {
  try {
    const { value } = await ElMessageBox.prompt("请输入沟通内容", "编辑沟通", {
      inputValue: item.content || "",
      confirmButtonText: "保存",
      cancelButtonText: "取消",
      inputType: "textarea",
    });
    await updateInvestigationProtectionCommunication(
      buildCommunicationUpdatePayload(item, value),
      { isLoading: true },
    );
    await fetchCommunicationRecords();
    ElMessage.success("保存成功");
  } catch {
    // 用户取消编辑。
  }
}

async function deleteCommunicationItem(item) {
  try {
    await ElMessageBox.confirm("确定删除这条沟通记录吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }
  try {
    await deleteInvestigationProtectionCommunication(
      { commentId: item.commentId || item.id },
      { isLoading: true },
    );
    await fetchCommunicationRecords();
    ElMessage.success("删除成功");
  } catch {
    ElMessage.error("删除失败");
  }
}

async function handleCommunicationUpload(uploadFile) {
  const file = uploadFile.raw;
  if (!file) {
    return false;
  }
  if (file.size > REPORT_ATTACHMENT_MAX_SIZE) {
    ElMessage.warning(`单个文件大小不能超过 ${REPORT_ATTACHMENT_MAX_SIZE_TEXT}`);
    return false;
  }
  const invtId = props.detail?.invtId;
  if (!invtId) {
    ElMessage.warning("缺少任务ID，无法上传附件");
    return false;
  }
  try {
    const res = await uploadInvestigationProtectionMaterial(
      file,
      { invtId },
      { isLoading: true },
    );
    const material = Array.isArray(res.data) ? res.data[0] : res.data || {};
    const uploaded = normalizeCommunicationFiles([material])[0] || {};
    const fallbackFileType = getFileTypeLabel(uploadFile.name);
    communicationDraftAttachments.value.push({
      id: uploaded.id || uploadFile.uid || `draft-${Date.now()}`,
      fileId: uploaded.fileId,
      materialId: uploaded.materialId || material.materialId,
      fileName: uploaded.fileName || material.fileName || material.materialName || uploadFile.name,
      fileSize: uploaded.fileSize || formatDisplayFileSize(material.fileSize || material.size || file.size),
      fileType: uploaded.fileType || material.fileType || fallbackFileType,
      name: uploaded.name || uploadFile.name,
      size: uploaded.size || formatDisplayFileSize(material.fileSize || material.size || file.size),
      uploadTime: uploaded.uploadTime || formatNowTime(),
      address: uploaded.address || material.address || material.filePath || "",
      url: uploaded.url,
      type: uploaded.type || fallbackFileType,
    });
    ElMessage.success("附件上传成功");
  } catch {
    ElMessage.error("附件上传失败");
  }
  return false;
}

function removeCommunicationDraftAttachment(id) {
  const target = communicationDraftAttachments.value.find((item) => item.id === id);
  if (target?.url) {
    URL.revokeObjectURL(target.url);
  }
  communicationDraftAttachments.value = communicationDraftAttachments.value.filter((item) => item.id !== id);
}

function formatFileSize(size = 0) {
  if (!size) {
    return "-";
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

function parseFileSizeToBytes(value) {
  if (value === undefined || value === null || value === "") {
    return 0;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  const text = `${value}`.trim().toUpperCase();
  const matched = text.match(/^([\d.]+)\s*(B|KB|MB|GB|TB)?$/);
  if (!matched) {
    const numeric = Number(text);
    return Number.isFinite(numeric) ? numeric : 0;
  }
  const amount = Number(matched[1]);
  const unit = matched[2] || "B";
  const unitMap = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
    TB: 1024 * 1024 * 1024 * 1024,
  };
  return Number.isFinite(amount) ? amount * (unitMap[unit] || 1) : 0;
}

function mentionCommunicationMember() {
  const target = communicationMembers.value[0]?.name;
  if (target) {
    communicationInput.value = `${communicationInput.value}@${target} `;
  }
}

function openCommunicationFile(file) {
  if (file?.address || file?.url) {
    handleViewAttachment(file);
    return;
  }
  ElMessage.info("暂无附件地址");
}

function getFileTypeLabel(fileName = "") {
  const extension = fileName.includes(".")
    ? fileName.split(".").pop().toUpperCase()
    : "其他";
  return extension || "其他";
}

function buildBasicDraftPayload(value = basicEditForm.value) {
  const assigneeList = buildSubmitAssignees(value.assigneeList);
  const instructionAttachments = buildAttachmentPayload(value.instructionAttachments || [], 1);
  const reportAttachments = buildAttachmentPayload(value.reportAttachments || [], 2);
  return {
    ...value,
    isSpecial: value.specialCase ? 1 : 0,
    taskLimitDate: basicDeadlineCleared.value && !value.deadline
      ? undefined
      : value.deadline || getDefaultTaskLimitDate(),
    _taskLimitDateCleared: basicDeadlineCleared.value && !value.deadline,
    assigneeList,
    assignees: assigneeList,
    investigators: assigneeList.map((item) => item.userName).filter(Boolean),
    infringers: value.infringers.filter((item) => item.name || item.address),
    rightsInfo: value.rightsInfo.filter((item) => item.name || item.number || item.className),
    summary: value.summary || "",
    attachments: [...instructionAttachments, ...reportAttachments],
    reportAttachments,
    satisfaction: value.satisfaction,
    qualityRemark: value.qualityRemark,
    score: {
      ...(props.detail?.score || {}),
      ...(value.score || {}),
      finalScore: editScoreFinalScore.value,
      adjustReason: value.adjustReason || "",
    },
  };
}

function buildReportSubmitPayload() {
  const draftPayload = buildBasicDraftPayload();
  return {
    summary: draftPayload.summary,
    attachments: draftPayload.attachments,
    reportAttachments: draftPayload.reportAttachments,
  };
}

watch(
  () => workflowForm.value.extraHandlers,
  () => {
    syncWorkflowPersonScores();
  },
  { deep: true },
);

watch(
  basicEditForm,
  (value) => {
    if (!props.editMode) {
      return;
    }
    emit("update-basic", buildBasicDraftPayload(value));
  },
  { deep: true },
);

defineExpose({
  handleExternalAction,
});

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
.task-detail-tabs {
  padding: 10px 12px 0;

  :deep(.el-tabs__header) {
    margin-bottom: 10px;
    background: #fff;
    padding: 0 6px;
    border-bottom: 1px solid #e8edf5;
  }

  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background: #e8edf5;
  }

  :deep(.el-tabs__item) {
    height: 38px;
    font-size: 13px;
    font-weight: 500;
    color: #4b5563;
  }

  :deep(.el-tabs__item.is-active) {
    color: #2f5bea;
  }

  .info-section {
    padding: 12px 14px;
    margin-bottom: 10px;
    background: #fff;
    border: 1px solid #e8edf5;
    border-radius: 6px;
    box-shadow: none;
  }

  .section-title {
    margin-bottom: 10px;
    font-size: 13px;
    font-weight: 600;
    color: #1f2937;
  }

  .section-title-with-action {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .section-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    .section-title {
      margin-bottom: 0;
    }
  }

  .sub-section-title {
    margin: 14px 0 8px;
    font-size: 12px;
    font-weight: 600;
    color: #4b5563;
  }

  .section-table {
    margin-top: 10px;
  }

  .multiline-content {
    min-height: 24px;
    line-height: 1.7;
    white-space: pre-wrap;
    color: #303133;
  }

  .compact-text-block {
    margin-bottom: 0;
  }

  .report-generate-dialog {
    .report-dialog-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
      color: #606266;
      font-size: 12px;

      span {
        padding: 4px 8px;
        background: #f5f7fa;
        border: 1px solid #ebeef5;
        border-radius: 4px;
      }
    }
  }

  .basic-detail-page {
    border: none;

    :deep(.el-collapse-item) {
      margin-bottom: 14px;
      overflow: hidden;
      background: #fff;
      border: 1px solid #edf0f5;
      border-radius: 8px;
      box-shadow: 0 8px 20px rgba(31, 41, 55, 0.04);
    }

    :deep(.el-collapse-item__header) {
      height: auto;
      min-height: 46px;
      padding: 0 16px;
      border-bottom: 1px solid #eef1f6;
      color: #1f2937;
      font-size: 15px;
      font-weight: 700;
    }

    :deep(.el-collapse-item__wrap) {
      border-bottom: none;
    }

    :deep(.el-collapse-item__content) {
      padding: 14px 16px 16px;
    }
  }

  .collapse-title {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;

    span {
      flex: none;
    }

    em {
      overflow: hidden;
      color: #6b7280;
      font-size: 12px;
      font-style: normal;
      font-weight: 400;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .collapse-title-action {
    width: 100%;
  }

  .collapse-extra-action {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
  }

  .report-action {
    justify-content: flex-start;
    margin-top: 10px;
    margin-bottom: 0;
  }

  .overview-table {
    width: 100%;
    table-layout: fixed;
    border: 1px solid #eef1f6;
    border-radius: 6px;
    overflow: hidden;

    th,
    td {
      padding: 9px 12px;
      border-bottom: 1px solid #eef1f6;
      color: #1f2937;
      font-size: 14px;
      vertical-align: middle;
    }

    th {
      width: 12%;
      color: #6b7280;
      font-weight: 600;
      background: #f8fafc;
    }

    td {
      width: 38%;
    }

    tr:last-child th,
    tr:last-child td {
      border-bottom: none;
    }
  }

  .view-overview-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .view-overview-card,
  .view-field-item {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-width: 0;
    background: #fbfcff;
    border: 1px solid #edf1f7;
    border-radius: 8px;
  }

  .view-overview-card {
    min-height: 70px;
    padding: 12px 14px;
  }

  .view-overview-card span,
  .view-field-item span {
    margin-bottom: 6px;
    color: #6b7280;
    font-size: 13px;
    line-height: 1.3;
  }

  .view-overview-card strong,
  .view-field-item strong {
    overflow: hidden;
    color: #1f2937;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.45;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .view-overview-card.task-no strong {
    color: #1d4ed8;
    font-size: 16px;
  }

  .final-score-cell {
    color: #c2410c;
    font-size: 18px;
    font-weight: 700;
  }

  .business-card {
    padding: 16px;
    background: #fff;
    border: 1px solid #edf0f5;
    border-radius: 8px;
    box-shadow: 0 8px 20px rgba(31, 41, 55, 0.04);
  }

  .business-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .business-card-title {
    font-size: 15px;
    font-weight: 700;
    color: #1f2937;
    line-height: 1.4;
  }

  .business-card-subtitle {
    margin-top: 3px;
    color: #6b7280;
    font-size: 12px;
  }

  .overview-card {
    border-color: #dbeafe;
    background: linear-gradient(180deg, #f8fbff 0%, #fff 56%);
  }

  .overview-summary {
    display: grid;
    grid-template-columns: 1.4fr repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .summary-item,
  .field-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }

  .summary-item {
    min-height: 68px;
    justify-content: center;
    padding: 10px 12px;
    background: rgba(255, 255, 255, 0.72);
    border: 1px solid #edf0f5;
    border-radius: 6px;
  }

  .summary-item strong,
  .field-item strong {
    overflow: hidden;
    color: #111827;
    font-size: 14px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .summary-label,
  .field-item span {
    color: #6b7280;
    font-size: 14px;
  }

  .task-no strong {
    font-size: 16px;
    color: #1d4ed8;
  }

  .score-highlight {
    min-width: 120px;
    padding: 10px 14px;
    text-align: right;
    background: #fef7ed;
    border: 1px solid #fed7aa;
    border-radius: 8px;
  }

  .score-label {
    display: block;
    margin-bottom: 3px;
    color: #9a3412;
    font-size: 12px;
  }

  .score-highlight strong {
    color: #c2410c;
    font-size: 26px;
    line-height: 1;
  }

  .field-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px 18px;
    margin-top: 12px;
  }

  .view-field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 14px;
    margin-top: 2px;
  }

  .field-grid.single-line {
    grid-template-columns: minmax(0, 1fr);
  }

  .view-field-grid.single-line {
    grid-template-columns: minmax(0, 1fr);
  }

  .field-item.wide {
    grid-column: span 2;
  }

  .view-field-item {
    min-height: 66px;
    padding: 10px 12px;
  }

  .view-field-item.wide {
    grid-column: span 2;
  }

  .sub-section-title {
    margin: 18px 0 8px;
    font-size: 14px;
    font-weight: 600;
    color: #4b5563;
  }

  .compact-business-table {
    width: 100%;
    font-size: 14px;
    border: 1px solid #eef1f6;
    border-radius: 6px;
    overflow: hidden;

    :deep(.el-table__inner-wrapper::before),
    :deep(.el-table__border-left-patch) {
      display: none;
    }

    :deep(th.el-table__cell) {
      background: #f8fafc;
      color: #4b5563;
      font-size: 14px;
      font-weight: 600;
    }

    :deep(td.el-table__cell) {
      font-size: 14px;
    }

    :deep(.cell) {
      padding: 0 8px;
      line-height: 1.45;
    }

    :deep(.el-table__cell) {
      padding: 6px 0;
      border-bottom-color: #eef1f6;
    }
  }

  .text-panel-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 14px;
  }

  .text-panel {
    padding: 12px;
    background: #f8fafc;
    border: 1px solid #eef1f6;
    border-radius: 6px;
  }

  .task-requirement-panel {
    margin-top: 14px;
  }

  .compact-business-table + .text-panel {
    margin-top: 12px;
  }

  .text-panel p {
    margin: 0;
    color: #374151;
    font-size: 14px;
    line-height: 1.75;
    white-space: pre-wrap;
  }

  .text-title {
    font-size: 14px;
  }

  .special-case-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: fit-content;
    font-size: 14px;
    font-weight: 600;

    &.is-normal {
      height: 22px;
      padding: 0 7px;
      font-size: 13px;
      font-weight: 500;
    }
  }

  .basic-edit-form {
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
    :deep(.el-select__placeholder) {
      font-size: 14px;
    }

    :deep(.el-textarea__inner) {
      min-height: 72px !important;
      padding-top: 8px;
      line-height: 1.55;
    }
  }

  .edit-block-form {
    margin-top: 14px;
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 22px;
    align-items: start;
  }

  .case-grid,
  .instruction-field-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }

  .case-no-field {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    width: 100%;
  }

  .place-select-group {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 10px;
    width: 100%;
  }

  .stack-text-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 22px;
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
    grid-template-columns: 32px minmax(0, 1fr) 34px;
    gap: 10px;
    align-items: center;
    padding: 10px;
  }

  .inline-card-index {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #eef4ff;
    color: #2563eb;
    font-size: 13px;
    font-weight: 700;
    line-height: 24px;
    text-align: center;
  }

  .inline-card-fields {
    display: grid;
    gap: 10px;
  }

  .rights-fields,
  .assignee-fields {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .infringer-fields {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  }

  .icon-danger-button {
    font-size: 18px;
  }

  .soft-empty {
    padding: 14px;
    color: #909399;
    font-size: 14px;
    text-align: center;
    background: #fbfcff;
    border: 1px dashed #d8dee9;
    border-radius: 8px;
  }

  .instruction-upload {
    max-width: 760px;
    margin: 18px 0 10px;

    :deep(.el-upload) {
      width: 100%;
    }

    :deep(.el-upload-dragger) {
      width: 100%;
      height: 150px;
      padding: 28px 18px;
      border-color: #cdd6e4;
      background: #fbfdff;
    }
  }

  .upload-drop-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    color: #64748b;

    i {
      color: #2563eb;
      font-size: 28px;
    }
  }

  .upload-title {
    color: #1f2937;
    font-size: 14px;
    font-weight: 600;
  }

  .upload-desc {
    font-size: 12px;
    color: #94a3b8;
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

    .attachment-icon {
      width: 34px;
      height: 34px;
      font-size: 22px;
    }

    .attachment-name {
      font-size: 14px;
    }

    .attachment-meta {
      gap: 10px;
      font-size: 12px;
    }

    .attachment-actions {
      gap: 4px;

      :deep(.el-button) {
        font-size: 14px;
      }
    }
  }

  .upload-empty {
    max-width: 720px;
  }

  .attachment-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .attachment-item {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    background: #f8fafc;
    border: 1px solid #eef1f6;
    border-radius: 6px;
  }

  .view-attachment-card {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    align-items: center;
    gap: 10px;
    min-height: 58px;
    padding: 10px 12px;
    background: #fbfcff;
    border: 1px solid #edf1f7;
    border-radius: 8px;
  }

  .attachment-icon {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
  }

  .attachment-file-icon {
    font-size: 18px;
  }

  .attachment-main {
    min-width: 0;

    &.is-clickable {
      cursor: pointer;
    }
  }

  .attachment-name {
    overflow: hidden;
    color: #1f2937;
    font-size: 12px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;

    &.is-clickable {
      color: #2563eb;
      cursor: pointer;
    }
  }

  .attachment-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 3px;
    color: #6b7280;
    font-size: 11px;
  }

  .attachment-actions {
    display: flex;
    align-items: center;
    gap: 2px;

    :deep(.el-button) {
      font-size: 12px;
    }
  }

  .quality-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 260px;
    gap: 14px;
    margin-top: 12px;
  }

  .quality-main {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .score-panel {
    padding: 12px;
    background: #fff7ed;
    border: 1px solid #fed7aa;
    border-radius: 8px;
  }

  .score-panel-title {
    margin-bottom: 8px;
    color: #9a3412;
    font-weight: 700;
  }

  .score-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 0;
    color: #6b7280;
    border-bottom: 1px solid rgba(251, 146, 60, 0.22);
  }

  .score-row strong {
    color: #1f2937;
  }

  .score-row.final {
    padding-bottom: 0;
    border-bottom: none;

    strong {
      color: #c2410c;
      font-size: 22px;
    }
  }

  .overview-grid,
  .double-grid,
  .approval-grid,
  .workflow-grid-2,
  .workflow-grid-3 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .workflow-grid-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .compact-descriptions {
    :deep(.el-descriptions__table) {
      font-size: 13px;
    }

    :deep(.el-descriptions__label) {
      width: 96px;
      color: #6b7280;
      font-weight: 500;
      background: #fafbfc;
    }

    :deep(.el-descriptions__content) {
      color: #1f2937;
    }
  }

  .flow-progress-section {
    padding: 18px 20px 20px;
  }

  .flow-step-bar {
    display: grid;
    grid-template-columns: repeat(8, minmax(88px, 1fr));
    align-items: start;
    overflow-x: auto;
    padding: 8px 0 2px;
  }

  .flow-step-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 88px;
    color: #8a96aa;
    text-align: center;

    &.is-completed {
      color: #34a853;

      .flow-step-node {
        color: #34a853;
        background: #fff;
        border-color: #34a853;
      }

      .flow-step-line {
        background: #34a853;
      }

      .flow-step-name {
        color: #344054;
      }
    }

    &.is-current {
      color: #2563eb;

      .flow-step-node {
        color: #fff;
        background: linear-gradient(135deg, #4f7cff 0%, #1d5cff 100%);
        border-color: #2f6bff;
        box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
      }

      .flow-step-line {
        background: #2563eb;
      }

      .flow-step-name,
      .flow-step-extra {
        color: #1d4ed8;
        font-weight: 700;
      }
    }
  }

  .flow-step-line {
    position: absolute;
    top: 15px;
    right: 50%;
    left: -50%;
    height: 2px;
    background: repeating-linear-gradient(
      to right,
      #d6dee9 0,
      #d6dee9 6px,
      transparent 6px,
      transparent 10px
    );
  }

  .flow-step-node {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin-bottom: 10px;
    border: 2px solid #cbd5e1;
    border-radius: 50%;
    background: #fff;
    color: #8a96aa;
    font-size: 14px;
    font-weight: 700;
  }

  .flow-step-name {
    color: #5f6b7a;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
  }

  .flow-step-extra {
    min-height: 18px;
    margin-top: 5px;
    color: #34a853;
    font-size: 12px;
    line-height: 1.4;
  }

  .flow-todo-section {
    padding-bottom: 16px;
  }

  .todo-highlight-card {
    display: grid;
    grid-template-columns: 76px minmax(220px, 1.6fr) minmax(130px, 0.8fr) minmax(170px, 1fr) minmax(190px, 1fr);
    align-items: center;
    gap: 18px;
    padding: 16px 10px 14px;
    border-bottom: 1px solid #e8edf5;
  }

  .todo-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    color: #2563eb;
    background: #eef4ff;
    border-radius: 50%;
    font-size: 30px;
  }

  .todo-main,
  .todo-meta {
    min-width: 0;
  }

  .todo-label,
  .todo-meta span {
    display: block;
    margin-bottom: 6px;
    color: #7b8798;
    font-size: 13px;
  }

  .todo-title {
    color: #111827;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.35;
  }

  .todo-desc {
    margin-top: 5px;
    overflow: hidden;
    color: #667085;
    font-size: 13px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .todo-meta {
    padding-left: 20px;
    border-left: 1px solid #e8edf5;

    strong {
      display: block;
      overflow: hidden;
      color: #1f2937;
      font-size: 14px;
      font-weight: 700;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    em {
      display: block;
      margin-top: 5px;
      color: #7b8798;
      font-size: 12px;
      font-style: normal;
    }
  }

  .todo-limit strong {
    color: #f59e0b;
  }

  .todo-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    grid-column: 1 / -1;
    padding-top: 14px;

    :deep(.el-button) {
      min-width: 132px;
      border-radius: 4px;
      font-weight: 600;
    }
  }

  .flow-record-table {
    border-radius: 6px;
    overflow: hidden;

    :deep(th.el-table__cell) {
      background: #f8fafc;
      color: #596579;
      font-weight: 700;
    }

    :deep(.el-table__cell) {
      padding: 10px 0;
    }
  }

  .record-node-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;

    strong {
      color: #1f2937;
      font-weight: 700;
    }
  }

  .record-dot {
    flex: none;
    width: 14px;
    height: 14px;
    border: 3px solid #fff;
    border-radius: 50%;
    background: #34a853;
    box-shadow: 0 0 0 1px #34a853;

    &.is-processing {
      background: #2563eb;
      box-shadow: 0 0 0 1px #2563eb;
    }
  }

  .flow-dialog-form {
    max-height: 62vh;
    overflow-y: auto;
    padding-right: 4px;
  }

  .flow-dialog-subtitle {
    margin-top: 4px;
  }

  .flow-assignee-table {
    width: 100%;

    :deep(.el-select),
    :deep(.el-date-editor.el-input) {
      width: 100%;
    }

    :deep(.el-table__cell) {
      padding: 8px 0;
      vertical-align: middle;
    }

    :deep(.cell) {
      overflow: visible;
    }
  }

  .text-block {
    margin-bottom: 12px;
  }

  .text-title,
  .timeline-title,
  .mini-label {
    margin-bottom: 6px;
    font-weight: 600;
    color: #1f2937;
  }

  .timeline-meta,
  .empty-text {
    color: #6b7280;
  }

  .timeline-desc,
  .report-text,
  .text-block p {
    margin: 0;
    color: #374151;
    line-height: 1.7;
    white-space: pre-wrap;
  }

  .report-page {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .report-panel {
    border: 1px solid #e8ecf3;
    border-radius: 8px;
    background: #fff;
  }

  .report-panel-title {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    font-size: 16px;
    font-weight: 600;
    color: #1f2937;

    i {
      font-size: 20px;
      color: #2563eb;
    }

    em {
      font-size: 12px;
      color: #6b7280;
      font-style: normal;
      font-weight: 400;
    }
  }

  .report-panel-tip {
    margin: 0 0 12px;
    color: #6b7280;
    font-size: 13px;
  }

  .report-summary-input {
    :deep(.el-textarea__inner) {
      min-height: 220px !important;
      line-height: 1.7;
    }
  }

  .report-summary-text {
    min-height: 96px;
    padding: 12px 14px;
    border: 1px solid #e8ecf3;
    border-radius: 6px;
    background: #fafcff;

    p {
      margin: 0;
      color: #374151;
      line-height: 1.75;
      white-space: pre-wrap;
      word-break: break-word;
    }
  }

  .report-summary-count {
    display: block;
    margin-top: 10px;
    text-align: right;
    font-size: 12px;
    color: #9ca3af;
  }

  .report-upload {
    margin-bottom: 12px;
  }

  .report-attachment-table {
    :deep(.el-table__row td) {
      padding: 10px 0;
    }
  }

  .report-file-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;

    i {
      font-size: 18px;
      flex: 0 0 auto;
    }

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .action-tag-row {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .inline-action-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .attachment-toolbar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .attachment-tip {
    font-size: 12px;
    color: #909399;
  }

  .inline-field-group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
  }

  .single-switch-field {
    display: flex;
    align-items: center;
    min-height: 34px;
  }

  .edit-inline-tip {
    color: #909399;
    font-size: 12px;
  }

  .form-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }

  .form-footer-start {
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .full-span-item {
    grid-column: 1 / -1;
  }

  .workflow-form {
    :deep(.el-form-item) {
      margin-bottom: 10px;
    }

    :deep(.el-form-item__label) {
      padding-bottom: 2px;
      font-size: 12px;
      color: #606266;
    }

    :deep(.el-input__wrapper),
    :deep(.el-select__wrapper) {
      min-height: 34px;
    }

    :deep(.el-textarea__inner) {
      line-height: 1.55;
    }

    :deep(.el-input-number) {
      width: 100%;
    }
  }

  .edit-descriptions {
    :deep(.el-input),
    :deep(.el-select) {
      width: 100%;
    }
  }

  .score-summary {
    :deep(.el-descriptions__label) {
      width: 220px;
      min-width: 220px;
      background: #f5f7fa;
      color: #606266;
      font-weight: 600;
    }
  }

  .communication-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 16px;
    align-items: start;
    height: calc(100vh - 190px);
    min-height: 620px;
  }

  .communication-main,
  .communication-side {
    min-width: 0;
  }

  .communication-main {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .communication-toolbar,
  .communication-editor,
  .communication-card,
  .side-panel {
    background: #fff;
    border: 1px solid #e6edf8;
    border-radius: 10px;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
  }

  .communication-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px;
    margin-bottom: 12px;
  }

  .communication-search {
    max-width: 320px;
  }

  .communication-actions {
    display: flex;
    gap: 8px;
  }

  .communication-list {
    display: grid;
    align-content: start;
    gap: 10px;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding-bottom: 12px;
    padding-right: 6px;
  }

  .communication-card {
    display: grid;
    grid-template-columns: 38px minmax(0, 1fr);
    gap: 12px;
    padding: 14px;
    transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;

    &:hover {
      border-color: #d7e5fb;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
      transform: translateY(-1px);
    }
  }

  .communication-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    background: linear-gradient(135deg, #eef4ff, #dbeafe);
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 700;
  }

  .communication-avatar.small {
    width: 30px;
    height: 30px;
    font-size: 11px;
  }

  .communication-content {
    min-width: 0;

    p {
      margin: 8px 0 0;
      color: #1f2937;
      line-height: 1.7;
      word-break: break-word;
    }
  }

  .communication-head {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    align-items: flex-start;

    > div {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      min-width: 0;
    }

    strong {
      color: #1f2937;
      font-size: 13px;
    }

    span {
      color: #8a97a8;
      font-size: 12px;
    }
  }

  .communication-head.compact {
    align-items: center;
  }

  .communication-files {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }

  .communication-file {
    display: flex;
    align-items: center;
    gap: 7px;
    max-width: 280px;
    min-width: 0; // 允许子项收缩
    padding: 7px 10px;
    border: 1px solid #deebfb;
    border-radius: 6px;
    background: #f7faff;
    color: #334155;
    font-size: 12px;

    span {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    em {
      flex: 0 0 auto;
      white-space: nowrap; // 文件大小不换行
      color: #8a97a8;
      font-style: normal;
    }

    &:hover {
      border-color: #a7c7fb;
      color: #1d4ed8;
      background: #eff6ff;
      cursor: pointer;
    }
  }

  .communication-foot {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
  }

  .edited-flag {
    color: #8a97a8;
    font-size: 12px;
  }

  .communication-replies {
    display: grid;
    gap: 10px;
    margin-top: 10px;
    padding: 12px;
    border: 1px solid #e4ecf9;
    border-radius: 6px;
    background: #f8fbff;
  }

  .communication-reply {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr);
    gap: 10px;
  }

  .communication-editor {
    flex: none;
    z-index: 2;
    margin-top: 12px;
    padding: 12px;
    box-shadow: 0 -8px 22px rgba(15, 23, 42, 0.06);
  }

  .reply-target-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
    padding: 8px 10px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 12px;
  }

  .communication-editor-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-top: 10px;

    > div {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  }

  .communication-upload {
    display: inline-flex;
  }

  .communication-draft-files {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }

  .communication-side {
    display: grid;
    gap: 12px;
  }

  .side-panel {
    padding: 14px;
    background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
  }

  .side-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
    color: #1f2937;
    font-size: 13px;
    font-weight: 700;
  }

  .side-info-list {
    display: grid;
    gap: 11px;

    div {
      display: grid;
      grid-template-columns: 92px minmax(0, 1fr);
      gap: 10px;
      align-items: center;
      font-size: 12px;
    }

    span {
      color: #6b7280;
    }

    strong {
      min-width: 0;
      color: #1f2937;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .time-left strong {
      color: #f97316;
    }
  }

  .member-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
    gap: 12px;
  }

  .member-item {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    justify-items: center;
    align-content: center;
    gap: 8px;
    min-height: 108px;
    padding: 12px 10px;
    min-width: 0;
    background: #fbfdff;
    border: 1px solid #e5edf8;
    border-radius: 10px;
    font-size: 12px;
    transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;

    &.is-current {
      border-color: #60a5fa;
      box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.14);
    }

    &:hover {
      border-color: #3b82f6;
      box-shadow: 0 10px 22px rgba(37, 99, 235, 0.13);
      transform: translateY(-1px);

      .member-role-more {
        opacity: 1;
        visibility: visible;
      }
    }

    strong {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #1f2937;
    }
  }

  .member-avatar {
    width: 34px;
    height: 34px;
    font-size: 13px;
    box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
  }

  .member-card-main {
    display: grid;
    justify-items: center;
    gap: 7px;
    width: 100%;
    min-width: 0;
  }

  .member-role-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    max-width: 100%;
    min-width: 0;
  }

  .member-role-pill,
  .member-role-more {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 22px;
    padding: 0 9px;
    max-width: 82px;
    line-height: 1;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
  }

  .member-role-pill {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .member-role-more {
    width: 24px;
    padding: 0;
    color: #cbf1c1;
    background: #f8fafc;
    border: 1px solid #e3f3b6;
    font-weight: 700;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.18s ease, visibility 0.18s ease;
  }

  .member-role-pill.is-management {
    color: #3b6bf0;
    background: #eff6ff;
    border: 0px solid #b8d7fd;
  }

  .member-role-pill.is-leader {
    color: #a08df7;
    background: #f5f3ff;
    border: 0px solid #ddd6fe;
  }

  .member-role-pill.is-investigator {
    color: #c2410c;
    background: #fff7ed;
    border: 0px solid #fed7aa;
  }

  .member-role-pill.is-creator {
    color: #13886f;
    background: #ecfeff;
    border: 0px solid #a5f3fc;
  }

  .member-role-pill.is-related {
    color: #15803d;
    background: #f0fdf4;
    border: 0px solid #bbf7d0;
  }

  .avatar-color-0 {
    color: #1d4ed8;
    background: #dbeafe;
  }

  .avatar-color-1 {
    color: #0f766e;
    background: #ccfbf1;
  }

  .avatar-color-2 {
    color: #c2410c;
    background: #ffedd5;
  }

  .avatar-color-3 {
    color: #6d28d9;
    background: #ede9fe;
  }

  .avatar-color-4 {
    color: #0891b2;
    background: #cffafe;
  }

  .avatar-color-5 {
    color: #be185d;
    background: #fce7f3;
  }

  .limit-remind-layout {
    display: grid;
    gap: 18px;
  }

  .limit-remind-panel {
    overflow: hidden;
  }

  .limit-remind-panel-header {
    padding: 18px 18px 0;
  }

  .limit-remind-table-wrap {
    padding: 0 18px 18px;
  }

  .limit-remind-title {
    margin-bottom: 12px;
  }

  .remind-type-cell {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 14px;
    align-items: center;
  }

  .remind-type-icon {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;

    &.is-blue {
      color: #2563eb;
      background: #e8f0ff;
    }

    &.is-orange {
      color: #f59e0b;
      background: #fff4df;
    }

    &.is-red {
      color: #ef4444;
      background: #ffe7e7;
    }

    &.is-gray {
      color: #94a3b8;
      background: #f1f5f9;
    }
  }

  .remind-type-content {
    display: flex;
    flex-direction: column;
    gap: 4px;

    span {
      color: #1f2937;
      font-size: 15px;
      font-weight: 400;
      line-height: 1.5;
    }
  }

  .remind-date-cell {
    display: flex;
    flex-direction: column;
    gap: 6px;
    color: #334155;
    font-size: 14px;
    line-height: 1.4;

    em {
      color: #64748b;
      font-style: normal;
    }
  }

  .remind-feedback-text {
    color: #334155;
    line-height: 1.8;
    white-space: normal;
    word-break: break-word;
  }

  .remind-empty-text {
    color: #94a3b8;
  }

  .remind-link-button {
    padding: 0;
    font-weight: 600;
  }

  .remind-dialog-meta {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 18px;
    margin-bottom: 16px;
    padding: 14px 16px;
    border-radius: 12px;
    background: #f8fbff;
    color: #475569;
    font-size: 13px;

    span {
      color: #94a3b8;
    }
  }

  :deep(.limit-remind-table) {
    border-top: none;
  }

  .side-file-list {
    display: grid;
    gap: 10px;
  }

  .side-file-item {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    color: #334155;
    font-size: 12px;
    padding: 7px 8px;
    border: 1px solid #e8eef8;
    border-radius: 8px;
    background: #fff;
    transition: border-color 0.18s ease, background-color 0.18s ease;

    &:hover {
      border-color: #cfe1fb;
      background: #f8fbff;
    }

    i {
      font-size: 20px;
      line-height: 1;
    }

    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    em {
      color: #8a97a8;
      font-style: normal;
      white-space: nowrap;
    }
  }

  .file-icon-pdf {
    color: #ef4444;
  }

  .file-icon-word {
    color: #2563eb;
  }

  .file-icon-excel {
    color: #16a34a;
  }

  .file-icon-image {
    color: #a855f7;
  }

  .file-icon-default {
    color: #f59e0b;
  }

  :deep(.danger-dropdown-item) {
    color: #f56c6c;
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
  .task-detail-tabs {
    padding: 10px 10px 0;

    .overview-grid,
    .double-grid,
    .approval-grid,
    .workflow-grid-2,
    .workflow-grid-3,
    .view-overview-grid,
    .view-field-grid,
    .overview-summary,
    .field-grid,
    .form-grid,
    .stack-text-grid,
    .text-panel-grid,
    .attachment-list,
    .quality-grid {
      grid-template-columns: 1fr;
    }

    .communication-layout {
      grid-template-columns: 1fr;
    }

    .communication-toolbar,
    .communication-editor-actions {
      align-items: stretch;
      flex-direction: column;
    }

    .communication-search {
      max-width: none;
    }

    .flow-step-bar {
      grid-template-columns: repeat(8, 96px);
    }

    .todo-highlight-card {
      grid-template-columns: 58px minmax(0, 1fr);
      gap: 12px;
    }

    .todo-icon {
      width: 54px;
      height: 54px;
      font-size: 26px;
    }

    .todo-meta {
      grid-column: 1 / -1;
      padding-left: 0;
      padding-top: 10px;
      border-left: none;
      border-top: 1px solid #e8edf5;
    }

    .todo-actions {
      justify-content: flex-start;
    }

    .remind-dialog-meta {
      grid-template-columns: 1fr;
      flex-direction: column;
    }

    .place-select-group,
    .rights-fields,
    .infringer-fields,
    .assignee-fields {
      grid-template-columns: 1fr;
    }

    .inline-field-group {
      grid-template-columns: 1fr;
    }

    .field-item.wide {
      grid-column: span 1;
    }

    .view-field-item.wide {
      grid-column: span 1;
    }

    .business-card-header,
    .attachment-item,
    .view-attachment-card {
      grid-template-columns: 34px minmax(0, 1fr);
    }

    .business-card-header {
      flex-direction: column;
    }

    .attachment-actions {
      grid-column: 2;
      justify-content: flex-start;
    }
  }
}
</style>
