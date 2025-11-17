<template>
  <div>
    <div class="form-wrapper">
      <el-form ref="form" :model="ruleForm" class="rule-form">
        <el-table ref="table" :data="ruleForm.subRuleList" empty-text="暂无数据" style="width: 100%; font-size: 14px">
          <!-- 单个条件 字段 -->
          <el-table-column prop="firstFieldName">
            <template slot-scope="scope">
              <el-form-item :prop="'subRuleList.' + scope.$index + '.firstFieldName'" placeholder="表单字段">
                <el-select
                  v-model="scope.row.firstFieldName"
                  :disabled="editDisabled"
                  @change="handlerChange(scope.row)"
                  @visible-change="visible => visibleChange(visible, scope.row)"
                >
                  <el-option v-for="f in listTypes.formColumns" :key="f.value" :value="f.value" :label="f.label"></el-option>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>

          <!-- 操作符 -->
          <el-table-column prop="operator">
            <template slot-scope="scope">
              <el-form-item :prop="'subRuleList.' + scope.$index + '.operator'" placeholder="操作符">
                <el-select v-model="scope.row.operator" :disabled="editDisabled" @change="handlerChangeOperator(scope.row)">
                  <el-option v-for="op in filterOper(scope.row)" :key="op.code" :value="op.value" :label="op.label"></el-option>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>

          <!-- 值的来源：固定值，或者表单字段 -->
          <el-table-column prop="valType" width="110">
            <template slot-scope="scope">
              <el-form-item :prop="'subRuleList.' + scope.$index + '.valType'" placeholder="来源">
                <el-select
                  v-if="checkOperator(scope.$index)"
                  v-model="scope.row.valType"
                  :disabled="editDisabled"
                  @change="handlerChangevalType(scope.row)"
                >
                  <el-option v-for="val in listTypes.valueTypeList" :key="val.code" :value="val.value" :label="val.label"></el-option>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>

          <!-- 第二个字段 -->
          <el-table-column prop="secFieldName" width="180">
            <template slot-scope="scope">
              <el-form-item v-if="checkOperator(scope.$index)" :prop="'subRuleList.' + scope.$index + '.secFieldName'">
                <template v-if="scope.row.valType === 'form_field'">
                  <el-select v-model="scope.row.secFieldName" placeholder="表单字段" :disabled="editDisabled">
                    <el-option v-for="f in listTypes.formColumns" :key="f.value" :value="f.value" :label="f.label"></el-option>
                  </el-select>
                </template>
                <template v-else>
                  <!-- 人员选择 -->
                  <user-choice
                    v-if="scope.row.compCode === 'user-choice' || scope.row.compCode === 'current-user'"
                    v-model="scope.row.secFieldName"
                    multiple
                    placeholder="请选择人员"
                    :disabled="editDisabled"
                    @afterInit="data => afterInit(scope.row, data, 'name')"
                  ></user-choice>
                  <!-- 职位选择 -->
                  <position-choice
                    v-else-if="scope.row.compCode === 'position-choice' || scope.row.compCode === 'current-position'"
                    v-model="scope.row.secFieldName"
                    multiple
                    placeholder="请选择职位"
                    :disabled="editDisabled"
                    @afterInit="data => afterInit(scope.row, data, 'positionName')"
                  ></position-choice>
                  <!-- 组织选择 -->
                  <tr-organization-choice
                    v-else-if="scope.row.compCode === 'organization-choice' || scope.row.compCode === 'current-organization'"
                    v-model="scope.row.secFieldName"
                    multiple
                    placeholder="请选择部门"
                    :disabled="editDisabled"
                    @after-init="data => afterInit(scope.row, data, 'name')"
                  ></tr-organization-choice>
                  <!-- 日期组件 -->
                  <template v-else-if="scope.row.compCode === 'date' || scope.row.compCode === 'date-range'">
                    <el-date-picker
                      v-model="scope.row.secFieldName"
                      class="date"
                      :type="scope.row.valueFormat && scope.row.valueFormat.indexOf('H') > -1 ? 'datetime' : 'date'"
                      placeholder="选择日期"
                      :format="scope.row.valueFormat"
                      value-format="timestamp"
                      :disabled="editDisabled"
                    ></el-date-picker>
                  </template>

                  <!-- checkbox,select,radio,switch -->
                  <template
                    v-else-if="
                      scope.row.compCode === 'checkbox' ||
                      scope.row.compCode === 'select' ||
                      scope.row.compCode === 'radio' ||
                      scope.row.compCode === 'switch'
                    "
                  >
                    <el-select
                      v-model="scope.row.secFieldName"
                      :disabled="editDisabled"
                      @change="val => handleSecFieldNameChange(val, scope.row)"
                    >
                      <el-option v-for="op in scope.row.options" :key="op.fieldCode" :value="op.value" :label="op.label"></el-option>
                    </el-select>
                  </template>

                  <template v-else-if="scope.row.compCode === 'cascade'">
                    <el-cascader
                      :ref="`cascader${scope.$index}`"
                      v-model="scope.row.secFieldName"
                      :options="scope.row.options"
                      :props="scope.row.props"
                      :disabled="editDisabled"
                      @change="val => handleCascadeChange(val, scope.row, scope.$index)"
                    >
                    </el-cascader>
                  </template>

                  <el-input v-else v-model="scope.row.secFieldName" placeholder="目标值" :disabled="editDisabled"></el-input>
                </template>
              </el-form-item>
            </template>
          </el-table-column>

          <!-- label	Radio 的 value -->
          <el-table-column prop="relationType" width="190">
            <template slot-scope="scope">
              <el-form-item :prop="'subRuleList.' + scope.$index + '.relationType'">
                <label class="rela-wrapper">
                  条件关系
                  <el-radio-group v-model="scope.row.relationType" :disabled="editDisabled">
                    <el-radio v-for="re in listTypes.relationTypeList" :key="re.value" :label="re.value">{{ re.label }}</el-radio>
                  </el-radio-group>
                </label>
              </el-form-item>
            </template>
          </el-table-column>

          <el-table-column prop="index" width="110">
            <template slot-scope="scope">
              <el-form-item>
                <el-button type="primary" :disabled="editDisabled" @click="() => addRule(scope.$index, scope.row)">+</el-button>
                <el-button type="danger" :disabled="editDisabled" @click="() => delRule(scope.$index, scope.row)">-</el-button>
              </el-form-item>
            </template>
          </el-table-column>

          <!-- 表达式展示 -->
          <template #append>
            <div class="rule-wrapper">
              <ul>
                <li v-for="(ri, rIndex) in ruleForm.subRuleList" :key="Math.random() + ri.firstFieldName">
                  <span v-if="ri.firstFieldName" class="rule-field">{{ getNameFromDict(ri.firstFieldName, 'formColumns') }}</span>
                  <span v-if="ri.operator" class="rule-op">{{ getNameFromDict(ri.operator, 'operatorTypeList') }}</span>
                  <span v-if="ri.secFieldName || ri.secFieldName === false" class="rule-field">{{
                    ri.valType === 'form_field' ? getNameFromDict(ri.secFieldName, 'formColumns') : formatData(ri)
                  }}</span>
                  <p v-if="ri.relationType && rIndex !== ruleForm.subRuleList.length - 1">
                    <span class="rule-op">{{ getNameFromDict(ri.relationType, 'relationTypeList') }}</span>
                  </p>
                </li>
              </ul>

              <el-form-item label="归档目录:" style="margin-top: 20px" :rules="{ required: true }">
                <el-input
                  v-model="ruleForm.catalogyNames"
                  style="width: 85%"
                  readonly
                  :disabled="editDisabled"
                  @click.native="showTreeDialog(formIndex)"
                ></el-input>
              </el-form-item>
            </div>
          </template>
        </el-table>
      </el-form>
    </div>
    <!-- <div class="op-wrapper">
      <label class="op-wrapper--label">
        条件组关系
        <el-radio-group v-model="ruleForm.opType">
          <el-radio v-for="re in listTypes.relationTypeList" :key="re.value" :label="re.value">{{ re.label }}</el-radio>
        </el-radio-group>
      </label>
    </div> -->
    <knowledge-list
      v-model="value.archivistCatalogys"
      :visible="KLdialogVisible"
      :tree-data="treeData"
      :disabled="editDisabled"
      @confirm="handleConfirm"
      @close="KLdialogVisible = false"
    ></knowledge-list>
  </div>
</template>
<script>
// import { UserChoice } from '../../../components/UserChoice'
// import { OrganizationChoice } from '../../../components/OrganizationChoice'
// import { PositionChoice } from '../../../components/PositionChoice'
// import { getInterfaceData } from '../../../../../../../utils/attachcolumns-utils'
import { UserChoice } from './UserChoice'
import { OrganizationChoice } from './OrganizationChoice'
import { PositionChoice } from './PositionChoice'
import { getInterfaceData } from '@jxcc/tr-workflow-lite/src/utils/attachcolumns-utils'
import { dateFormat } from '@jxcc/tr-utils'
import { getCascaderLabels } from '../branch-utils.js'
import KnowledgeList from './KnowledgeList.vue'
import { fetchFormDictByCode } from '../api.js'
export default {
  name: 'SubRuleForm',
  components: {
    UserChoice,
    OrganizationChoice,
    PositionChoice,
    KnowledgeList
  },
  props: {
    // 字典
    listTypes: {
      type: Object,
      default: () => {},
      required: true
    },
    // 子规则表单的序号
    formIndex: {
      type: Number,
      default: 0
    },
    // 双向绑定的值
    value: {
      type: Object,
      default: () => {}
    },
    treeData: {
      type: Array,
      default: () => []
    },
    isLast: {
      type: Boolean,
      default: false
    },
    editDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      KLdialogVisible: false,
      ruleForm: this.value,
      currentIndex: null,
      fieldJson: {
        'input-number': ['>', '>=', '<', '<=', '==', '!=', `==null`, `!=null`],
        amount: ['>', '>=', '<', '<=', '==', '!=', `==null`, `!=null`],
        input: ['==', '!=', `==null`, `!=null`, 'contains', 'notContains'],
        textarea: ['==', '!=', `==null`, `!=null`, 'contains', 'notContains'],
        select: [`==null`, `!=null`, 'contains', 'notContains'],
        switch: [`==null`, `!=null`, 'contains', 'notContains'],
        radio: [`==null`, `!=null`, 'contains', 'notContains'],
        checkbox: [`==null`, `!=null`, 'contains', 'notContains'],
        cascade: [`==null`, `!=null`, 'contains', 'notContains'],
        'date-range': ['>', '>=', '<', '<=', '==', '!=', `==null`, `!=null`], // 日期范围
        date: ['>', '>=', '<', '<=', '==', '!=', `==null`, `!=null`], // 日期选择
        'position-choice': [`==null`, `!=null`, 'in', 'notIn'], // 职位选择
        'current-position': [`==null`, `!=null`, 'in', 'notIn'], // 当前职位
        'organization-choice': [`==null`, `!=null`, 'in', 'notIn'], // 组织选择
        'current-organization': [`==null`, `!=null`, 'in', 'notIn'], // 当前部门
        'user-choice': [`==null`, `!=null`, 'in', 'notIn'], // 人员选择
        'current-user': [`==null`, `!=null`, 'in', 'notIn'] // 当前用户
      },
      optionsCache: new Map()
    }
  },
  computed: {
    //过滤操作符
    //非必填时，人员、部门、职位选择器只有为空不为空
    filterOper() {
      const arr = ['position-choice', 'organization-choice', 'user-choice']
      const defaultField = [`==null`, `!=null`]
      return data => {
        const filedInfo = this.listTypes.formColumns.find(item => item.fieldCode === data.firstFieldName)
        if (filedInfo && this.fieldJson[filedInfo.compCode]) {
          if (arr.indexOf(filedInfo.compCode) > -1 && !filedInfo.require) {
            return this.listTypes.operatorTypeList.filter(item => defaultField.indexOf(item.value) > -1)
          }
          return this.listTypes.operatorTypeList.filter(item => this.fieldJson[filedInfo.compCode].indexOf(item.value) > -1)
        } else return this.listTypes.operatorTypeList
      }
    },
    checkOperator() {
      return index => {
        return this.ruleForm.subRuleList?.[index].operator !== `==null` && this.ruleForm.subRuleList?.[index].operator !== `!=null`
      }
    },
    /**
     * 格式化数据展示
     */
    formatData() {
      return row => {
        if (row.compCode === 'date' || row.compCode === 'date-range') {
          return row.secFieldName ? dateFormat(row.secFieldName, row.valueFormat) : ''
        } else return row.showSecFieldName || row.showSecFieldName
      }
    }
  },
  watch: {
    ruleForm: {
      deep: true,
      immediate: true,
      handler(val) {
        this.$emit('input', val)
      }
    },
    value(newVal) {
      this.ruleForm = newVal
    }
  },
  methods: {
    showTreeDialog(index) {
      // this.currentIndex = index // 保存当前操作的索引
      this.KLdialogVisible = true
    },
    // 确认选择
    handleConfirm(selectedNodes) {
      // if (this.currentIndex === null) return

      // const currentItem = this.ruleForm

      if (this.ruleForm) {
        // 更新目录名称显示
        this.ruleForm.catalogyNames = selectedNodes.map(node => node.name).join('、')

        // 更新归档目录数据
        this.ruleForm.archivistCatalogys = selectedNodes.map(node => ({
          catalogyCode: node.code,
          catalogyName: node.name
        }))

        // 清空当前索引
        // this.currentIndex = null
      }

      this.KLdialogVisible = false
    },
    afterInit(row, data, key) {
      const showSecFieldName = data.map(item => item[key]).join()
      row.showSecFieldName = showSecFieldName
    },
    // 填充展示字段
    handlerChangeData(row) {
      const showSecFieldName = row.options.find(item => item.value === row.secFieldName).label
      row.showSecFieldName = showSecFieldName
    },
    handlerChange(row) {
      row.operator = ''
      const filedInfo = this.listTypes.formColumns.find(item => item.fieldCode === row.firstFieldName)
      row.compCode = filedInfo.compCode
      row.valType = ''
      row.valueFormat = filedInfo.valueFormat
      row.filedInfo = { ...filedInfo }
      row.secFieldName = ''
    },
    visibleChange(visible, row) {
      console.log('visibleChange ===>', visible, 'row ===>', row)
      // 下拉框展开且已有值时触发
      if (row.firstFieldName) {
        const filedInfo = this.listTypes.formColumns.find(item => item.fieldCode === row.firstFieldName)
        this.setOption(row, filedInfo)
      }
    },

    /**
     * 设置表单选项数据
     * @param {Object} row - 行数据对象
     * @param {Object} filedInfo - 字段配置信息
     * @returns {Promise<void>}
     */
    async setOption(row, filedInfo) {
      // 处理开关类型组件
      if (filedInfo.type === 'switch') {
        row.options = [
          { label: '开', value: true },
          { label: '关', value: false }
        ]
      } else {
        const props = filedInfo?.componentProps
        let options
        // 处理动态数据源(API或字典)
        if (props?.dataSource === 'DICT' || props?.dataSource === 'INTERFACE') {
          const cacheKey = `options_${props.apiId || props.dictTypeCode}`
          const cachedOptions = this.optionsCache?.get(cacheKey)
          if (cachedOptions) {
            options = cachedOptions
          } else {
            this.optionsCache = this.optionsCache || new Map()
            options = props.apiId ? await this.fetchOptionData(row, props) : await this.fetchFromDict(props.dictTypeCode)
            this.optionsCache.set(cacheKey, options)
          }
        } else {
          // 使用配置的静态选项
          options = filedInfo.options
        }
        // 设置回去
        row.options = options
      }

      // 设置secFieldName的显示值
      if (row.secFieldName) {
        row.showSecFieldName = row.options.find(i => i.value === row.secFieldName)?.label ?? ''
      }
    },

    // 获取组件配置的接口中的options
    async fetchOptionData(row, componentProps) {
      const resp = await getInterfaceData(componentProps.apiId, true)

      if (resp && resp.result) {
        const list = resp.result?.content ?? []

        // 特殊处理 cascade
        if (row.compCode === 'cascade') {
          row.props = {
            label: componentProps.apiLabelKey,
            value: componentProps.apiValueKey,
            children: componentProps.apiChildrenKey
          }
          return list
        }

        // 处理其他的组件 radio,select等
        const newList = list.map(it => {
          return {
            label: it[componentProps.apiLabelKey],
            value: it[componentProps.apiValueKey]
          }
        })
        return newList
      } else {
        return []
      }
    },
    /**
     * 获取表单字典的数据
     * @param {String} code 字典的code
     */
    async fetchFromDict(code) {
      if (!code) return
      const resp = await fetchFormDictByCode(code)
      if (Array.isArray(resp?.result)) {
        return resp.result.map(i => ({ value: i.dictCode, label: i.dictValue }))
      } else {
        return []
      }
    },
    handleSecFieldNameChange(val, row) {
      if (Array.isArray(row.options) && row.options.length) {
        const label = row.options.find(i => i.value === val)?.label
        row.showSecFieldName = label
      }
    },
    // 响应值的类型变化，重置字段
    handlerChangevalType(row) {
      row.secFieldName = ''
      row.showSecFieldName = ''
    },
    handleCascadeChange(val, row, index) {
      // 获取选中节点的所有信息
      row.showSecFieldName = getCascaderLabels(val, row.options, row.props)
      console.log('handleCascadeChange ==>', val, row)
    },
    handlerChangeOperator(row) {
      if (row.operator === `==null` || row.operator === `!=null`) {
        row.valType = ''
        row.secFieldName = ''
      }
    },
    addRule(index, row) {
      if (!this.ruleForm.subRuleList[index].relationType) {
        this.$message.info('请先选择规则之间的关系！')
        return
      }
      this.ruleForm.subRuleList.push({
        firstFieldName: '',
        operator: '',
        valType: '',
        secFieldName: '',
        valueFormat: '',
        showSecFieldName: '',
        relationType: '&&'
      })
    },
    delRule(index, row) {
      if (this.ruleForm.subRuleList.length === 1) {
        return
      }
      this.ruleForm.subRuleList.splice(index, 1)
    },
    delFrom() {
      this.$confirm('确认要删除该规则组么？', '删除确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        titleType: 'error'
      })
        .then(() => {
          this.$emit('del-form', this.formIndex)
        })
        .catch(err => {
          console.log('err = ', err)
          this.$message.info('已取消删除操作！')
        })
    },
    getNameFromDict(val, dictName) {
      const target = this.listTypes[dictName].find(i => i.value === val)
      return target?.label
    },
    addRuleForm() {
      if (!this.ruleForm.opType) {
        this.$message.info('请先选择规则组之间的关系！!')
        return
      }
      this.$emit('add-form', this.formIndex)
    }
  }
}
</script>

<style lang="scss" scoped>
.form-item {
  display: inline-block;
  position: relative;
}
.form-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  .rule-form {
    width: 100%;
    border: 2px dotted #66b1ff;
  }
}
.rela-wrapper {
  font-weight: normal;
}

.rule-wrapper {
  padding: 0.8em;
  .rule-op {
    padding-left: 0.5em;
    padding-right: 0.5em;
  }
  .rule-field {
    color: #66b1ff;
  }
}

.op-wrapper {
  margin-top: 1em;
  display: flex;
  justify-content: center;
  align-items: center;
  &--label {
    padding-left: 10px;
  }
}
::v-deep .el-date-editor--datetime .el-input__inner {
  width: 160px !important;
  padding-right: 10px !important;
}
</style>
