<template>
  <el-form ref="tr-block-form" class="tr-block-form" :model="data" :rules="rules" :label-width="labelWidth" :disabled="formDisabled">
    <el-row :gutter="10" style="display: flex; flex-wrap: wrap">
      <template v-for="(item, index) in formItems">
        <el-col
          v-if="'show' in item ? (typeof item.show === 'function' ? item.show() : item.show) : true"
          :key="index"
          :span="calculateSpanSize(item)"
        >
          <el-form-item
            :prop="item.prop"
            :label="item.label"
            :rules="typeof item.rules === 'function' ? item.rules(data) : item.rules"
            :required="item.required ? item.required() : false"
            v-bind="item.bind"
          >
            <!-- 自定义插槽 -->
            <template v-if="item.slotName">
              <slot :name="item.slotName" />
            </template>
            <template v-else>
              <component
                :is="getComponent(item)"
                :ref="`tr-block-form-item${item.prop}`"
                v-model.lazy="data[item.prop]"
                v-input-trim
                :type="item.type"
                :style="{ width: item.width || '100%' }"
                :placeholder="getPlaceholder(item)"
                v-bind="{ clearable: true, filterable: true, ...item.bind }"
                :disabled="typeof item.disabled === 'function' ? item.disabled() : item.disabled"
                @change="e => changeEvent(item, item.prop, data[item.prop], e)"
                v-on="item.event"
                @click.native="nativeClick(item)"
              >
                <!-- 前置文本 -->
                <template v-if="item.renderPrepend" #prepend>
                  <render-edit-cell :render="item.renderPrepend" :params="data" />
                </template>
                <!-- 后置文本 -->
                <template v-if="item.renderAppend" #append>
                  <render-edit-cell :render="item.renderAppend" :params="data" />
                </template>
                <component
                  :is="getChildComponent(item)"
                  v-for="(dic, i) in getDicData(item)"
                  :key="i"
                  :label="getChildLabel(item, dic)"
                  :value="getChildValue(item, dic)"
                >
                  {{ getChildShowLabel(item, dic) }}
                </component>
              </component>
            </template>
          </el-form-item>
        </el-col>
      </template>
    </el-row>
  </el-form>
</template>

<script>
// import TrExtendComp from '../TrExtendComp'
import RenderEditCell from './RenderEditCell.vue'
// element-ui date-picker 类型
const DATE_PICKER = ['year', 'month', 'date', 'week', 'datetime', 'datetimerange', 'daterange']
// element-ui time-picker 类型
const TIME_PICKER = ['time', 'timerange']
// element-ui 含有子组件类型
const HAS_CHILD_COMPONENT = ['checkbox-group', 'radio-group', 'select']
export default {
  name: 'TrBlockForm',
  components: {
    RenderEditCell
    // ...TrExtendComp
  },
  props: {
    // form 校验规则
    rules: {
      type: Object,
      default: () => {}
    },
    // label宽度
    labelWidth: {
      type: String,
      default: '120px'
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
    // 一行显示对少个 formItem
    // 默认3个 最多5个
    spanSize: {
      type: Number,
      default: 3,
      validator: value => {
        return value <= 5
      }
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    formDisabled() {
      return typeof disabled === 'function' ? this.disabled() : this.disabled
    }
  },
  methods: {
    // 获取对应的组件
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
        case 'radio-group':
          return 'el-radio'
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
    // 子组件label
    getChildLabel(item, dic) {
      // checkbox 指定value 为label
      if (item.type === 'checkbox-group' || item.type === 'radio-group') {
        return this.convertValueAndSafe(item, dic)
      } else {
        return this.convertLabelAndSafe(item, dic)
      }
    },
    // 子组件value
    getChildValue(item, dic) {
      return this.convertValueAndSafe(item, dic)
    },
    // 子组件文字展示
    getChildShowLabel(item, dic) {
      return this.convertLabelAndSafe(item, dic)
    },
    // 转换下拉数据指定的 value
    convertValueAndSafe(item, dic) {
      if (item.valueKey) {
        return dic[item.valueKey]
      } else {
        return dic.value
      }
    },
    // 转换下拉数据指定的 label
    convertLabelAndSafe(item, dic) {
      if (item.labelKey) {
        return dic[item.labelKey]
      } else {
        return dic.label
      }
    },
    // 自定义组件数据冗余 添加index
    redundant(item, e) {
      if (item.event && item.event.redundant) {
        item.event.redundant(e)
      }
    },
    // 绑定的相关事件
    /**
     * item 配置信息
     * key key
     * val value
     * e 扩展
     */
    changeEvent(item, key, val, e) {
      // listTypes 数据冗余处理
      let obj
      if (HAS_CHILD_COMPONENT.includes(item.type) && item.listTypeName) {
        const dics = this.getDicData(item)
        const valueKey = item.valueKey || 'value'
        obj = dics.filter(it => it[valueKey] == val)[0]
        this.redundant(item, { key, value: e, obj })
        this.$emit('handle-change-event', { key, value: e, obj })
      } else {
        if (item.component) {
          this.redundant(item, { key, ...e })
          this.$emit('handle-change-event', { key, ...e })
        } else {
          this.$emit('handle-change-event', { key, value: e })
        }
      }
    },
    //动态计算每个item对应的span
    calculateSpanSize(item) {
      const span = item.span || 1
      const spanTemp = (24 / this.spanSize) * span
      return spanTemp > 24 ? 24 : spanTemp
    },

    getPlaceholder(configEdit) {
      if (configEdit.bind && configEdit.bind.placeholder) {
        return configEdit.bind.placeholder
      }
      return configEdit.label.replace(/:/g, '').replace(/：/g, '')
    },
    // 返回form实例
    getFormInstance() {
      return this.$refs['tr-block-form']
    },
    getChildInstance(prop) {
      return this.$refs[`tr-block-form-item${prop}`][0]
    },
    nativeClick(item) {
      if (item.event && item.event.native) {
        item.event.native()
      }
    }
  }
}
</script>

<style lang="scss">
// .tr-block-form {
// }
.tr-block-form-row-content {
  display: flex !important;
  flex-wrap: wrap !important;
}
</style>
