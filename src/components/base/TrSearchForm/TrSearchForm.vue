<!--
 * @Descripttion: TrSearchForm 搜索组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-30 13:50:55
-->
<template>
  <div class="tr-search-form">
    <el-form ref="tr-search-form" :model="data" :rules="rules" :label-width="labelWidth || '100px'" @submit.native.prevent>
      <el-row :gutter="10" style="display: flex; flex-wrap: wrap">
        <el-col
          v-for="(item, index) in realFormItems"
          :key="index"
          :span="calculateSpanSize(item)"
          :class="{ hidden: !isOpen && index > hiddenIndex }"
        >
          <el-form-item :prop="item.prop" :label="item.label" :rules="item.rules" :label-width="item.labelWidth">
            <!-- 自定义插槽 -->
            <template v-if="item.slotName">
              <slot :name="item.slotName" />
            </template>
            <!-- 对应item 组件 -->
            <component
              :is="getComponent(item)"
              v-else
              :ref="`tr-search-form-item${item.prop}`"
              v-model.trim="data[item.prop]"
              :type="item.type"
              :disabled="typeof item.disabled === 'function' ? item.disabled() : item.disabled"
              :placeholder="getPlaceholder(item)"
              v-bind="{
                clearable: true,
                filterable: true,
                pickerOptions,
                ...item.bind
              }"
              @change="e => handleChangeEvent(item, data[item.prop], e)"
              @keyup.enter.native="searchClick"
              v-on="item.event"
              @click.native="nativeClick(item)"
            >
              <!-- 对应的子组件 el-option 等-->
              <component
                :is="getChildComponent(item)"
                v-for="dic in getDicData(item)"
                :key="dic.id || convertValueAndSafe(dic, item)"
                :label="convertLabelAndSafe(dic, item)"
                :value="convertValueAndSafe(dic, item)"
              />
            </component>
          </el-form-item>
        </el-col>

        <el-col style="flex: 1">
          <div class="btn-area">
            <template v-if="needBtn">
              <!-- 查询 -->
              <el-button type="primary" @click.native="searchClick">查询</el-button>
              <!-- 重置 -->
              <el-button @click="restClick">重置</el-button>
            </template>
            <!-- 其他相关操作 插槽 -->
            <slot name="operators" />
            <!-- 展开收起功能 -->
            <template v-if="isNeed && allItemSpan >= colNum">
              <el-button v-if="!isOpen" type="text" icon="el-icon-arrow-down" @click="handleOpen">展开</el-button>
              <el-button v-else type="text" icon="el-icon-arrow-up" @click="handleOpen">收起</el-button>
            </template>
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script>
// element-ui date-picker 类型
const DATE_PICKER = ['year', 'month', 'date', 'week', 'datetime', 'datetimerange', 'daterange', 'monthrange']
// element-ui time-picker 类型
const TIME_PICKER = ['time', 'timerange']

export default {
  name: 'TrSearchForm',
  props: {
    // form 校验规则
    rules: {
      type: Object,
      default: () => {}
    },
    // label宽度
    labelWidth: {
      type: String,
      default: '100px'
    },
    // formItem配置
    formItems: {
      type: Array,
      default: () => []
    },
    // form绑定数据
    data: {
      type: Object,
      default: () => {}
    },
    // 下拉数据源
    listTypes: {
      type: Object,
      default: () => {}
    },
    // 是否显示 展开/收起 按钮
    isNeed: {
      type: Boolean,
      default: true
    },
    needBtn: {
      type: Boolean,
      default: true
    },
    open: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 一行展示的数量
      colNum: 4,
      isOpen: this.open,
      // 默认的pickerOptions
      pickerOptions: {
        shortcuts: [
          {
            text: '最近一周',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近六个月',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 180)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '最近一年',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 360)
              picker.$emit('pick', [start, end])
            }
          }
        ]
      },
      debounceFun: null
    }
  },
  computed: {
    // 真正需要展示的item数据
    realFormItems() {
      //过滤数据
      return this.formItems.filter(item => {
        return Object.prototype.hasOwnProperty.call(item, 'show') ? (typeof item.show === 'function' ? item.show() : item.show) : true
      })
    },
    // 计算展示数据的span总数  控制是否展开/收起功能
    allItemSpan() {
      const all = Array.from(this.realFormItems).reduce((prev, curr) => {
        const vaule = Number(curr.span || 1)
        return prev + vaule
      }, 0)
      return all
    },
    // 隐藏item的起始下标
    hiddenIndex() {
      let index
      if (this.open) {
        // 打开状态 返回最大下标
        index = this.realFormItems.length
      } else {
        // 收起状态
        // 全部item的span大于 单行的span配置
        if (this.allItemSpan >= this.colNum) {
          const firstItemSpan = this.realFormItems[0].span || 1
          if (firstItemSpan >= this.colNum - 1) {
            index = 0
          } else {
            // 去除操作按钮 所占的格子数据
            const showSpanSize = this.colNum - 1
            // 去除所占格子数 对应的item配置
            const showItems = this.realFormItems.slice(0, showSpanSize)
            // 计算item配置的span总数
            const firstLineSpan = showItems.reduce((acc, curr) => acc + Number(curr.span || 1), 0)
            // span总数超过了所占的格子数据
            if (firstLineSpan > showSpanSize) {
              let tempAllSapn = 0
              // 找出匹配 所占的格子数据对应的item的下标
              for (let showIndex = 0; showIndex < showItems.length; showIndex++) {
                tempAllSapn += Number(showItems[showIndex].span || 1)
                if (tempAllSapn >= showSpanSize) {
                  index = showIndex - 1
                  break
                }
              }
            } else {
              // span总数匹配所占的格子数据
              index = showSpanSize - 1
            }
          }
        } else {
          // 兼容收起状态 返回最大下标
          index = this.realFormItems.length
        }
      }
      return index
    }
  },
  mounted() {
    this.initResize()
    this.initConfig()
  },
  activated() {
    if (!this.debounceFun) {
      this.initResize()
      this.initConfig()
    }
  },
  beforeDestroy() {
    this.removeResize()
  },
  deactivated() {
    this.removeResize()
  },
  methods: {
    handleOpen() {
      this.isOpen = !this.isOpen
      this.$emit('open', this.isOpen)
    },
    //动态计算每个item对应的span
    calculateSpanSize(item) {
      const span = item.span || 1
      const spanTemp = (24 / this.colNum) * span
      return spanTemp > 24 ? 24 : parseInt(spanTemp)
    },
    keyupEnter() {
      document.onkeydown = e => {
        const keyCode = window.event.keyCode
        if (keyCode === 13) {
          this.searchClick()
        }
      }
    },
    nativeClick(item) {
      if (item.event && item.event.native) {
        item.event.native()
      }
    },
    debounce(delay, callback) {
      let lastTime
      // eslint-disable-next-line space-before-function-paren
      return function () {
        clearTimeout(lastTime)
        const [that, args] = [this, arguments]
        lastTime = setTimeout(() => {
          callback.apply(that, args)
        }, delay)
      }
    },
    initResize() {
      this.debounceFun = this.debounce(100, this.initConfig)
      window.addEventListener('resize', this.debounceFun)
    },
    removeResize() {
      window.removeEventListener('resize', this.debounceFun)
      this.debounceFun = null
    },
    // 重置点击
    restClick() {
      this.$refs['tr-search-form'].clearValidate()
      this.$emit('reset')
    },
    // 搜索点击
    searchClick() {
      this.$refs['tr-search-form'].validate(valid => {
        if (!valid) return
        this.$emit('search')
      })
    },
    // 返回form实例
    getFormInstance() {
      return this.$refs['tr-search-form']
    },
    // 获取item实例
    getChildInstance(prop) {
      return this.$refs[`tr-search-form-item${prop}`][0]
    },
    getPlaceholder(configEdit) {
      if (configEdit.bind && configEdit.bind.placeholder) {
        return configEdit.bind.placeholder
      }
      let placeholder
      if (['input'].includes(configEdit.type)) {
        placeholder = '请输入' + configEdit.label
      } else if (['date', 'time', 'select'].includes(configEdit.type)) {
        placeholder = '请选择' + configEdit.label
      } else {
        placeholder = configEdit.label
      }
      return placeholder.split(':')[0]
    },
    // 表单的change 事件：type formItems中对用的prop
    handleChangeEvent({ type, prop, begin, end }, val, e) {
      if (['datetimerange', 'daterange', 'timerange', 'monthrange'].includes(type)) {
        if (val) {
          if (prop.charAt(prop.length - 1) === '_') {
            // 通用查询处理 以下划线结尾
            this.data[`${prop}begin`] = val[0]
            this.data[`${prop}end`] = val[1]
          } else {
            // 正常查询处理
            const beginStr = begin || 'Begin'
            const endStr = end || 'End'
            this.data[`${prop}${beginStr}`] = val[0]
            this.data[`${prop}${endStr}`] = val[1]
          }
        } else {
          if (prop.charAt(prop.length - 1) === '_') {
            delete this.data[`${prop}begin`]
            delete this.data[`${prop}end`]
          } else {
            const beginStr = begin || 'Begin'
            const endStr = end || 'End'
            delete this.data[`${prop}${beginStr}`]
            delete this.data[`${prop}${endStr}`]
          }
        }
      }
      this.$emit('handle-change-event', prop, val, e)
    },
    initConfig() {
      const innerWidth = document.body.clientWidth
      if (innerWidth >= 1920) {
        this.colNum = 4
      } else if (innerWidth >= 1200 && innerWidth < 1920) {
        this.colNum = 3
      } else if (innerWidth < 1200 && innerWidth >= 992) {
        this.colNum = 2
      } else {
        this.colNum = 1
        this.isOpen = true
      }
    },
    // 获取对应的组件
    getComponent({ type, component }) {
      if (component) {
        return component
      }
      let result = type || 'input'
      if (TIME_PICKER.includes(type)) {
        result = 'time-picker'
      } else if (DATE_PICKER.includes(type)) {
        result = 'date-picker'
      }
      return 'el-' + result
    },
    // 获取对应子组件
    getChildComponent({ type }) {
      switch (type) {
        case 'checkbox':
          return 'el-checkbox'
        case 'select':
          return 'el-option'
      }
    },
    // 获取下拉框对应的字典数据
    getDicData({ listTypeName }) {
      if (this.listTypes) {
        return this.listTypes[listTypeName]
      } else {
        return []
      }
    },
    // 转换下拉数据指定的 label
    convertLabelAndSafe(dic, item) {
      if (item.labelKey) {
        return dic[item.labelKey]
      } else {
        return dic.label
      }
    },
    // 转换下拉数据指定的 value
    convertValueAndSafe(dic, item) {
      if (item.valueKey) {
        return dic[item.valueKey]
      } else {
        return dic.value
      }
    }
  }
}
</script>

<style lang="scss">
.tr-search-form {
  padding-top: 16px;
  .el-form-item {
    display: inline-block;
    width: 100%;
    min-width: 200px;
    .el-form-item__content {
      .el-input,
      .el-select,
      .el-date-editor,
      .el-textarea {
        width: 100%;
      }
      .el-input-number {
        .el-input {
          width: inherit;
        }
      }
    }
  }
  .hidden {
    display: none;
  }
  .btn-area {
    width: 100%;
    text-align: right;
    padding-bottom: 20px;
  }
}
</style>
