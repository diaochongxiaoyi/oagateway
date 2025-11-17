<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-06-23 08:57:11
-->
<template>
  <el-select v-model.trim="dictionaryValue" class="tr-dictionary-select" @change="selectChange">
    <el-option
      v-for="(item, index) in $getDictionary(dicType)"
      v-show="deleteArr.indexOf(item.code) < 0"
      :key="index"
      :label="item.name"
      :value="item.code"
    />
  </el-select>
</template>

<script>
export default {
  name: 'TrDictionarySelect',
  props: {
    // 屏蔽的值
    deleteArr: {
      type: Array,
      default: () => {
        return []
      }
    },
    value: {
      type: [String, Number, Object, Array],
      required: true,
      default: ''
    },
    // 字典类型
    dicType: {
      type: String,
      required: true,
      default: ''
    }
  },
  data() {
    return {
      dictionaryValue: ''
    }
  },
  watch: {
    value(val, oldVal) {
      if (val !== oldVal) {
        this.dictionaryValue = val
      }
    },
    dictionaryValue(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.$emit('input', this.dictionaryValue)
      }
    }
  },
  methods: {
    selectChange(e) {
      const dics = this.$getDictionary(this.dicType)
      const selectDic = dics.filter(it => it.code === e)[0]
      // selectDic 用于接口冗余
      this.$emit('change', { value: this.dictionaryValue, obj: selectDic })
    }
  }
}
</script>

<style></style>
