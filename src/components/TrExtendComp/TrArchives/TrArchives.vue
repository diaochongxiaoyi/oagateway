<!--
 * @Descripttion: 统一的档案下拉选择
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-07-29 15:51:17
-->
<template>
  <div v-if="textMode">
    <span v-if="value || value == 0">
      {{ dictValue }}
    </span>
    <span v-else>-</span>
  </div>
  <div v-else class="tr-archives-select">
    <el-select ref="select" v-bind="$attrs" v-model="archivesValue" @change="selectChange">
      <el-option v-for="(item, index) in list" :key="index" :label="item[configOption.label]" :value="item[configOption.value]" />
    </el-select>
  </div>
</template>

<script>
import config from './config'
export default {
  name: 'TrArchives',
  props: {
    value: {
      type: [String, Number, Object, Array],
      default: ''
    },
    // 档案类型
    archivesType: {
      type: String,
      default: ''
    },
    // 查询档案 额外参数
    params: {
      type: [Object, String],
      default: () => {}
    },
    // 懒加载 处理联动档案  不会再created中直接获取档案
    lazy: {
      type: Boolean,
      default: false
    },
    // 档案加载完成 根据value 直接返回冗余数据 (兼容change)
    immediate: {
      type: Boolean,
      default: false
    },
    textMode: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 字典值
      archivesValue: '',
      preArchivesValue: '',
      // 字典集合
      list: [],
      configOption: null,
      first: false
    }
  },
  computed: {
    dictValue({ value }) {
      const dic = this.list.find(it => it[this.configOption?.value] == value)
      if (dic) {
        return dic[this.configOption?.label]
      } else {
        return ''
      }
    }
  },
  watch: {
    value: {
      handler: function (val, oldVal) {
        this.archivesValue = val
        if (val && !this.first && this.immediate) {
          this.first = true
          this.$nextTick(() => this.redundantValue(val))
        }
      },
      immediate: true
    },
    archivesValue(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.$emit('input', this.archivesValue)
      }
    }
  },
  async created() {
    this.configOption = config(this)
    // 非懒加载
    if (!this.lazy) {
      this.list = await this.configOption.loadData()
    }
  },
  methods: {
    selectChange(e, immediate) {
      const selectDic = this.list.filter(it => it[this.configOption.value] === e)[0]
      // change事件 结合外层组件的使用
      this.$emit('change', { value: this.archivesValue, oldValue: this.preArchivesValue, obj: selectDic, immediate })
      // redundant事件 直接获取冗余数据
      this.$emit('redundant', { value: this.archivesValue, oldValue: this.preArchivesValue, obj: selectDic, immediate })
      this.preArchivesValue = e
    },
    async redundantValue(val) {
      if (!this.list.length) {
        // 数据不存在 再请求下 暂时这么解决
        this.list = await this.configOption.loadData()
      }
      this.selectChange(val, true)
    },

    blur() {
      this.$refs.select.blur()
    },
    // 手动触发档案加载
    async load(params) {
      this.list = await this.configOption.loadData(params)
    }
  }
}
</script>

<style lang="scss">
.tr-archives-select {
  .el-select {
    width: 100%;
  }
}
</style>
