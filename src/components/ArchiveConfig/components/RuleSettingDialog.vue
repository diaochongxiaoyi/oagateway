<template>
  <el-dialog width="920px" :visible.sync="dialogVisible" :close-on-click-modal="false" title="归档配置" @close="$emit('close-dialog')">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="知识中心" name="knowledge_center">
        <el-form ref="archiveForm" class="archive-form" size="mini" label-width="120px" :model="saveModel" :rules="archiveRules">
          <!-- 归档内容 -->
          <el-form-item label="归档内容" prop="content">
            <el-checkbox v-model="archiveContent.form" :disabled="editDisabled">表单</el-checkbox>
            <el-checkbox v-model="archiveContent.main_text" style="margin-left: 50px" :disabled="editDisabled">正文</el-checkbox>
            <el-checkbox v-model="archiveContent.attach_file" style="margin-left: 50px" :disabled="editDisabled">附件</el-checkbox>
          </el-form-item>

          <!-- 归档目录 -->
          <el-form-item label="默认归档目录" prop="archivistCatalogys">
            <el-input v-model="catalogyNames" :disabled="editDisabled" readonly @click.native="showTreeDialog"></el-input>
          </el-form-item>
          <!-- 树弹窗 -->
          <knowledge-list
            v-model="saveModel.archivistCatalogys"
            :visible="KLdialogVisible"
            :tree-data="treeData"
            @confirm="handleConfirm"
            @close="KLdialogVisible = false"
          ></knowledge-list>

          <!-- 归档条件 -->
          <!-- <sub-rule-form
        ref="subRuleFormRef"
        v-model="ruleLists"
        :list-types="listTypes"
        :tree-data="treeData"
        @input="getInfo"
      ></sub-rule-form> -->
          <el-form-item label="条件归档">
            <el-button :disabled="editDisabled" type="primary" @click="addRuleForm">添加</el-button>
          </el-form-item>

          <el-form v-if="ruleForm.ruleList.length > 0" :model="ruleForm">
            <el-table :data="ruleForm.ruleList" :show-header="false">
              <el-table-column :show-header="false">
                <template slot-scope="scope">
                  <i v-if="!editDisabled" class="el-icon-delete del-icon" @click="delRuleForm(scope.$index)"></i>
                  <el-form-item :prop="'ruleList.' + scope.$index + '.ruleInfo'">
                    <sub-rule-form
                      v-model="scope.row"
                      :is-last="scope.$index === ruleForm.ruleList.length - 1"
                      :form-index="scope.$index"
                      :list-types="listTypes"
                      :tree-data="treeData"
                      :edit-disabled="editDisabled"
                      @input="getInfo"
                    ></sub-rule-form>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table>
          </el-form> </el-form
      ></el-tab-pane>
      <!-- <el-tab-pane label="配置管理" name="second">配置管理</el-tab-pane> -->
    </el-tabs>

    <div slot="footer">
      <el-button @click="$emit('close-dialog')">取消</el-button>
      <el-button v-if="!editDisabled" type="primary" @click="confirm">确定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { cloneDeep } from '@jxcc/tr-utils'
import SubRuleForm from './SubRuleForm.vue'
import KnowledgeList from './KnowledgeList.vue'
import API from '../api'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'

// import { listTypes } from './mockData.js'
const defaultData = {}
export default {
  name: 'RuleSettingDialog',
  components: { SubRuleForm, KnowledgeList },
  props: {
    showDialog: {
      type: Boolean,
      default: false,
      required: true
    },
    listTypes: {
      type: Object,
      default: () => {}
    },
    ruleList: {
      type: Array,
      default: () => []
    },
    processId: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      ruleForm: {
        ruleList: [
          // 每一个ele都是一个规则组
        ]
      },
      dialogVisible: false,
      activeName: 'knowledge_center',
      KLdialogVisible: false, // 控制弹窗显示
      treeData: [], // 树数据
      catalogyNames: '',
      archiveContent: {
        form: false,
        main_text: false,
        attach_file: false
      },

      ruleLists: [],

      saveModel: {
        content: '',
        id: null,
        processId: this.processId,
        type: this.type,
        archivistCatalogys: [],
        archivistConditions: []
      },
      isCatalogyRequired: true,
      archiveRules: {
        archivistCatalogys: [
          {
            required: true,
            message: '请选择默认归档目录',
            trigger: 'blur'
          }
        ],
        content: [
          {
            required: true,
            message: '请选择默认归档目录',
            trigger: 'blur'
          }
        ]
      }
    }
  },
  computed: {
    editDisabled() {
      return this.$store.state.user.dictEidt // 或 dictEdit
    }
  },
  watch: {
    showDialog: {
      handler(val) {
        this.dialogVisible = this.showDialog

        if (val) {
          const archiveSaveModel = this.$store.state.workflow.archiveSaveModel
          if (archiveSaveModel && Object.keys(archiveSaveModel).length > 0) {
            this.saveModel = cloneDeep(archiveSaveModel)
            this.archiveContent = {
              form: this.saveModel.content?.includes('form'),
              main_text: this.saveModel.content?.includes('main_text'),
              attach_file: this.saveModel.content?.includes('attach_file')
            }
            this.catalogyNames = this.saveModel.archivistCatalogys?.map(item => item.catalogyName).join('、') || ''
            this.ruleForm.ruleList = []
            if (Array.isArray(this.saveModel.archivistConditions)) {
              this.saveModel.archivistConditions.forEach(item => {
                const list = JSON.parse(item.subRuleList)
                this.ruleForm.ruleList.push(list)
              })
            }
          } else {
            this.getDetail(this.processId)
          }
        } else {
          this.setDefalutData()
          this.saveModel = {
            content: '',
            id: null,
            processId: this.processId,
            type: this.type,
            archivistCatalogys: [],
            archivistConditions: []
          }
          this.archiveContent = {
            form: false,
            main_text: false,
            attach_file: false
          }
          this.catalogyNames = ''
          this.ruleForm.ruleList = []
        }
      }
    },
    ruleList: {
      deep: true,
      handler(val) {
        if (val.length === 0) {
          this.ruleForm.ruleList = []
        } else {
          this.ruleForm.ruleList = JSON.parse(JSON.stringify(val))
        }
      }
    },
    archiveContent: {
      handler(newValue) {
        const trueProperties = []
        for (const key in newValue) {
          if (newValue[key]) {
            trueProperties.push(key)
          }
        }
        this.saveModel.content = trueProperties.join(',')
      },
      deep: true,
      immediate: true
    },
    processId: {
      handler(newValue) {
        if (newValue) {
          this.saveModel.processId = newValue
        }
      },
      deep: true,
      immediate: true
    },
    'ruleForm.ruleList': {
      handler(val) {
        // 动态触发表单校验

        this.archiveRules.archivistCatalogys = [
          {
            required: val.length < 1,
            message: '请选择默认归档目录',
            trigger: 'change'
          }
        ]
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    // 加载操作符字典
    this.loadTreeData()
    this.setDefalutData()
  },
  methods: {
    getDetail(processId) {
      trRequestGet(API.getOneByProcessId, { processId }).then(res => {
        if (res.code === 200 && res.result) {
          const data = res.result
          this.saveModel.content = data.content
          this.saveModel.id = data.id
          this.saveModel.processId = data.processId
          this.saveModel.type = data.type
          this.saveModel.archivistCatalogys = data.archivistCatalogys
          this.saveModel.archivistConditions = data.archivistConditions
          this.archiveContent = {
            form: data.content.includes('form'),
            main_text: data.content.includes('main_text'),
            attach_file: data.content.includes('attach_file')
          }
          this.catalogyNames = data.archivistCatalogys && data.archivistCatalogys.map(item => item.catalogyName).join('、')
          this.ruleForm.ruleList = []
          data.archivistConditions.forEach(item => {
            const list = JSON.parse(item.subRuleList)
            this.ruleForm.ruleList.push(list)
          })
        } else {
          this.saveModel = {
            content: '',
            id: null,
            processId: this.processId,
            type: this.type,
            archivistCatalogys: [],
            archivistConditions: []
          }
        }
      })
    },
    getInfo(val) {
      // this.ruleForm = val
      console.log('val= ', val)
    },
    // 加载树数据
    loadTreeData() {
      // 模拟树数据
      const param = {
        orgId: this.$store.state.user.buss_organ_id
      }
      this.$commonPost('knowledge', 'adminTreeList', param).then(res => {
        if (res.code == 200) {
          this.treeData = res?.result ?? []
        }
      })
    },
    handleClick() {},
    // 显示弹窗
    showTreeDialog() {
      if (this.editDisabled) {
        return
      }
      this.KLdialogVisible = true
    },
    addRuleForm() {
      this.ruleForm.ruleList.push({
        // 第一个是没有的规则组关系的
        opType: '&&',
        subRuleList: [
          {
            firstFieldName: '',
            operator: '',
            showSecFieldName: '',
            valType: '',
            secFieldName: '',
            valueFormat: '',
            relationType: '&&'
          }
        ],
        catalogyNames: '',
        archivistCatalogys: []
      })
    },
    delRuleForm(index) {
      // if (this.ruleForm.ruleList.length === 1) {
      //   return
      // }
      this.ruleForm.ruleList.splice(index, 1)
    },
    // 确认选择
    handleConfirm(selectedNodes) {
      this.catalogyNames = selectedNodes.map(node => node.name).join('、')
      // 将 selectedNodes 中的 catalogyCode 和 catalogyName 以对象形式 push 到 archivistCatalogys 中
      if (selectedNodes.length === 0) {
        this.saveModel.archivistCatalogys = []
      } else {
        this.saveModel.archivistCatalogys = []
        selectedNodes.forEach(node => {
          this.saveModel.archivistCatalogys.push({
            catalogyCode: node.code,
            catalogyName: node.name
          })
        })
      }
    },
    // startAdd() {
    //   this.$refs.subRuleFormRef.showCondition = true
    //   if (this.ruleLists.length === 0) {
    //     this.addCondition()
    //   }
    // },
    // addCondition() {
    //   // 添加新条件
    //   this.ruleLists.push({
    //     firstFieldName: '',
    //     operator: '',
    //     secFieldName: '',
    //     valueFormat: '',
    //     showSecFieldName: '',
    //     catalogyNames: '',
    //     archivistCatalogys: []
    //   })
    // },
    setDefalutData() {
      if (this.ruleList.length === 0) {
        this.ruleForm.ruleList = [
          // 每一个ele都是一个规则组
        ]
      } else {
        this.ruleForm.ruleList = JSON.parse(JSON.stringify(this.ruleList))
      }
    },
    // delRuleForm(index) {
    //   // if (this.ruleForm.ruleList.length === 1) {
    //   //   return
    //   // }
    //   this.ruleLists.splice(index, 1)
    // },
    // 拉取表单的字段
    // 表达式生成
    getExpression() {
      const ruleList = this.ruleForm.ruleList
      if (!ruleList.length) {
        return
      }
      //  (field_dBjT6nXE > 12) && dept_id in ["update_time"]

      const subExpArray = ruleList.map((rule, index) => {
        const subRuleExpress = this.getSubCombinedExpression(rule.subRuleList)
        if (index === ruleList.length - 1) {
          return `(${subRuleExpress})`
        } else {
          return `(${subRuleExpress}) ${rule.opType}`
        }
      })
      return '${' + `${subExpArray.join(' ')}` + '}'
    },
    checkOperator(data) {
      return data !== `==null` && data !== `!=null`
    },
    getSubCombinedExpression(ruleArray) {
      const expressions = ruleArray.map((rule, index) => {
        const { firstFieldName, operator, valType, secFieldName, relationType } = rule

        let subExpression = ''

        if (operator === 'in' || operator === 'notIn') {
          // 属于和不属于
          // 'NY' in ['NY','BJ']
          // const values = secFieldName.split(',')
          // subExpression = `${firstFieldName} ${operator} ["${values.join('","')}"]`
          subExpression = `${operator === 'in' ? '' : '!'}${this.formatDta(rule)}.contains(${firstFieldName})`
        } else if (operator === 'contains' || operator === 'notContains') {
          // contains(name,"张三")
          // 包含和不包含
          subExpression = `${operator === 'contains' ? '' : '!'}${firstFieldName}.contains(${this.formatDta(rule)})`
          // subExpression = `${operator}(${firstFieldName}, "${secFieldName}")`
        } else {
          // age >= 1
          if (operator === '==null' || operator === '!=null') {
            const filedInfo = this.listTypes.formColumns.find(item => item.fieldCode === firstFieldName)
            if (filedInfo.dataTypeCode !== 'DECIMAL') {
              subExpression = `${operator === '==null' ? '' : '!'} ${firstFieldName}.isEmpty() `
            } else {
              subExpression = `${firstFieldName} ${operator} `
            }
          } else {
            subExpression = `${firstFieldName} ${operator} ${this.formatDta(rule)}`
          }
        }
        // 最后一个表达式是没有
        if (index === ruleArray.length - 1) {
          return `${subExpression}`
        }
        return `${subExpression} ${relationType}`
      })

      // 使用关系运算符将子表达式组合成一个大的逻辑表达式
      const combinedExpression = expressions.join(' ')
      console.log('expressions = ', expressions, combinedExpression)

      return combinedExpression
    },
    formatDta(data) {
      if (data.valType === 'fixed_value') {
        const json = this.listTypes.formColumns.find(item => item.fieldCode === data.firstFieldName) || {}
        const dataTypeCode = json.dataTypeCode
        if (dataTypeCode === 'DECIMAL' || dataTypeCode === 'TIMESTAMP' || dataTypeCode === 'BIT') {
          return `${data.secFieldName}`
        } else {
          return `'${data.secFieldName}'`
        }
      } else {
        return `${data.secFieldName}`
      }
    },
    validate() {
      const arr = []
      this.ruleForm.ruleList.forEach(item => {
        item.subRuleList.forEach(res => {
          const { firstFieldName, operator, valType, secFieldName, relationType } = res
          if (this.checkOperator(operator)) {
            if (firstFieldName && operator && valType && secFieldName && relationType) {
              arr.push(true)
            } else {
              arr.push(false)
            }
          } else {
            if (firstFieldName && operator && relationType) {
              arr.push(true)
            } else {
              arr.push(false)
            }
          }
        })
      })
      const flag = arr.every(item => !!item || item === false)
      return flag
    },
    confirm() {
      this.$refs.archiveForm.validate(valid => {
        if (!valid) {
          return
        }
        if (!this.validate()) {
          this.$message.warning('请输入所有内容')
          return
        }
        const expressData = {
          expression: this.getExpression(),
          ruleFormData: this.ruleForm
        }
        this.saveModel.archivistConditions = []
        this.ruleForm.ruleList.forEach(item => {
          const subRuleExpress = this.getSubCombinedExpression(item.subRuleList)
          this.saveModel.archivistConditions.push({
            archivistCatalogy: item.archivistCatalogys,
            expression: subRuleExpress,
            subRuleList: JSON.stringify(item)
          })
        })

        // 分割 expression
        if (this.saveModel.archivistConditions.length > 0) {
          for (const item of this.saveModel.archivistConditions) {
            if (item.archivistCatalogy.length === 0) {
              this.$message.warning('请选择归档目录')
              return
            }
          }
        }
        this.saveModel.type = this.activeName
        console.log('saveModel = ', this.saveModel)
        this.$store.commit('workflow/setArchiveSaveModel', this.saveModel)
        this.$emit('close-dialog')
        // const apiName = this.saveModel.id ? 'updateById' : 'save'
        // trRequestPost(API[apiName], this.saveModel).then(res => {
        //   if (res.code === 200) {
        //     this.$message.success('保存成功')
        //   }
        // })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.del-icon {
  position: absolute;
  cursor: pointer;
  right: 23px;
  top: 16px;
  z-index: 10;
  font-size: 14px;
  &:hover {
    color: #409eff;
  }
}
</style>
