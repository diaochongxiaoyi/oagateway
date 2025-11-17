<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-08-02 16:40:19
-->
<template>
  <el-link type="primary" @click="routerLink">{{ value || '-' }}</el-link>
</template>

<script>
export default {
  name: 'TrRouteLink',
  props: {
    value: {
      type: [String, Number, Object, Array],
      default: ''
    },
    // 行信息类型
    info: {
      type: Object,
      default: () => ({})
    },
    // 地址
    link: {
      type: String,
      default: ''
    },
    labelKey: {
      type: [String, Array],
      default: 'id'
    }
  },
  data() {
    return {
      inputValue: ''
    }
  },
  methods: {
    routerLink() {
      if (this.link) {
        const info = {
          path: this.link,
          query: {}
        }
        if (this.labelKey) {
          info.query = this.getLabelKey(this.labelKey, this.info)
        }
        info.query[this.labelKey] = this.info[this.labelKey]
        this.$router.push(info)
      }
    },
    getLabelKey(labelKey, row) {
      const obj = {}
      if (!labelKey) {
        return obj
      } else if (typeof labelKey === 'string') {
        obj[labelKey] = row[labelKey]
      } else if (typeof labelKey === 'object') {
        for (const k in labelKey) {
          obj[labelKey[k]] = row[labelKey[k]]
          console.log(k)
        }
      }
      return obj
    }
  }
}
</script>
