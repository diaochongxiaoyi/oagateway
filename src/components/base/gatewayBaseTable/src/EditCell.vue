<template>
  <div>
    <el-form-item
      :prop="'data.' + record.$index + '.' + prop"
      :rules="typeof configEdit.rules === 'function' ? configEdit.rules(record.row) : configEdit.rules"
      :class="[inlineMessage ? '' : 'table-edit-cell']"
    >
      <!-- 编辑组件自定义插槽 -->
      <template v-if="configEdit.editSlotName">
        <slot></slot>
      </template>
      <component
        :is="getComponent(configEdit)"
        v-if="!configEdit.editSlotName"
        v-model.lazy="record.row[prop]"
        :index="record.$index"
        :type="configEdit.type"
        :placeholder="getPlaceholder(configEdit)"
        :style="{ width: configEdit.width || '100%' }"
        v-bind="{ clearable: true, filterable: true, ...configEdit.bind }"
        :disabled="typeof configEdit.disabled === 'function' ? configEdit.disabled(record.row) : configEdit.disabled"
        @change="e => changeEvent(prop, record.row[prop], configEdit, e)"
        @redundant="redundantIndex"
        v-on="configEdit.event"
        @click.native="nativeClick"
        @keyup.native="nativeKeyup"
      >
        <!-- 前置文本 -->
        <template v-if="configEdit.renderPrepend" #prepend>
          <render-edit-cell :render="configEdit.renderPrepend" :row="record.row" :index="record.$index" />
        </template>
        <!-- 后置文本 -->
        <template v-if="configEdit.renderAppend" #append>
          <render-edit-cell :render="configEdit.renderAppend" :row="record.row" :index="record.$index" />
        </template>
        <component
          :is="getChildComponent(configEdit)"
          v-for="(dic, index) in getDicData(configEdit)"
          :key="index"
          :label="getChildLabel(configEdit, dic)"
          :value="getChildValue(configEdit, dic)"
          >{{ getChildShowLabel(configEdit, dic) }}</component
        >
      </component>
    </el-form-item>
  </div>
</template>

<script>
// import TrExtendComp from '../TrExtendComp'
import RenderEditCell from './RenderEditCell'
// element-ui date-picker 类型
const DATE_PICKER = ['year', 'month', 'date', 'week', 'datetime', 'datetimerange', 'daterange']
// element-ui time-picker 类型
const TIME_PICKER = ['time', 'timerange']
// element-ui 含有子组件类型
const HAS_CHILD_COMPONENT = ['checkbox-group', 'radio-group', 'select']
export default {
  name: 'EditCell',
  components: {
    RenderEditCell
    // ...TrExtendComp
  },
  props: {
    configEdit: {
      type: Object,
      default: () => ({})
    },
    // 下拉选择数据源
    listTypes: {
      type: Object,
      default: () => ({})
    },
    // 是否开启编辑
    canEdit: {
      type: Boolean,
      default: false
    },
    // scope
    record: {
      type: Object,
      default: () => ({})
    },
    // 编辑的字段名
    // eslint-disable-next-line vue/require-default-prop
    prop: {
      type: String
    },
    // 校验信息展示
    inlineMessage: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    nativeClick(e) {
      if (this.configEdit.event && this.configEdit.event.native) {
        this.configEdit.event.native({ index: this.record.$index })
      }
    },
    nativeKeyup(e) {
      if (this.configEdit.event && this.configEdit.event.keyup) {
        this.configEdit.event.keyup({ index: this.record.$index, e })
      }
    },
    // 获取对应的组件 component
    getComponent({ type, component }) {
      if (component) {
        return component
      }
      let result = type || 'input'
      if (['number', 'textarea'].includes(type)) {
        result = 'input'
      } else if (TIME_PICKER.includes(type)) {
        result = 'time-picker'
      } else if (DATE_PICKER.includes(type)) {
        result = 'date-picker'
      }
      return 'el-' + result
    },
    // 获取对应子组件
    getChildComponent({ type }) {
      switch (type) {
        case 'checkbox-group':
          return 'el-checkbox'
        case 'select':
          return 'el-option'
      }
    },
    // 获取下拉框对应的字典数据
    getDicData({ listTypeName, withRow }) {
      // withRow 是否根据下下标取出对用得数据
      if (this.listTypes) {
        if (withRow) {
          return this.listTypes[`${listTypeName}${this.record.$index}`]
        } else {
          return this.listTypes[listTypeName]
        }
      } else {
        return []
      }
    },
    getPlaceholder(configEdit) {
      if (configEdit.bind && configEdit.bind.placeholder) {
        return configEdit.bind.placeholder
      }
      return configEdit.label || ''
    },
    // 子组件label
    getChildLabel(configEdit, dic) {
      // checkbox 指定value 为label
      if (configEdit.type === 'checkbox-group' || configEdit.type === 'radio-group') {
        return this.convertValueAndSafe(configEdit, dic)
      } else {
        return this.convertLabelAndSafe(configEdit, dic)
      }
    },
    // 子组件value
    getChildValue(configEdit, dic) {
      return this.convertValueAndSafe(configEdit, dic)
    },
    // 子组件文字展示
    getChildShowLabel(configEdit, dic) {
      return this.convertLabelAndSafe(configEdit, dic)
    },
    // 转换下拉数据指定的 value
    convertValueAndSafe(configEdit, dic) {
      if (configEdit.valueKey) {
        return dic[configEdit.valueKey]
      } else {
        return dic.value
      }
    },
    // 转换下拉数据指定的 label
    convertLabelAndSafe(configEdit, dic) {
      if (configEdit.labelKey) {
        return dic[configEdit.labelKey]
      } else {
        return dic.label
      }
    },
    // 自定义组件数据冗余 添加index
    redundantIndex(e) {
      if (this.configEdit.event && this.configEdit.event.redundantIndex) {
        this.configEdit.event.redundantIndex({ index: this.record.$index, ...e })
      }
    },
    // 绑定的相关事件
    changeEvent(key, val, configEdit, e) {
      const { type } = configEdit
      // listTypes 数据冗余处理
      let obj
      if (HAS_CHILD_COMPONENT.includes(type) && configEdit.listTypeName) {
        const dics = this.getDicData(configEdit)
        const valueKey = configEdit.valueKey || 'value'
        // 多选
        if (configEdit.bind && configEdit.bind.multiple) {
          obj = this.filterArr(dics, val, valueKey)
          // 单选
        } else {
          obj = dics.filter(it => it[valueKey] == val)[0]
        }
        // 支持redundantIndex写法
        this.redundantIndex({ value: e, obj })
        this.$emit('change-event', { key, index: this.record.$index, obj, value: e })
      } else {
        //扩展组件
        if (configEdit.component) {
          this.redundantIndex({ key, index: this.record.$index, ...e })
          this.$emit('change-event', { key, index: this.record.$index, ...e })
        } else {
          // 不含有子组件类型
          this.redundantIndex({ value: e })
          this.$emit('change-event', { key, index: this.record.$index, value: e })
        }
      }
    },
    // 下拉多选过滤
    filterArr(arr1 = [], arr2 = [], valueKey) {
      return arr1.reduce((pre, cur) => {
        return arr2.includes(cur[valueKey]) ? pre.concat(cur) : pre
      }, [])
    }
  }
}
</script>
<style lang="scss" scoped>
.el-table .cell {
  .table-edit-cell {
    margin: 16px 0 !important;
    ::v-deep .el-form-item__content .el-form-item__error {
      padding-top: 1px;
      top: 100%;
      left: 0;
    }
  }
}
</style>
