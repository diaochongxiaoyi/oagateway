<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 16:47:30
-->
<template>
  <el-form-item label="系统日期:">
    <tr-form-dictionary
      v-model="sysdate"
      :disabled="disabled"
      dic-type="system_date"
      class="content"
      @change="handleChange"
    ></tr-form-dictionary>
  </el-form-item>
</template>

<script>
import TrFormDictionary from './TrExtendComp/TrFormDictionary/TrFormDictionary.vue'

export default {
  name: 'SysDate',
  components: { TrFormDictionary },
  props: {
    value: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      sysdate: ''
    }
  },
  watch: {
    value: {
      handler(nVal) {
        this.sysdate = nVal
      },
      immediate: true
    }
  },
  methods: {
    handleChange(data) {
      this.$emit('input', this.sysdate)
      // change事件 结合外层组件的使用
      this.$emit('change', { value: this.sysdate, obj: data.obj })
      // redundant事件 直接获取冗余数据
      this.$emit('redundant', { value: this.sysdate, obj: data.obj })
    }
  }
}
</script>
