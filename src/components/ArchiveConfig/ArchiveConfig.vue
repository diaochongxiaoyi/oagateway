<template>
  <div>
    <!-- <tr-collapse title="归档设置" :collapse="true">
      <el-form class="archive-form" size="mini" label-width="50px" @submit.native.prevent>
        <el-form-item>
          <el-checkbox v-model="knowledgeCenterArchive">知识中心归档</el-checkbox>
          <span class="setting-span" @click="openSettings('knowledge')">设置</span>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="archiveCenterArchive">档案中心归档</el-checkbox>
          <span class="setting-span" @click="openSettings('archive')">设置</span>
        </el-form-item>
      </el-form>
    </tr-collapse> -->

    <!-- 设置弹窗 -->
    <rule-setting-dialog
      ref="ruleSetDialogRef"
      :list-types="listTypes"
      :show-dialog="visible"
      :rule-list="ruleList"
      :process-id="processInfo.processId"
      :type="type"
      @close-dialog="closeDialog"
    ></rule-setting-dialog>
  </div>
</template>

<script>
import RuleSettingDialog from './components/RuleSettingDialog.vue'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import { dateFormat, treeFind } from '@jxcc/tr-utils'
import { dictDataList } from './api'
import API from './api'
export default {
  name: 'ArchiveConfig',
  components: {
    RuleSettingDialog
  },
  // inject: ['prefix'],
  props: {
    processInfo: {
      type: Object,
      default: () => {}
    },
    visible: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: ''
    }
  },

  data() {
    return {
      knowledgeCenterArchive: false, // 知识中心归档复选框的状态
      archiveCenterArchive: false, // 档案中心归档复选框的状态
      currentSetting: '', // 当前点击的设置项
      ruleList: [],
      bpmnElement: null,

      //字典
      listTypes: {
        formColumns: [],
        operatorTypeList: [],
        valueTypeList: [
          {
            label: '固定值',
            value: 'fixed_value'
          },
          {
            label: '表单字段',
            value: 'form_field'
          }
        ],
        relationTypeList: [
          {
            label: '且',
            value: '&&'
          },
          {
            label: '或',
            value: '||'
          }
        ]
      }
    }
  },
  watch: {
    // 监听 processInfo 变化
    processInfo: {
      immediate: true,
      deep: true,
      handler(newProcessInfo) {
        if (newProcessInfo && newProcessInfo.formCode && newProcessInfo.formVersion && newProcessInfo.sysId) {
          if (this.listTypes.formColumns.length === 0) {
            this.fetchFormColumns(newProcessInfo)
          }
        }
      }
    }
  },

  created() {
    // if (this.listTypes.formColumns.length === 0) {
    //   this.fetchFormColumns(this.processInfo)
    // }
    if (this.listTypes.operatorTypeList.length === 0) {
      this.fetchDictByType('operator_type', 'operatorTypeList')
    }
  },
  methods: {
    /**
     * @description 获取当前工作流关联的表单字段
     * */
    fetchFormColumns({ formCode, formVersion, sysId }) {
      if (!formCode || !formVersion || !sysId) {
        this.$message.error('未关联表单！拉取表单字段错误：未传入formCode 或 formVersion 或sysId!')
        return
      }
      trRequestGet(API.getFormColumnsInfo, { sysId, formCode, formVersion, fullConfig: true }).then(resp => {
        if (resp && resp.result) {
          const formConfig = JSON.parse(resp?.result?.formConfig ?? '{}')

          // 获取对应column的组件配置,表单配置为树形结构
          const getConfigItem = column =>
            treeFind(formConfig.schemas, node => {
              return node.fieldCode === column.fieldCode
            })

          this.listTypes.formColumns = resp.result.columns
            .filter(i => i.type !== 'associated-info') // 过滤关联信息组件
            .map(it => {
              return {
                ...it,
                label: it.fieldName,
                value: it.fieldCode,
                componentProps: getConfigItem(it)?.componentProps
              }
            })
        } else {
          this.listTypes.formColumns = []
        }
      })
    },
    /**
     * @拉取所有的操作符
     */
    fetchDictByType(dictType = 'operator_type', dictName = 'operatorTypeList') {
      dictDataList({
        dictTypeCode: dictType
      }).then(resp => {
        if (resp && resp.result) {
          this.listTypes[dictName] = resp.result?.map(item => {
            return {
              label: item.dictValue,
              value: item.dictCode
            }
          })
        } else {
          this.listTypes[dictName] = []
        }
      })
    },
    // updateProperties(properties) {
    //   window.bpmnInstances.modeling.updateProperties(this.bpmnElement, properties)
    // },
    // 更新表单式---
    // handleUpdateExpression({ expression, ruleFormData }) {
    //   this.updateSequenceFlow(expression)
    //   this.ruleList = ruleFormData.ruleList || []
    //   // 更新表单式
    //   this.$emit('setBranchConfig', this.id, this.ruleList)
    // },

    // 打开设置弹窗
    // openSettings(type) {
    //   const ref = this.$refs.ruleSetDialogRef
    //   // 清空历史数据
    //   ref.archiveContent = {
    //     form: false,
    //     main_text: false,
    //     attach_file: false
    //   }
    //   ref.saveModel = {
    //     content: '',
    //     id: null,
    //     processId: this.processInfo.id,
    //     type: type === 'knowledge' ? 'knowledge_center' : 'archive_center',
    //     archivistCatalogys: [],
    //     archivistConditions: []
    //   }
    //   // this.showSettingDialog = true
    // },
    // 关闭设置弹窗
    closeDialog() {
      this.$store.commit('SET_ARCHIVE_VISIBLE', false)
    }
  }
}
</script>

<style scoped>
.setting-span {
  float: right;
  padding-right: 40px;
  color: #409eff;
  cursor: pointer;
}

.setting-span:hover {
  text-decoration: underline;
}
</style>
