<!--
 * @Descripttion: TrTable  组件拆分
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-30 14:05:09
-->
<!-- 信息报送的放假消息填写表，修改tip显示条件 -->
<template>
  <div class="tr-table">
    <!-- 顶部操作栏 -->
    <el-row v-if="isShowTop" type="flex" justify="flex-end" style="margin-top: 10px">
      <el-col :span="18">
        <el-button
          v-for="(item, index) in getTopButtons"
          :key="index"
          :type="item.type"
          :title="item.title"
          :disabled="(typeof item.disabled === 'function' ? item.disabled() : item.disabled) || formDisabled"
          @click="item.func && item.func()"
        >
          <i v-if="item.icon" :class="renderIcon(item)" />{{ item.name }}</el-button
        >
        <!-- topButtons预留插槽 -->
        <slot name="topButtons"> </slot>
      </el-col>
      <!-- 刷新表格设置按钮 -->
      <el-col :span="6">
        <!-- <slot name="topRightButtons"> </slot> -->
        <div style="text-align: right">
          <!-- topRightButtons 预留插槽 -->
          <slot name="topRightButtons"> </slot>
          <el-button-group>
            <!-- 刷新列表 -->
            <el-button v-if="showRefresh" title="刷新列表" style="font-size: 14px" @click="$emit('refresh-list')">
              <i class="el-icon-refresh"></i>
            </el-button>
            <!-- 自定义表头按钮 -->
            <el-button v-if="columnSetting" title="配置表格列" style="font-size: 14px" @click="setTitle">
              <i class="el-icon-setting"></i>
            </el-button>
          </el-button-group>
        </div>
      </el-col>
    </el-row>
    <div v-else style="margin-top: 10px"></div>
    <!-- 表格 -->
    <el-form ref="table-form" :model="{ data: tableData }" :disabled="formDisabled">
      <el-table
        ref="el-table"
        class="table-fixed"
        :data="tableData"
        border
        fit
        :row-key="keyField"
        :row-class-name="({ row, rowIndex }) => (row._index = rowIndex)"
        :class="{
          radioStyle: table.firstColumn && table.firstColumn.type === 'radio'
        }"
        :header-cell-style="() => iHeaderCellStyle"
        v-bind="{
          stripe: true,
          'max-height': 500,
          summaryMethod: defaultSummaryMethod,
          ...$attrs
        }"
        @sort-change="handleSoltChange"
        @current-change="handleCurrentChange"
        @row-click="rowClick"
        @selection-change="selectionChange"
        @select="selectItem"
        @select-all="selectAll"
      >
        <!-- 第一列指定 类型:selection/radio/index -->
        <div v-if="table.firstColumn">
          <!-- 复选框 -->
          <el-table-column
            v-if="table.firstColumn.type === 'selection'"
            v-bind="{ align: 'center', ...table.firstColumn }"
            :selectable="!!isSelectable ? selectableFun : () => true"
          />
          <!-- 单选框 -->
          <el-table-column v-else-if="table.firstColumn.type === 'radio'" v-bind="{ align: 'center', ...table.firstColumn }">
            <template slot-scope="scope">
              <el-radio
                v-if="keyField"
                v-model="radioCheckId"
                :label="scope.row[keyField]"
                @click.native.prevent="radioChange(scope.row, scope.$index)"
              />
              <el-radio v-else v-model="radioCheckId" :label="scope.$index" @click.native.prevent="radioChange(scope.row, scope.$index)" />
            </template>
          </el-table-column>
          <!-- 序列号 -->
          <el-table-column v-else-if="table.firstColumn.type === 'index'" v-bind="{ align: 'center', ...table.firstColumn }">
            <template slot-scope="scope">
              <span>{{ showPagination ? (pageNum - 1) * pageSize + scope.$index + 1 : scope.$index + 1 }}</span>
            </template>
          </el-table-column>
        </div>
        <!-- 表格主体内容 -->
        <template v-for="(item, index) in dynamicColumns">
          <!-- 表头设置 常规表头 -->
          <template v-if="!item.children">
            <el-table-column
              v-if="typeof item.show === 'function' ? item.show() : item.show === false ? item.show : true"
              :key="item.prop ? item.prop + index : index"
              :label="item.label"
              :prop="item.prop"
              :fixed="item.fixed"
              :min-width="item['min-width'] || item.minWidth || item.width"
              :width="item.width"
              :sortable="item.sort"
              :render-header="item.renderHeader || (item.headerRequired && renderHeaderRequired)"
              :align="item.align || 'left'"
              :show-overflow-tooltip="typeof item.showTip === 'function' ? item.showTip() : showTipCompact(item)"
              v-bind="{ ...item.bind }"
              v-on="{ ...item.event }"
            >
              <template slot-scope="scope">
                <!-- 非编辑模式 -->
                <template v-if="!isEditMode">
                  <!-- 自定义component -->
                  <template v-if="item.component">
                    <component :is="item.component" :value="scope.row[item.prop]" v-bind="item.bind" :info="scope.row"></component>
                  </template>
                  <!-- render渲染 -->
                  <template v-else-if="item.render">
                    <render-component :column="item" :row="scope.row" :render="item.render" :index="scope.$index" />
                  </template>
                  <!-- 自定义插槽 -->
                  <template v-else-if="item.slotName">
                    <slot :name="item.slotName" :param="scope" :scope="scope"></slot>
                  </template>
                  <!-- 单个单元格编辑 -->
                  <template v-else-if="typeof item.canEdit === 'function' ? item.canEdit(scope.row) : item.canEdit">
                    <edit-cell
                      v-model="scope.row[scope.column.property]"
                      :can-edit="typeof item.canEdit === 'function' ? item.canEdit(scope.row) : item.canEdit"
                      :config-edit="item.configEdit"
                      :prop="item.prop"
                      :record="scope"
                      v-bind="$attrs"
                      @change-event="e => $emit('handle-change-event', e, scope.$index, scope.row)"
                    >
                      <slot
                        v-if="item.configEdit && item.configEdit.editSlotName"
                        :name="item.configEdit.editSlotName"
                        :scope="scope"
                      ></slot>
                    </edit-cell>
                  </template>
                  <!-- 默认展示  -->
                  <span v-else :style="{ color: typeof item.color === 'function' ? item.color(scope.row) : item.color }">
                    {{ getCellValue(item, scope.row, scope.row[item.prop]) }}
                  </span>
                </template>
                <!-- 编辑模式 -->
                <template v-else>
                  <!-- 整行编辑 -->
                  <edit-cell
                    ref="editCell-row"
                    v-model="scope.row[scope.column.property]"
                    can-edit
                    :config-edit="item.configEdit"
                    :prop="item.prop"
                    :record="scope"
                    v-bind="$attrs"
                    @change-event="e => $emit('handle-change-event', e, scope.$index, scope.row)"
                  >
                    <slot v-if="item.configEdit && item.configEdit.editSlotName" :name="item.configEdit.editSlotName" :scope="scope"></slot>
                  </edit-cell>
                </template>
              </template>
            </el-table-column>
          </template>
          <!-- 表头设置 多级表头 -->
          <multi-header v-else :key="index + 'm'" :item="item" />
        </template>
        <!-- 操作按钮 -->
        <!-- rowButtons预留插槽 -->
        <slot name="rowButtons">
          <!-- rowButtonsConfig 操作栏配置  label fixed width-->
          <el-table-column
            v-if="realRowButtons.length"
            :label="(table.rowButtonsConfig && table.rowButtonsConfig.label) || '操作'"
            fixed="right"
            :width="(table.rowButtonsConfig && (table.rowButtonsConfig.width || table.rowButtonsConfig.minWidth)) || 130"
            class-name="operator"
          >
            <template slot-scope="scope">
              <el-button
                v-for="(item, index) in getRowButtons"
                v-show="item.showbtn ? (typeof item.showbtn === 'function' ? item.showbtn(scope.row) : item.showbtn) : true"
                :key="index + 's'"
                type="text"
                style="font-size: 15px; margin-left: 4px; font-weight: 500"
                :title="item.title"
                :disabled="typeof item.disabled === 'function' ? item.disabled(scope.row) : item.disabled"
                @click.stop.prevent="item.func && item.func(scope.row, scope.$index, tableData)"
              >
                <!-- render渲染 -->
                <template v-if="item.render">
                  <render-component :column="item" :row="scope.row" :render="item.render" :index="scope.$index" />
                </template>
                <span v-if="!item.render">
                  <i
                    v-if="item.icon"
                    :class="renderIcon(item, scope)"
                    style="font-weight: 500; font-size: 16px"
                    :style="Object.prototype.hasOwnProperty.call(item, 'customerStyle') ? item.customerStyle : ''"
                  ></i>
                  <span v-else style="font-size: 13px">{{ item.name }}</span>
                </span>
              </el-button>
              <el-dropdown
                v-if="getRowButtonsDown.length"
                trigger="click"
                @command="command => getRowButtonsDown[command].func && getRowButtonsDown[command].func(scope.row, scope.$index, tableData)"
              >
                <span class="el-dropdown-link">
                  <i class="el-icon-arrow-down el-icon--right" style="font-size: 14px; color: #409eff" />
                </span>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="(item, index) in getRowButtonsDown"
                    :key="index"
                    :disabled="typeof item.disabled === 'function' ? item.disabled(scope.row) : item.disabled"
                    :command="index"
                  >
                    <i
                      v-if="item.icon"
                      :class="renderIcon(item, scope)"
                      style="font-weight: 500; font-size: 16px"
                      :style="Object.prototype.hasOwnProperty.call(item, 'customerStyle') ? item.customerStyle : ''"
                    ></i>
                    <span style="font-size: 13px">{{ item.name }}</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
        </slot>
      </el-table>
    </el-form>
    <!-- 合计 -->
    <slot name="summary" />
    <!-- 分页 -->
    <el-pagination
      v-show="total > 0 && showPagination"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      v-bind="$attrs"
      v-on="$listeners"
    />
    <!-- 头配置 -->
    <column-config
      v-if="columnSetting"
      ref="column-config"
      :column-set-current="columnSet"
      :columns="columns"
      :table-name="tableName"
      v-bind="$attrs"
      @column-setting="v => (columnSet = v)"
    />
  </div>
</template>

<script>
import RenderComponent from './RenderComponent'
import ColumnConfig from './ColumnConfig'
import EditCell from './EditCell'
import MultiHeader from './MultiHeader'
import { el } from '@jxcc/tr-report-tool'
// import TrExtendComp from '../TrExtendComp'
// import { requireAuth } from '@/settings'
export default {
  name: 'TrTableInform',
  components: {
    RenderComponent,
    ColumnConfig,
    EditCell,
    MultiHeader
    // ...TrExtendComp
  },
  props: {
    tableName: {
      type: String,
      default: 'default'
    },
    // table
    table: {
      type: Object,
      default: () => {
        return {}
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // table 数据源
    data: {
      type: Array,
      default: () => [],
      required: true
    },
    // 表头数据
    columns: {
      type: Array,
      default: () => [],
      required: true
    },
    // 编辑模式(整行编辑模式 isEditCell)
    isEditMode: {
      type: Boolean,
      default: false
    },
    // 是否开始 表格配置功能 默认关闭
    columnSetting: {
      type: Boolean,
      default: false
    },
    // 是否显示刷新按钮 默认不显示
    showRefresh: {
      type: Boolean,
      default: false
    },
    // 是否显示分页
    showPagination: {
      type: Boolean,
      default: false
    },
    // 关键字段 ==> row-key
    keyField: {
      type: String,
      default: 'id'
    },
    // 顶部按钮集合
    topButtons: {
      type: Array,
      default: () => []
    },
    // 行内按钮集合
    rowButtons: {
      type: Array,
      default: () => []
    },
    // 当前页
    pageNum: {
      type: Number,
      default: 1
    },
    isSelectable: {
      type: Boolean,
      default: false
    },
    // 分页大小
    pageSize: {
      type: Number,
      default: 10
    },
    // 总条数
    total: {
      type: Number,
      default: 0
    },
    // 是否开启点击整行选中单选框
    rowClickRadio: {
      type: Boolean,
      default: false
    },
    // HeaderCell部样式
    iHeaderCellStyle: {
      type: String,
      default: 'height:36px;padding:0px;background-color:#DEE2ED;color:#333333;font-weight:600'
    },
    // 是否需要顶部操作栏
    isShowTop: {
      type: Boolean,
      default: true
    },
    // 是否打开log
    debug: {
      type: Boolean,
      default: false
    },
    selectableFun: {
      type: Function,
      default: row => {
        if (row.state === 'init' || row.state === 'withdraw') {
          return true
        }
      }
    }
  },
  data() {
    return {
      tableData: this.data,
      radioCheckId: null,
      radioCheck: null,
      // 动态表头对应的数据
      columnSet: [],
      // 对应有权限的顶部按钮
      topButtonAuths: [],
      // 对应有权限的行内按钮
      rowButtonAuths: [],
      // 内部选中数据
      selectedList: [],
      // 当前选中行
      currentRow: null
    }
  },
  computed: {
    realRowButtons() {
      return this.rowButtons.filter(item => {
        return Object.prototype.hasOwnProperty.call(item, 'show') ? (typeof item.show === 'function' ? item.show() : item.show) : true
      })
    },
    formDisabled() {
      return typeof disabled === 'function' ? this.disabled() : this.disabled
    },
    // 获取row buttton 展示项
    getRowButtons() {
      return this.checkRowButtonsPermission.length ? this.checkRowButtonsPermission.slice(0, 4) : []
    },
    // 获取row buttton 折叠项
    getRowButtonsDown() {
      return this.getRowButtons.length === 4 ? this.checkRowButtonsPermission.slice(4, this.realRowButtons.length) : []
    },
    // 检查 row buttton 权限配置 和对应的权限按钮比对
    checkRowButtonsPermission() {
      return this.$buttonsPermissionHandle ? this.$buttonsPermissionHandle(this.realRowButtons) : this.realRowButtons
      // if (!requireAuth || this.$store.state.user.userName === 'admin') {
      //   console.log('this.realRowButtons', this.realRowButtons)
      //   return this.realRowButtons
      // } else {
      //   const permissionButtons = this.$store.getters.permissionButton || []
      //   // 按钮resCode没有设置 不做检查
      //   const checkButton = this.realRowButtons.filter(item => !item.resCode || (item.resCode && permissionButtons.includes(item.resCode)))
      //   return checkButton
      // }
    },
    // 检查top button 权限
    getTopButtons() {
      return this.$buttonsPermissionHandle ? this.$buttonsPermissionHandle(this.topButtons) : this.topButtons
      // if (!requireAuth || this.$store.state.user.userName === 'admin') {
      //   return this.topButtons
      // } else {
      //   const permissionButtons = this.$store.getters.permissionButton || []
      //   // 按钮resCode没有设置 不做检查
      //   const checkButton = this.topButtons.filter(item => !item.resCode || (item.resCode && permissionButtons.includes(item.resCode)))
      //   return checkButton
      // }
    },
    // 动态配置 table column
    dynamicColumns() {
      if (this.columnSet.length > 0) {
        const columnTemp = []
        this.columnSet.forEach(element => {
          if (element.show) {
            const showColumn = this.columnByProp(element.label)
            showColumn.fixed = element.fixed
            columnTemp.push(showColumn)
          }
        })
        return columnTemp
      } else {
        return this.columns
      }
    }
  },
  watch: {
    data: {
      handler(val) {
        this.tableData = val
      },
      deep: true
    }
  },
  beforeUpdate() {
    this.debug && console.time('tr-table update')
  },
  updated() {
    this.debug && console.timeEnd('tr-table update')
  },
  methods: {
    selectItem(selection, row) {
      // 处理原始写法
      this.$emit('select', selection, row)
    },
    selectAll(selection) {
      // 处理原始写法
      this.$emit('select-all', selection)
    },
    selectionChange(val) {
      this.selectedList = [...val]
      // 处理原始写法
      this.$emit('selection-change', val)
    },
    handleSoltChange(column) {
      this.$emit('sort-change', column)
    },
    handleCurrentChange(currentRow, oldCurrentRow) {
      this.currentRow = currentRow
      this.$emit('current-row-change', currentRow, oldCurrentRow) // 使用‘current-change’ 会与 pagination冲突
    },

    columnByProp(label) {
      // 多级表头没有prop 只能用过label过滤
      return this.columns.filter(it => it.label == label)[0]
    },
    // 默认的 头部标题必填*符号--->需要配置headerRequired:true
    renderHeaderRequired(h, { column }) {
      const style = {
        color: '#F56C6C',
        fontSize: '16px',
        marginRight: '3px'
      }
      return h('div', { style: { display: 'inline' } }, [h('span', { style }, '*'), h('span', {}, column.label)])
    },
    radioChange(row, index) {
      if (!this.rowClickRadio) {
        this.radioCheckId = this.keyField ? row[this.keyField] : index
        this.radioCheck = { ...row }
        this.$emit('radio-change', row, index)
      }
    },
    // radio整行点击事件 监听设置
    rowClick(row, column, event) {
      // 是否开启了 rowClick 点击设置 radio
      if (this.rowClickRadio) {
        this.radioCheckId = this.keyField ? row[this.keyField] : row._index
        this.radioCheck = { ...row }
        const index = this.keyField ? this.tableData.findIndex(it => it[this.keyField] === row[this.keyField]) : row._index
        this.$emit('radio-change', row, index)
      }
    },
    // show-overflow-tooltip 控制 默认为true
    showTipCompact(item) {
      console.log(item)
      if (item.showTip === true) {
        return true
      } else if (item.showTip === false || item.canEdit || this.canEdit) {
        return false
      } else {
        return true
      }
    },
    setTitle() {
      this.$refs['column-config'].showColumnConfig()
    },
    // 默认合计
    defaultSummaryMethod(param) {
      const { columns, data } = param
      const sums = []
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '合计'
          return
        }
        if (this.dynamicColumns.some(it => it.prop == column.property && it.summary)) {
          const values = data.map(item => Number(item[column.property]))
          if (!values.every(value => isNaN(value))) {
            sums[index] = values.reduce((prev, curr) => {
              const value = Number(curr)
              if (!isNaN(value)) {
                return this.$decimal(prev).plus(this.$decimal(curr)).toString()
              } else {
                return prev
              }
            }, 0)
          } else {
            sums[index] = ''
          }
        } else {
          sums[index] = ''
        }
      })
      return sums
    },
    log(val) {
      console.log(val)
    },
    getCellValue(config, row, val) {
      if (typeof config.value === 'function') {
        return config.value(row)
      } else if (typeof config.value === 'undefined') {
        return val || (val == 0 ? val : '-')
      } else return config.value
    },
    /**
     * 清除内部记录数据
     */
    reset() {
      this.radioCheckId = null
      this.radioCheck = null
      this.selectedList = []
      this.currentRow = null
    },
    rest() {
      this.reset()
    },
    /**
     *  设置单选选中
     */
    setCheckId(radioCheckId) {
      this.radioCheckId = radioCheckId
    },
    /**
     * 初始换单选选中
     */
    initCheckId(radioCheckId) {
      if (this.radioCheckId == null) {
        this.radioCheckId = radioCheckId
      }
    },
    /**
     * 外部使用方法 获取selection数据
     */
    getSelectedList() {
      return this.selectedList
    },
    /**
     * 获取单选数据
     */
    getRadioRow() {
      return this.radioCheck
    },
    /**
     * 可编辑编辑表格 表单校验
     * exec: 类型function 外部执行方法
     */
    validateForm(exec) {
      this.$refs['table-form'].validate(valid => {
        if (valid) {
          exec()
        }
      })
    },
    // 可编辑编辑表格 表单重置
    resetForm() {
      this.$refs['table-form'].resetFields()
    },
    // 移除表单项的校验结果
    clearValidate() {
      this.$refs['table-form'].clearValidate()
    },
    // 返回form实例
    getFormInstance() {
      return this.$refs['table-form']
    },
    // 返回table实例
    getTableInstance() {
      return this.$refs['el-table']
    },
    // 获取有权限的按钮
    getButtonAuths(menus = this.$store.state.user.allbuth) {
      // console.log('菜单和按钮', this.$store.state.user.allbuth)
      // var currPath = this.$store.state.user.currRouterPath
      const currPath = this.$route.path
      // var currPath = '/main/trade/merchantsManagement/merchantsList'
      if (menus !== undefined && menus instanceof Array) {
        menus.forEach(item => {
          if (item.menuurl === currPath) {
            this.getData = item.children
            if (item.children !== undefined && item.children instanceof Array) {
              // console.log('匹配到按钮', item.children)
              item.children.forEach(list => {
                if (list.lbutntype === 'rowButtons') {
                  this.rowButtonAuths.push(list)
                } else if (list.lbutntype === 'topButtons') {
                  this.topButtonAuths.push(list)
                }
              })
            }
          } else {
            if (item.children !== undefined && item.children instanceof Array) {
              this.getButtonAuths(item.children)
            }
          }
        })
      }
    },
    // 渲染icon
    renderIcon(item, scope) {
      if (typeof item.icon === 'function') {
        return item.icon(scope.row)
      } else {
        return `${item.icon.indexOf('icon') === 0 ? 'iconfont ' : ''}${item.icon}`
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tr-table {
  text-align: left;
  background-color: #fff;
  position: relative;
  overflow: hidden;
  .el-dropdown {
    cursor: pointer;
  }
  .el-table {
    font-size: 14px;
    margin-top: 10px;
  }

  .radioStyle {
    ::v-deep .el-radio {
      .el-radio__label {
        display: none;
      }
      &:focus:not(.is-focus):not(:active):not(.is-disabled) .el-radio__inner {
        box-shadow: none;
      }
    }
    ::v-deep tbody {
      .el-table__row {
        cursor: pointer;
      }
    }
  }
  // .summarySpan
  .summaryColumn {
    display: flex;
    align-items: center;
    font-size: 14px;
    margin-top: 10px;
    line-height: 31px;
    i {
      margin-right: 10px;
      color: #409eff;
    }
    .summaryTitle {
      font-weight: 600;
      margin-right: 25px;
    }
    .summaryItem {
      margin-right: 20px;
      span {
        color: #409eff;
      }
    }
  }
}

@media screen and (min-width: 1440px) {
  ::v-deep .el-table__body td {
    height: 36px;
    padding: 0px;
  }
}

@media screen and (max-width: 1440px) {
  ::v-deep .el-table__body td {
    height: 32px;
    padding: 0px;
  }
}
</style>
