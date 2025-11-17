<template>
  <div class="approve-form">
    <div class="topLine">
      <tr-collapse
        :title="targetNode && targetNode.userTaskType === 'handle' ? '处理决策' : '审批决策'"
        :collapse="true"
        style="overflow: hidden"
      >
        <tr-form
          ref="ruleForm"
          v-model="auditData"
          class="appprove-form__rule-form"
          :models="auditFormOptions.formItems"
          :columns="1"
          :label-width="0"
        >
          <template v-if="!isStartNode" #choosePathSlot>
            <el-radio-group v-model="auditData.choosePath" class="approve-form__choose-path-group" size="small" @input="choosePathChange">
              <el-radio v-for="item in btnList" :key="item.expression" class="approve-form__radio" :label="item.expression" border>{{
                item.name
              }}</el-radio>

              <el-radio v-if="isSubProcessStartNode" key="subRejectToParent" class="approve-form__radio" label="subRejectToParent" border
                >驳回主流程</el-radio
              >
            </el-radio-group>
          </template>

          <!-- 流程节点提示 -->
          <template #toNextNode>
            <span v-if="getNextNodeName" class="approve-form__tips"
              ><span class="approve-form__tips-title">流程即将流向：</span>
              <template v-if="btnInfo._child && btnInfo._child.length === 1">
                <span class="approve-form__tips-info"> {{ getNextNodeName }}</span>
              </template>
              <el-select v-else v-model="auditData.choosePathNew" @change="handlePathSelectChange">
                <el-option
                  v-for="item in btnInfo._child"
                  :key="item.expression"
                  :label="item.nextNodeName"
                  :value="item.expression"
                ></el-option>
              </el-select>
            </span>
            <!-- 子流程节点提示 -->
            <span v-if="btnChildInfo.callActivity" class="approve-form__tips"
              ><span class="approve-form__tips-title">流程即将流向：</span>
              <span class="approve-form__tips-info"> {{ nextNode.name }}（子流程）</span>
            </span>
          </template>

          <!--
              当前主流程审批人员选择提示
              一些选择器自带不用展示，以及子流程不用展示，具体见 show函数里面
           -->
          <template #toUserIdSlot>
            <span class="approve-form__tips">
              <span class="approve-form__tips-title required">下节点审批人：</span>
              <span class="approve-form__user-container">
                <template v-if="!isReSelect && !showDefault">
                  <template v-if="isShowMultiUsers">
                    <span v-if="isShowMultipleInsUserList" class="approve-form__tips-info">
                      {{ getNextMultipleInsUser }}
                    </span>
                    <el-button v-else class="approve-form__tips-info" type="text" @click="handleViewMultipleInsUserList"
                      >查看会签人员
                    </el-button>
                  </template>
                  <!-- 
                      所有人选择器
                      会签，开启多选 ： multiple="btnChildInfo.isMultipleIns" 
                      单人审批： 使用toUser
                  -->
                  <template v-else>
                    <div v-if="selecterName === 'all_user'">
                      <tr-user-choice
                        v-model="auditData.toUser"
                        :org-id-list="orgList"
                        organization-select-root-node
                        hide-code-column
                        :placeholder="`请选择人员 ${btnChildInfo.isMultipleIns ? '(可选多人)' : ''}`"
                        :multiple="btnChildInfo.isMultipleIns"
                        @change="clearFormValidate"
                      />
                    </div>
                    <el-cascader
                      v-else
                      v-model="auditData.toUser"
                      :options="userList"
                      :props="userListCascaderProps"
                      :show-all-levels="false"
                      filterable
                      placeholder="请选择下一节点审批人"
                      @change="clearFormValidate"
                    />
                  </template>
                </template>

                <!-- 下个节点是会签节点 人员展示 大于10人 就弹窗 -->
                <tr-user-choice
                  v-if="isReSelect"
                  v-model="auditData.toUser"
                  :id-list="orgList"
                  :organization-select-root-node="true"
                  :hide-code-column="true"
                  :multiple="btnChildInfo.isMultipleIns"
                  btn-text="重新选择人员"
                ></tr-user-choice>
              </span>
              <el-checkbox
                v-if="btnChildInfo.nextIsReselect && !btnChildInfo.multiSelectedUserFlag"
                v-model="isReSelect"
                class="approve-form__re-select"
                @change="handlerReselect"
                >重新选人</el-checkbox
              >
            </span>
          </template>
          <!-- end---------------------------- -->
          <!-- 子流程处理 -->
          <template #toSubSlot>
            <span class="approve-form__tips"
              ><span class="approve-form__tips-title">子流程发起人：</span>
              <tr-user-choice
                v-if="btnChildInfo.callActivity"
                v-model="auditData.toUserId"
                :organization-select-root-node="true"
                :hide-code-column="true"
                :id-list="orgList"
                placeholder="请选择人员"
              />
            </span>
          </template>

          <!-- 选择加签人员 -->
          <template #addSignSlot>
            <div class="approve-form__add-sign">
              <div style="display: flex">
                <span class="approve-form__tips-title required">加签人：</span>
                <tr-user-choice
                  v-model="auditData.userIdList"
                  :id-list="orgList"
                  :organization-select-root-node="true"
                  :hide-code-column="true"
                  :multiple="true"
                  placeholder="请选择加签人员"
                />
              </div>
            </div>
          </template>
        </tr-form>
        <div v-if="auditData.choosePath === 'add_sign'" style="font-size: 14px; padding-left: 12px">
          <el-radio v-model="addSignType" :label="true" @input="handerSignTypeChange">前加签</el-radio>
          <div class="add-sign-tips">加签人先审批，再由我审批</div>
          <el-radio v-if="!workflowInfo.isMultipleIns" v-model="addSignType" :label="false" @input="handerSignTypeChange">后加签</el-radio>
          <div v-if="!workflowInfo.isMultipleIns" class="add-sign-tips">我先审批，再由加签人审批</div>
        </div>
        <span v-if="showDefault && btnInfo._child && !btnChildInfo.callActivity" class="approve-form__tips approve-form__tips-last">
          <template v-if="getNextUser">
            <span class="approve-form__tips-title">{{ getNextNodeUserTitle }}</span>
            <span v-if="!isReSelect" class="approve-form__tips-info"> {{ getNextUser }}</span>
          </template>
          <tr-user-choice
            v-if="isReSelect && btnChildInfo.nextIsReselect"
            v-model="auditData.toUser"
            :id-list="orgList"
            :organization-select-root-node="true"
            :hide-code-column="true"
            class="approve-form__user-container"
            :multiple="btnChildInfo.isMultipleIns"
            btn-text="重新选择人员"
          ></tr-user-choice>
          <el-checkbox
            v-if="btnChildInfo.nextIsReselect && !btnChildInfo.multiSelectedUserFlag"
            v-model="isReSelect"
            class="approve-form__re-select"
            @change="handlerReselect"
            >重新选人</el-checkbox
          >
        </span>
      </tr-collapse>
    </div>
    <div class="line"></div>
    <div class="bottomLine">
      <tr-collapse v-if="!isStartNode" :title="messageTitle" :collapse="true">
        <el-form label-position="left" :model="auditData">
          <el-form-item label-width="0" required class="approve-form__opinions">
            <el-input v-model="auditData.message" type="textarea" :rows="10" maxlength="500"></el-input>
          </el-form-item>
          <!-- <div style="display: flex">
            <div style="display: flex; flex-direction: row; align-items: center">
              <span>快捷意见：</span>
              <el-radio v-for="item in opinion.radio" :key="item" v-model="auditData.message" :label="item">{{ item }}</el-radio>
            </div>
            <div style="display: flex; flex-direction: row; align-items: center">
              <el-dropdown v-show="opinion.dropDown.length > 0" trigger="click" @command="setOption">
                <span class="el-dropdown-link"> 常用意见<i class="el-icon-arrow-down el-icon--right"></i> </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item v-for="item in opinion.dropDown" :key="item" :command="item">{{ item }}</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
          </div> -->
          <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; padding-bottom: 15px">
            <div style="display: flex; align-items: center; justify-content: space-around">
              <span
                :style="{
                  visibility:
                    auditData.chooseFlag === 'pass' ||
                    (auditData.choosePath === 'add_sign' && addSignType === false) ||
                    auditData.choosePath.includes('reject')
                      ? 'visible'
                      : 'hidden'
                }"
                >快捷意见：</span
              >
              <div
                v-for="item in opinion.radio"
                :key="item"
                class="radioBtn"
                :class="quickMark === item ? 'active' : ''"
                :style="{
                  visibility:
                    auditData.chooseFlag === 'pass' ||
                    (auditData.choosePath === 'add_sign' && addSignType === false) ||
                    auditData.choosePath.includes('reject')
                      ? 'visible'
                      : 'hidden'
                }"
                @click="() => quickClickMark(item)"
              >
                {{ item }}
              </div>
              <el-dropdown
                v-show="opinion.dropDown.length > 0"
                trigger="hover"
                style="color: #000; font-size: 14px; cursor: pointer; margin-left: 38px"
                placement="bottom-start"
                @command="setOption"
              >
                <span class="el-dropdown-link">常用意见<i class="el-icon-arrow-down el-icon--right"></i> </span>
                <el-dropdown-menu slot="dropdown">
                  <div style="max-height: 300px; overflow-y: auto">
                    <el-dropdown-item v-for="item in opinion.dropDown" :key="item" :command="item">
                      <div style="width: 300px; border-bottom: 1px solid #eee; padding-bottom: 2px; padding-top: 3px">{{ item }}</div>
                    </el-dropdown-item>
                  </div>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
          </div>

          <el-form-item v-if="needFile" label="附件:" label-width="60px" :required="fileRequired">
            <el-upload
              class="upload-demo"
              :http-request="handleFileUpload"
              :on-preview="handlePreview"
              :show-file-list="false"
              :on-success="handleSuccess"
              action=""
              drag
              :before-upload="beforeUpload"
              multiple
              :file-list="fileList"
            >
              <!--              <el-button size="small" type="primary">点击上传</el-button>-->
              <!--              <div slot="tip" class="el-upload__tip">文件大小不超过50M</div>-->
              <div class="file-area">
                <el-button icon="el-icon-upload drag-icon" style="display: flex; align-items: center">文件上传</el-button>
                <div class="el-upload__text" style="margin-left: 20px">拖拽或点击上传</div>
              </div>
            </el-upload>
            <div v-if="showProgress" style="width: 100%">
              <div style="display: flex">
                <div style="width: 200px">
                  <el-progress :percentage="percentage"></el-progress>
                </div>
                <el-button type="text" style="margin-top: -5px; color: #f56c6c" @click="handleCancelUpload">取消</el-button>
              </div>
            </div>
            <ul class="el-upload-list el-upload-list--text">
              <li v-for="(item, index) in fileList" :key="index" class="el-upload-list__item is-success">
                <a class="el-upload-list__item-name" style="white-space: pre-wrap; word-break: break-all"
                  ><i class="el-icon-document"></i> {{ item.name }}
                </a>
                <label v-if="!item.failFlag" class="el-upload-list__item-status-label">
                  <i class="el-icon-upload-success el-icon-circle-check"></i>
                </label>
                <i v-if="!item.failFlag" class="el-icon-close" @click="handleRemove(index)"></i>
                <i class="el-icon-close-tip">按 delete 键可删除</i>
                <span v-if="item.failFlag" class="fail-tip" @click="handleFileReUpload(item, index)">
                  <span>上传失败, 点击重新上传</span>
                  <i class="el-icon-delete" style="float: right; padding-right: 5px; cursor: pointer" @click.stop="handleRemove(index)"></i>
                </span>
              </li>
            </ul>
          </el-form-item>
        </el-form>
      </tr-collapse>
    </div>

    <!-- 显示会签人员超过11个人时，使用弹窗展示 -->
    <show-users-dialog ref="showUsersDialogRef" />
    <wps-preview-dialog
      v-if="dialogVisible"
      :dialog-visible="dialogVisible"
      :preview-file-data="previewFileData"
      @closeDialog="dialogVisible = false"
    ></wps-preview-dialog>
  </div>
</template>

<script>
import { uploadeFile } from './api.js'
import WpsPreviewDialog from './wpsPreviewDialog.vue'
import ShowUsersDialog from './ShowUsersDialog.vue'
import filePreviewMixins from '@/views/modules/collaborative-approval/mixins/filePreview'
export default {
  name: 'ApproveForm',
  components: { WpsPreviewDialog, ShowUsersDialog },
  mixins: [filePreviewMixins],
  props: {
    // 文件是否必填，needFile为true时候生效
    fileRequired: {
      type: Boolean,
      default: false
    },
    approveFormFileList: {
      type: Array,
      default: () => []
    },
    hideChoosePathSlot: {
      type: Boolean,
      default: false
    },
    orgList: {
      type: Array,
      default: () => []
    },
    radioArray: {
      type: Array,
      default: () => []
    },
    workflowInfo: {
      type: Object,
      default: () => {}
    },
    targetNode: {
      type: Object,
      default: () => {}
    },
    isSubProcessStartNode: {
      type: Boolean,
      default: false
    },
    mainProcessInstance: {
      type: Object,
      default: () => {}
    },
    parentHistoryTaskList: {
      type: Array,
      default: () => []
    },
    needFile: {
      type: Boolean,
      default: false
    },
    nextNode: {
      type: Object,
      default: () => {}
    },
    needQuickMessage: {
      type: Boolean,
      default: false
    },
    isStartNode: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      quickMark: '',
      messageTitle: '',
      isReSelect: false,
      fileList: [],
      userList: [],
      btnInfo: {}, //选中的按钮详情
      btnChildInfo: {}, //选中的节点详情
      addSignType: true,
      userListDialog: false,
      selecterName: '', //选择器
      auditData: {
        userIdList: '',
        assigneeList: '',
        message: '',
        toUser: [],
        choosePath: '',
        chooseFlag: '', // pass, reject
        nodeId: '',
        filesId: '',
        toUserId: '',
        choosePathNew: ''
      },
      opinion: {
        radio: [],
        dropDown: []
      },
      auditFormOptions: {
        formItems: [
          {
            id: 'choosePath',
            label: '',
            prop: 'choosePath',
            slotContent: 'choosePathSlot'
          },
          {
            id: 'choosePathNew',
            label: '',
            prop: 'choosePathNew',
            slotContent: 'toNextNode',
            display: () => this.btnInfo._child && this.auditData.choosePath !== 'subRejectToParent',
            required: true
          },
          {
            id: 'toUser',
            // 审批节点
            label: '',
            required: true,
            prop: 'toUser',
            slotContent: 'toUserIdSlot',
            display: () =>
              this.btnInfo._child &&
              this.auditData.choosePath !== 'subRejectToParent' &&
              this.auditData.choosePath !== 'reject' &&
              // 下一个节点不是最后节点（最后节点的话直接结束了）
              this.nextNode?.$type !== 'bpmn:EndEvent' &&
              // 当前节点是 流程创建人选择器,不用选人了，因此不用展示
              this.selecterName !== 'process_creator' &&
              // 当前节点是 指定人员选择器， 也就不用选人了
              this.selecterName !== 'assignerSelecter' &&
              // 流程创建人的直接上级
              this.selecterName !== 'process_creator_super' &&
              // 不能够是子流程节点
              !this.btnChildInfo.callActivity &&
              !this.showDefault
          },
          {
            id: 'toUserId',
            // 子流程节点
            label: '',
            prop: 'toUserId',
            required: true,
            slotContent: 'toSubSlot',
            display: () => this.btnChildInfo.callActivity
          },
          {
            id: 'nodeId',
            //驳回节点
            label: '',
            prop: 'nodeId',
            type: 'tr-select',
            listTypeName: 'historyTaskList',
            component: 'tr-select',
            bind: {
              options: [],
              labelKey: 'nodeName',
              valueKey: 'nodeId',
              placeholder: '请选择驳回节点'
            },
            display: () => this.auditData.choosePath === 'reject_to_any_node'
          },
          {
            id: 'nodeId',
            //驳回节点
            label: '',
            prop: 'nodeId',
            component: 'tr-select',
            listTypeName: 'parentHistoryTaskList',
            display: () => this.auditData.choosePath === 'subRejectToParent',
            bind: {
              labelKey: 'nodeName',
              valueKey: 'nodeId',
              options: [],
              placeholder: '请选择驳回节点'
            }
          },
          {
            id: 'userIdList',
            label: '',
            prop: 'userIdList',
            slotContent: 'addSignSlot',
            required: true,
            display: () => this.auditData.choosePath === 'add_sign'
          }
        ],
        listTypes: {
          historyTaskList: [],
          parentHistoryTaskList: []
        }
      },
      btnList: []
    }
  },
  computed: {
    userListCascaderProps() {
      return {
        label: 'name',
        value: 'meta',
        emitPath: false,
        multiple:
          this.selecterName === 'userGroupUserSelecter' || this.selecterName === 'roleUserSelecter' || this.selecterName === 'userSelecter'
      }
    },
    isShowMultiUsers() {
      const { multiSelectedUserFlag, multiSelectedUserList, userList, nextUsers, isMultipleIns } = this.btnChildInfo
      return isMultipleIns && ((multiSelectedUserFlag && multiSelectedUserList.length) || userList.length)
    },
    // 会签节点 选择所有人 ， 旧项目默认是表达式
    checkMultipleIns() {
      // 选择器详情查看approveForm.me
      return (
        this.btnChildInfo.isMultipleIns &&
        (this.selecterName === 'all_user' || (this.selecterName === 'expressSelecter' && this.btnChildInfo.userName === '${assignee}'))
      )
    },
    // 单人审批展示下个节点审批人：优先展示上个节点指定的，其次展示选择器查出来的人员
    getNextUser() {
      const { multiSelectedUserFlag, multiSelectedUserList, nextUsers } = this.btnChildInfo
      return multiSelectedUserFlag ? multiSelectedUserList?.map(i => i.name)?.join() : nextUsers || ''
    },
    // 是否展示会签人员:上个节点指定的人员 或者 选择器查出来的人员
    isShowMultipleInsUserList() {
      const { multiSelectedUserFlag, multiSelectedUserList, userList, nextUsers } = this.btnChildInfo
      const isValidLength = len => len > 0 && len <= 10
      const commonUserList = userList?.length ? userList : nextUsers.split(',')
      return (multiSelectedUserFlag && isValidLength(multiSelectedUserList?.length)) || isValidLength(commonUserList?.length ?? 0)
    },
    // 下个节点会签人员展示：优先展示上个节点指定的，其次展示选择器查出来的人员
    getNextMultipleInsUser() {
      const { multiSelectedUserFlag, multiSelectedUserList, userList } = this.btnChildInfo
      if (multiSelectedUserFlag) {
        return multiSelectedUserList?.map(i => i.name).join()
      } else {
        return userList?.map(item => item.name)?.join()
      }
    },
    getNextNodeName() {
      return this.btnChildInfo?.nextNodeName
    },
    //展示默认值
    showDefault() {
      // 单人审批：上个节点指定的人员
      const { multiSelectedUserFlag, multiSelectedUserList, isMultipleIns } = this.btnChildInfo
      if (!isMultipleIns && multiSelectedUserFlag) {
        return multiSelectedUserList?.length > 0
      }
      const singleDefaultselector = [
        'roleSelecter',
        'appoint_position',
        'user_rank',
        'appoint_dept',
        'user_reank',
        'assignerUserGroupSelecter',
        'customerSelecter'
      ]
      if (singleDefaultselector.includes(this.selecterName) && !isMultipleIns && this.userList.length > 1) {
        return false
      }
      // 指定人员（多人）和所有人不显示默认，其他情况下赋值toUser
      if (this.selecterName === 'customerSelecter' || this.selecterName === 'all_user') {
        return false
      }

      return true
    },
    // 如果下一个审批节点为子流程，则返回 “子流程发起人”，否则为 “下个节点审批人”
    getNextNodeUserTitle() {
      const isNextNodeSubProcess = this.nextNode?.$type?.includes('SubProcess') || this.nextNode?.$type?.includes('CallActivity')
      return isNextNodeSubProcess ? '子流程发起人：' : '下个节点审批人：'
    },
    // 下个几点是否为结束
    isNextNodeEnd() {
      return this.nextNode?.$type.includes('EndEvent')
    }
  },

  watch: {
    targetNode: {
      immediate: true,
      handler(val) {
        if (val && val.userTaskType === 'handle') {
          this.messageTitle = '处理说明'
          this.opinion.radio = ['已处理', '已完成']
        } else {
          this.messageTitle = '审批意见'
          this.opinion.radio = ['同意', '已阅读']
        }
      }
    },
    approveFormFileList: {
      deep: true,
      immediate: true,
      handler(v) {
        if (v.length > 0) {
          this.fileList = v
        }
      }
    },
    'auditData.message': {
      handler(nVal) {
        if (nVal) {
          this.$emit('setOption', nVal)
        }
      }
    },
    workflowInfo: {
      deep: true,
      immediate: true,
      handler(v) {
        if (v.taskList) {
          const taskList = this.filterList([...v.taskList])
          this.auditFormOptions.listTypes.historyTaskList = [...taskList]
          // 赋值historyList
          this.auditFormOptions.formItems.forEach(item => {
            if (item.listTypeName === 'historyTaskList') {
              item.bind.options = [...taskList]
            }
          })
        }
      }
    },
    radioArray(v) {
      if (v) {
        this.groupBtn()
        const firstBtn = this.btnList[0] || {}
        // 适配流程分支改造只在特殊情况下才设置默认
        // 已选为空则设置默认
        if (this.auditData.choosePath === '') {
          this?.$refs?.ruleForm?.clearValidate()
          this.setDefault(firstBtn)
        } else if (this.btnInfo.name === firstBtn.name && this.btnInfo.expression !== firstBtn.expression) {
          this?.$refs?.ruleForm?.clearValidate()
          // 若已选按钮名称与第一个相同但expression不同则重新设置默认
          this.setDefault(firstBtn)
        }
      }
    },
    parentHistoryTaskList: {
      handler(v) {
        if (v) {
          this.auditFormOptions.listTypes.parentHistoryTaskList = this.filterList([...v])
          this.auditFormOptions.formItems.forEach(item => {
            if (item.listTypeName === 'parentHistoryTaskList') {
              item.bind.options = [...this.auditFormOptions.listTypes.parentHistoryTaskList]
            }
          })
        }
      }
    }
  },
  created() {
    this.groupBtn()
    this.getOptionDate()
    const firstBtn = this.btnList[0] || {}
    this.setDefault(firstBtn)
    this.auditFormOptions.listTypes.historyTaskList = this.filterList([...this.workflowInfo.taskList])
  },
  methods: {
    // 文件必填校验：需要文件且必填且文件有值
    validateFile(params) {
      if (this.needFile && this.fileRequired) {
        return params.filesId
      } else {
        return true
      }
    },
    // 查看会签人员
    handleViewMultipleInsUserList() {
      this.$refs.showUsersDialogRef?.show(this.btnChildInfo.userList)
    },
    // 从新选人时-刷新表单校验情况！
    clearFormValidate() {
      this.$nextTick(() => {
        this.$refs?.ruleForm?.clearValidate()
      })
    },
    quickClickMark(item) {
      this.auditData.message = item
      this.quickMark = item
    },
    beforeUpload(file) {
      const isLt50M = file.size / (1024 * 1024) <= 200
      if (!isLt50M) {
        this.$message.error('文件大小不能超过200MB!')
        return false
      }
      return true
    },
    // toUser变化刷新校验
    handleToUserChange() {
      console.log('handleToUserChange ==>')
      this?.$refs?.ruleForm?.clearValidate()
    },
    //获取审批意见
    getOptionDate() {
      this.$commonGet('personal', 'pageQuery', {
        pageNum: 1,
        pageSize: 100
      }).then(res => {
        if (res.code === 200) {
          this.opinion.dropDown =
            res.result &&
            res.result.records.map(item => {
              return item.remarkContent
            })
        }
      })
    },
    setOption(val) {
      this.quickMark = ''
      this.auditData.message = val
    },
    handerSignTypeChange() {
      // if (this.addSignType) {
      //   // 前加签审批意见标题改为加签意见
      //   this.messageTitle = '加签意见'
      // } else {
      //   // 后加签审批意见标题还原
      //   this.messageTitle = '审批意见'
      // }
      this.auditData.userIdList = ''
      if (this.addSignType) {
        this.$emit('setChooseFlag', '')
        // 前加签审批意见标题改为加签意见
        this.messageTitle = '加签意见'
      } else {
        this.$emit('setChooseFlag', 'pass')
        // 后加签审批意见标题还原 添加处理节点
        this.messageTitle = this.targetNode && this.targetNode.userTaskType === 'handle' ? '处理说明' : '审批意见'
      }
    },
    //将按钮分组
    groupBtn() {
      const arr = []
      const nameList = []
      const list = JSON.parse(JSON.stringify(this.radioArray))
      list.forEach(item => {
        if (!item.code) {
          //存在code的是xml中配置的按钮
          const index = nameList.indexOf(item.name)
          if (index === -1) {
            nameList.push(item.name)
            const data = JSON.parse(JSON.stringify(item))
            item._child = []
            item._child.push(data)
            arr.push({ ...item })
          } else {
            arr[index]._child.push(item)
          }
        }
      })
      const otherList = this.radioArray.filter(item => item.code)
      this.btnList = [...arr, ...otherList]
      // 当前会签确保只展驳回上一节点，以及 驳回起点只展示实例返回的
      if (this.workflowInfo?.isMultipleIns) {
        this.btnList = this.btnList.filter(item => item?.code !== 'reject_to_start' && item?.code !== 'reject_to_before')
      }
    },
    handlerReselect() {
      if (this.isReSelect) this.auditData.toUser = ''
      else {
        //还原auditData.toUser默认值
        //如果只有一条数据，设置默认值
        if (this.userList.length === 1 && !this.userList[0].children) {
          const userId = this.userList[0].id
          this.auditData.toUserId = userId
          this.auditData.toUser = userId
        } else if (this.selecterName === 'userSelecter' || this.workflowInfo.isMultipleIns) {
          // 候选多人选择器默认全部勾选
          this.auditData.toUser = this.userList
            ?.map(item => {
              return item.id
            })
            .join(',')
        } else {
          this.auditData.toUserId = ''
          this.auditData.toUser = ''
        }
      }
    },
    // 设置默认审批按钮
    setDefault(firstBtn) {
      if (firstBtn._child?.length > 1) {
        const path = firstBtn._child.find(item => {
          return item.expression === this.auditData.choosePath
        })
        // 存在多条路径且原选择路径在其中则保留原选择路径
        if (path) {
          return
        }
      }
      this.auditData.choosePath = firstBtn.expression
      this.auditData.choosePathNew = firstBtn.expression
      this.selecterName = firstBtn.selecterName
      this.$set(this, 'btnInfo', { ...firstBtn })
      this.$set(this, 'btnChildInfo', { ...firstBtn })
      this.userList = firstBtn.userList || []

      this.handleFlagAndMessage(firstBtn)

      // 检查是否为上个节点指定的人员
      const { multiSelectedUserFlag, multiSelectedUserList, isMultipleIns } = firstBtn
      if (multiSelectedUserFlag) {
        if (isMultipleIns) {
          this.auditData.assigneeList = multiSelectedUserList.map(i => i.id)
          this.auditData.toUser = multiSelectedUserList.map(i => i.id)
          this.auditData.toUserId = null
        } else {
          this.auditData.toUserId = multiSelectedUserList.map(i => i.id).join(',')
          this.auditData.assigneeList = []
          this.auditData.toUser = ''
        }
      } else if (this.userList.length === 1) {
        //如果只有一条数据，设置默认值
        const userId = this.userList[0].id
        this.auditData.toUserId = userId
        this.auditData.toUser = userId
      } else if (this.selecterName === 'userSelecter' || this.workflowInfo.isMultipleIns) {
        this.auditData.toUser = this.userList
          ?.map(item => {
            return item.id
          })
          .join(',')
      } else if (isMultipleIns && this.selecterName === 'all_user' && this.userList.length) {
        this.auditData.toUser = this.userList.map(i => i.id)
      }

      this.clearFormValidate()
    },
    // 选择审批路径
    handlePathSelectChange(expression) {
      try {
        // 验证输入参数
        if (!expression || !this.btnInfo?._child) {
          console.warn('handlePathSelectChange: 无效的输入参数', { expression, btnInfo: this.btnInfo })
          return
        }

        // 查找目标路径
        const targetPath = this.btnInfo._child.find(item => item.expression === expression)
        if (!targetPath) {
          console.warn('handlePathSelectChange: 未找到匹配的路径', {
            expression,
            availablePaths: this.btnInfo._child.map(item => item.expression)
          })
          return
        }

        // 更新用户列表
        this.userList = [...(targetPath.userList || [])]

        // 更新选择器名称
        this.selecterName = targetPath.selecterName

        // 创建新的按钮信息对象（避免重复的深拷贝）
        const newBtnInfo = {
          ...this.btnInfo,
          ...targetPath
        }

        this.$set(this, 'btnChildInfo', newBtnInfo)
        this.$set(this, 'btnInfo', newBtnInfo)

        // 触发事件通知
        this.$emit('setChooseFlag', this.auditData.chooseFlag)

        console.log('handlePathSelectChange: 路径选择成功', {
          expression,
          targetPath,
          userList: this.userList,
          selecterName: this.selecterName
        })

        this.$nextTick(() => {
          this.clearFormValidate()
        })
      } catch (error) {
        console.error('handlePathSelectChange: 处理路径选择时发生错误', error)
        this.$message.error('选择审批路径时发生错误，请重试')
      }
    },
    // 审批按钮变化
    choosePathChange(value) {
      // 默认将审批意见标题重置
      this.messageTitle = this.targetNode && this.targetNode.userTaskType === 'handle' ? '处理说明' : '审批意见'
      if (value === 'subRejectToParent') {
        this.auditData.choosePathNew = value
        return
      }
      const e = this.btnList.find(item => item.expression === value) || {}
      this.btnInfo = { ...e }
      this.selecterName = e.selecterName
      if (!e.code) {
        this.handleFlagAndMessage(e)
        this.auditData.choosePath = e.expression
        this.auditData.choosePathNew = e.expression
        this.userList = e.userList || []
        this.btnChildInfo = { ...e }
      } else {
        this.userList = []
        this.auditData.choosePathNew = ''
        this.auditData.chooseFlag = ''
        this.auditData.nodeId = ''
        this.auditData.toUserId = ''
        this.btnChildInfo = {}
        this.auditData.isSkip = Boolean(e.isSkip !== 'false' ? e.isSkip : '')
      }
      if (this.auditData.choosePath == 'add_sign') {
        this.$emit('setChooseFlag', 'pass')
        if (this.addSignType) {
          // 前加签修改审批意见标题
          this.messageTitle = '加签意见'
        }
      } else {
        this.$emit('setChooseFlag', this.auditData.chooseFlag)
      }
      if (this.auditData.choosePath.includes('reject_')) {
        // 驳回修改审批意见标题
        this.messageTitle = '驳回意见'
      }
      // 驳回情况修改常用意见
      // 兼容会签不同意情况
      if (this.auditData.choosePath.includes('reject')) {
        // 驳回修改审批意见标题
        this.opinion.radio = ['不同意']
      } else {
        this.opinion.radio = this.targetNode && this.targetNode.userTaskType === 'handle' ? ['已处理', '已完成'] : ['同意', '已阅读']
      }
      this.clearFormValidate()
    },
    /**
     * 处理审批操作的标志和意见
     * @param {Object} btn - 按钮配置对象
     */
    handleFlagAndMessage(btn) {
      const passKeywords = ['通过', '审批通过', 'yes', '是']
      const rejectKeywords = ['不通过', '审批不通过', 'no', '否']

      // 设置审批标志
      this.auditData.chooseFlag = this.getApprovalFlag(btn, passKeywords, rejectKeywords)

      // 设置审批意见
      const operationKey = btn.code || btn.expression || btn.value
      // this.auditData.message = this.getDefaultComment(operationKey, this.btnList)
    },
    /**
     * 获取审批标志
     * @param {Object} btn - 按钮配置对象
     * @param {Array<string>} passKeywords - 通过关键词列表
     * @param {Array<string>} rejectKeywords - 不通过关键词列表
     * @returns {string} 审批标志
     */
    getApprovalFlag(btn, passKeywords, rejectKeywords) {
      const { name, sequenceFlowName } = btn

      if (passKeywords.some(keyword => [name, sequenceFlowName].includes(keyword))) {
        return 'pass'
      }
      if (rejectKeywords.some(keyword => [name, sequenceFlowName].includes(keyword))) {
        return 'reject'
      }
      return ''
    },
    /**
     * 根据操作值获取对应的默认审批意见
     * @param {string} value - 操作值(按钮的code/expression/value)
     * @param {Array<Object>} btnList - 按钮配置列表
     * @returns {string} 默认审批意见
     */
    getDefaultComment(value = '', btnList = []) {
      return (
        btnList.find(btn => {
          const key = btn.code || btn.expression || btn.value
          return key === value
        })?.name || ''
      )
    },
    // 重新上传
    handleFileReUpload(fileItem, index) {
      // 先删除原先存在fileList中的错误文件
      this.fileList.splice(index, 1)
      if (fileItem.file.size / (1024 * 1024) <= 200) {
        const file = fileItem.file
        const formData = new FormData()
        formData.append('file', file)
        uploadeFile(formData)
          .then(resp => {
            if (resp && resp.result) {
              this.$message.success('上传成功！')
              const fileInfo = resp.result
              this.fileList.push({ ...fileInfo, name: fileInfo.fileName })
            }
          })
          .catch(err => {
            const file = fileItem.file
            fileItem.name = file.name
            fileItem.failFlag = true
            this.fileList.push({ ...fileItem })
          })
      } else {
        this.$message.warning('文件大小不超过200M')
      }
    },
    // 自定义文件上传
    async handleFileUpload(fileItem) {
      if (fileItem.file.size / (1024 * 1024) <= 200) {
        // 小于50M直接上传
        if (fileItem.file.size / (1024 * 1024) <= 50) {
          const file = fileItem.file
          const formData = new FormData()
          formData.append('file', file)
          const resp = await uploadeFile(formData).catch(err => {
            const file = fileItem.file
            fileItem.name = file.name
            fileItem.failFlag = true
            this.fileList.push({ ...fileItem })
          })
          if (resp && resp.result) {
            this.$message.success('上传成功！')
            const fileInfo = resp.result
            this.fileList.push({ ...fileInfo, name: fileInfo.fileName })
          }
        } else {
          // 分片上传
          // 计算文件的 MD5 值
          const { md5 } = await this.computeMD5(fileItem.file)
          // 调用分片上传的方法
          await this.uploadFileChunk(fileItem, md5, 1)
        }
      } else {
        this.$message.warning('文件大小不超过200M')
      }
    },
    // 删除文件
    handleRemove(index) {
      this.fileList.splice(index, 1)
    },
    handlePreview(file) {
      if (this.isPreviewAble(file)) {
        this.previewFile(file)
      } else {
        this.$message.warning('暂不支持该类型文件预览')
      }
    },
    handleExceed(files, fileList) {
      this.$message.warning(`当前限制选择 5 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`)
    },
    // beforeRemove(file, fileList) {
    //   return this.$confirm(`确定移除 ${file.name}？`)
    // },
    handleSuccess(response, file, fileList) {
      this.fileList = [...fileList]
    },
    // 过滤通知节点
    filterList(list) {
      const nodeIdList = []
      const nodeList = []
      let currentNodeId = ''
      list.forEach(item => {
        if (
          nodeIdList.indexOf(item.nodeId) === -1 &&
          item.nodeType !== 'startEvent' &&
          item.nodeType !== 'serviceTask' &&
          item.createTime
        ) {
          nodeIdList.push(item.nodeId)
          nodeList.push(item)
        }
        if (!item.createTime) {
          currentNodeId = item.nodeId
        }
      })

      //过滤当前节点
      return nodeList.filter(item => item.nodeId !== currentNodeId)
    },

    //其他处理
    operation() {
      const filesId = (this.fileList.length > 0 && this.fileList.map(item => item.id)) || []
      const json = {
        businessKey: this.workflowInfo.businessKey,
        type: this.auditData.choosePathNew || this.auditData.choosePath,
        message: this.auditData.message,
        isSkip: this.auditData.isSkip,
        nodeId: this.auditData.nodeId,
        processKey: this.processKey,
        filesId: filesId.join(),
        toUserId: '',
        userIdList: String(this.auditData.userIdList).split(',')
      }
      if (json.type === 'add_sign') {
        if (this.auditData.userIdList === '') {
          this.$message.warning('请选择加签人')
          return
        }
        json.type = this.addSignType ? 'add_sign_before' : 'add_sign_after'
      }
      this.$emit('operation', json)
    },
    // 获取ToUserId
    getToUserId() {
      // 优先处理重新选人的情况
      // 处理选择多个用户的情况
      if (Array.isArray(this.auditData?.toUser) && this.auditData.toUser?.length) {
        return this.auditData.toUser.map(user => user?.id).join(',')
      }

      if (typeof this.auditData?.toUser === 'number') {
        return this.auditData?.toUser + ''
      }

      if (typeof this.auditData?.toUser === 'string' && this.auditData?.toUser !== '') {
        return this.auditData?.toUser
      }
      // 直接获取 toUserId: setDefault里面直接赋值了,或者其他的选人组件复制了
      if (this.auditData?.toUserId && typeof this.auditData.toUserId !== 'object') {
        return this.auditData.toUserId
      }

      // 处理只选择单个用户的情况
      if (this.userList?.length > 1 && this.auditData?.toUser?.id) {
        return this.auditData.toUser.id
      }

      return null
    },

    // toUser是否有数据
    isToUserHasData() {
      // 如果是 null 或 undefined，返回 false
      const toUser = this?.auditData?.toUser
      if (typeof toUser === 'number') {
        const toUserStr = toUser + ''
        return toUserStr !== ''
      }
      if (toUser == null) return false

      // 如果是字符串，检查是否为空
      if (typeof toUser === 'string') {
        return toUser.trim() !== ''
      }

      // 如果是数组，检查是否有内容
      if (Array.isArray(toUser)) {
        return toUser.length > 0
      }

      // 如果是对象，检查是否有属性
      if (typeof toUser === 'object') {
        return Object.keys(toUser).length > 0
      }

      return false
    },
    // 校验是否选人
    validateUser() {
      // 下个节点为结束事件
      if (this.isNextNodeEnd) {
        return true
      }
      // 优先校验重新选人
      if (this.isReSelect && !this.auditData.toUser) {
        return false
      }
      // 上个节点指定了
      const { multiSelectedUserFlag, multiSelectedUserList, nextUsers } = this.btnChildInfo
      if (multiSelectedUserFlag) {
        return multiSelectedUserList?.length > 0
      }

      const isMultipleIns = this?.btnChildInfo?.isMultipleIns // 是否会签
      // 需要选人的选择器
      // 指定部门, 指定多人
      // 1. 单人审批需要校验选人
      // 2. 会签审批，（不需要校验）
      if (['appoint_dept', 'customerSelecter'].includes(this?.selecterName) && !isMultipleIns && !this.isToUserHasData()) {
        return false
      }

      // 指定多人

      // 会签情况下：清除表单校验
      if (
        [
          'appoint_dept', // 部门指定
          'customerSelecter', // 指定人员（多人）
          'userSelecter' // 候选人员（多人）
        ].includes(this?.selecterName) &&
        isMultipleIns // 会签
      ) {
        this?.$refs?.ruleForm?.clearValidate()
      }

      // 所有人选择器 all_user
      // 单人审批-选人校验 toUser
      // 会签 -选人校验 assigneeList
      if (this.selecterName === 'all_user') {
        if (!isMultipleIns) {
          // 单人审批：检查 toUser
          return this.isToUserHasData()
        } else {
          // 会签：检查 assigneeList
          return Boolean(
            (Array.isArray(this.auditData.toUser) && this.auditData.toUser?.length) ||
              this.auditData.assigneeList?.length ||
              typeof this.auditData?.toUser === 'string'
          )
        }
      }

      // 候选人员 （多人
      // 单人审批
      if (this?.selecterName === 'userSelecter' && !isMultipleIns && this?.userList?.length > 1 && !this.isToUserHasData()) {
        return false
      }

      // 此三种选择器，需要进行校验
      if (
        [
          'user_rank', // 指定职位级别
          'assignerUserGroupSelecter', // 用户组指定
          'appoint_position' // 指定职位
        ]?.includes(this?.selecterName) &&
        !this.isToUserHasData()
      ) {
        return false
      }

      // 角色选择器选择人员时,待选的人大于1个-校验选人必填
      if (this?.userList?.length > 1 && this?.selecterName === 'roleSelecter' && !this.isToUserHasData()) {
        return false
      }

      return true
    },
    //通过不通过处理
    submit() {
      this.$refs.ruleForm.validate().then(async () => {
        const filesId = (this.fileList.length > 0 && this.fileList.map(item => item.id)) || []
        const params = {
          choosePath: this.auditData.choosePathNew || this.auditData.choosePath,
          chooseFlag: this.auditData.chooseFlag,
          message: this.auditData.message,
          selecterName: this.workflowInfo.selecterName,
          filesId: filesId.join(),
          toUserId: this.getToUserId()
        }
        if (params.choosePath === 'add_sign' || params.chooseFlag === 'pass') {
          params.actuallyReSelect = this.isReSelect
          // 校验选人
          const userFlag = this.validateUser()
          if (!userFlag) {
            this.$message.warning('选择下一节点审批人')
            return
          }
        }
        const that = this
        // if (Array.isArray(this.auditData.userIdList)) {
        //   params.toUserId = this.auditData.toUser.join(',')
        // } else {
        //   params.toUserId = this.auditData.toUser
        // }
        // 第一个用户节点, 驳回至上一节点、驳回拟稿人、驳回任意节点、前加签、取回意见不需要校验审批意见必填
        let needMessage = true
        const freeMessageType = ['reject_to_before', 'reject_to_start', 'reject_to_any_node']
        if (freeMessageType.includes(params.choosePath) || (params.choosePath === 'add_sign' && this.addSignType)) {
          needMessage = false
        }
        if (!this.isStartNode && needMessage && !this.auditData.message.trim() && this.targetNode.userTaskType !== 'handle') {
          this.$message.warning('请填写审批意见')
          return
        }

        // 文件校验
        if (!this.validateFile(params) && ((params.choosePath === 'add_sign' && !this.addSignType) || params.chooseFlag === 'pass')) {
          this.$message.warning('请先上传附件！')
          return
        }
        if (that.btnInfo.isMultipleIns) {
          //判断下个节点是否是会签节点
          //判断下个节点是否是会签节点
          if (Array.isArray(this.auditData?.toUser) && this.auditData.toUser?.length) {
            params.assigneeList = [...this.auditData.toUser]
          }
          // 会签 & 候选人员（多人）
          if (that.selecterName === 'userSelecter') {
            params.assigneeList = that.userList.map(i => i.id)
          }
        }
        // 驳回到任意节点-节点选择必填校验
        if (this.auditData?.choosePath === 'reject_to_any_node' && !this.auditData?.nodeId) {
          this.$message.warning('表单校验不通过：请选择节点！')
          return
        }
        //子流程驳回 单独处理
        if (this.auditData.choosePath === 'subRejectToParent') {
          this.operation()
          return
        }
        //TOD0:当前节点是会签的时候，驳回上一节点，以及驳回到开始节点需要走complete接口!
        const isMultipleInsReject =
          this.workflowInfo?.isMultipleIns && (this.btnInfo.code === 'reject_to_before' || this.btnInfo.code === 'reject_to_start')
        if (this.btnInfo.code && !isMultipleInsReject) {
          //存在code的是xml中配置的按钮 走operation接口
          this.operation()
        } else {
          if (this.isReSelect) {
            params.toUserId = this.getToUserId()
            // 考虑下一个节点是会签
            if (that.btnInfo.isMultipleIns) {
              params.assigneeList = that.auditData.toUser
              params.toUserId = that.auditData.toUser.join(',')
            }
          }
          this.$emit('handleSubmitAudit', params)
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-upload {
  display: block;
  .el-upload-dragger {
    width: 100%;
    height: 80px;
    display: flex;
    align-items: center;
    padding: 20px;
  }
  .file-area {
    display: flex;
    align-items: center;
    .drag-icon {
      font-size: 20px;
      color: #c0c4cc;
      line-height: 20px;
      margin: auto;
    }
  }
}
.approve-form {
  .fail-tip {
    color: red;
    cursor: pointer;
  }
  overflow-y: auto;
  overflow-x: hidden;

  &__rule-form {
    .el-radio {
      margin-right: 10px;
    }
    .el-radio__label {
      padding-left: 5px;
    }
  }

  &__choose-path-group {
    display: flex;
    flex-wrap: wrap;
  }

  &__radio {
    margin: 0 10px 10px 0 !important;
  }

  &__tips {
    font-size: 12px;
    display: flex;
    line-height: 30px;
  }
  &__tips-info {
    padding: 0 5px;
  }

  &__tips-title {
    display: block;
    width: 100px;
  }

  &__tips-last {
    padding-bottom: 16px;
  }
  &__user-container {
    flex: 1;
    margin-right: 5px;
  }

  &__re-select {
    margin-left: auto;
  }

  &__add-sign {
    display: flex;
    flex-direction: column;
    .el-checkbox {
      margin-left: 10px;
    }
  }
  &__add-sign-user {
    margin: 0 5px 5px 0;
  }

  &__opinions-container {
    margin-top: 10px;
  }
  .line {
    height: 10px;
    background-color: #f1f1f1;
  }
  .topLine {
    padding: 10px;
  }
  .bottomLine {
    padding: 10px;
  }
  .required::before {
    content: '*';
    color: #f56c6c;
    margin-right: 1px;
  }
  .add-sign-tips {
    background-color: #fafafa;
    margin-bottom: 10px;
    padding: 10px !important;
  }
}
</style>
<style lang="scss" scoped>
.radioBtn {
  font-size: 12px;
  cursor: pointer;
  padding: 0px 10px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  line-height: 30px;
  color: #606266;
  margin-right: 10px;
  &.active {
    border: 1px solid rgb(64, 158, 255);
    color: rgb(64, 158, 255);
  }
}
</style>
