<template>
  <div class="tr-search-form">
    <el-form ref="tr-search-form" :model="data" :rules="rules" :label-width="labelWidth || '100px'">
      <div class="tr-search-content">
        <div
          v-for="(item, index) in formItems"
          :key="index"
          class="tr-search-item"
          :style="{ width: itemWidth }"
          :class="{ hidden: !isOpen && index > colNum - 2 }"
        >
          <el-form-item :prop="item.value" :label="item.label" :rules="item.rules">
            <!-- 自定义插槽 -->
            <template v-if="item.slotName">
              <slot :name="item.slotName" />
            </template>
            <!-- 对应item 组件 -->
            <component
              :is="getComponent(item)"
              v-if="!item.slotName"
              v-model="data[item.value]"
              :options="item.type === 'cascader' ? item.listData : []"
              :type="item.type"
              :placeholder="getPlaceholder(item)"
              v-bind="{
                multiple: item.type === 'select',
                clearable: true,
                filterable: true,
                pickerOptions,
                ...item.bind
              }"
              @change="e => handleChangeEvent(item, data[item.value], e)"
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
        </div>
        <div class="tr-search-item" :style="{ width: btnAreaWidth }">
          <div class="btn-area">
            <template v-if="needBtn">
              <!-- 重置 -->
              <el-button @click.stop.prevent="restClick">重置</el-button>
              <!-- 查询 -->
              <el-button type="primary" @click.stop.prevent="searchClick">查询</el-button>
            </template>
            <!-- 其他相关操作 插槽 -->
            <slot name="operators" />
            <!-- 展开收起功能 -->
            <template v-if="isNeed && formItems.length > colNum">
              <el-button v-if="!isOpen" type="text" icon="el-icon-arrow-down" @click="isOpen = true">展开</el-button>
              <el-button v-else type="text" icon="el-icon-arrow-up" @click="isOpen = false">收起</el-button>
            </template>
          </div>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script>
// element-ui date-picker 类型
const DATE_PICKER = ['year', 'month', 'date', 'week', 'datetime', 'datetimerange', 'daterange']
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
    // 当前el-form的实例
    instance: {
      type: Object,
      default: () => null
    }
  },
  data() {
    return {
      // 一行展示的数量
      colNum: '',
      isOpen: true,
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
    itemWidth() {
      return 100 / this.colNum + '%'
    },
    btnAreaWidth() {
      if (this.isOpen) {
        const all = this.formItems.length
        if (all % this.colNum === 0) {
          return '100%'
        } else {
          const remainder = all % this.colNum
          return 100 * ((this.colNum - remainder) / this.colNum) + '%'
        }
      } else {
        return 100 / this.colNum + '%'
      }
    }
  },
  mounted() {
    this.initResize()
    this.initConfig()
    this.$nextTick(() => this.$emit('update:instance', this.$refs['tr-search-form']))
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
      return placeholder
    },
    // 表单的change 事件：type formItems中对用的value
    handleChangeEvent({ type, value, begin, end, notDemandArr }, val, e) {
      if (['datetimerange', 'daterange', 'timerange'].includes(type)) {
        if (val) {
          if (value.charAt(value.length - 1) === '_') {
            // 通用查询处理 以下划线结尾
            this.data[`${value}begin`] = val[0]
            this.data[`${value}end`] = val[1]
          } else {
            // 正常查询处理
            const beginStr = begin || 'Begin'
            const endStr = end || 'End'
            this.data[`${value}${beginStr}`] = val[0]
            this.data[`${value}${endStr}`] = val[1]
            if (notDemandArr) {
              delete this.data[`${value}`]
            }
          }
        } else {
          if (value.charAt(value.length - 1) === '_') {
            delete this.data[`${value}begin`]
            delete this.data[`${value}end`]
          } else {
            const beginStr = begin || 'Begin'
            const endStr = end || 'End'
            delete this.data[`${value}${beginStr}`]
            delete this.data[`${value}${endStr}`]
          }
        }
      }
      // TODO：事件参数合并
      this.$emit('handle-change-event', value, val, e)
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
    // 获取下拉框对应的字典数据 魔改版本
    getDicData(val) {
      if (this.listTypes && val.listData) {
        return val.listData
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
  .tr-search-content {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    flex-direction: row;

    .tr-search-item {
      width: 25%;
    }
  }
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
