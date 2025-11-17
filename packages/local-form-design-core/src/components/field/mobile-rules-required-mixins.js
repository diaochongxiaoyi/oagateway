export default {
  props: {
    compatFieldRules: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      // 最终的rules
      mobileFinalRules: [],
      // 移动端的required:https://github.com/youzan/vant/issues/7067
      mobileRequired: false
    }
  },
  watch: {
    compatFieldRules: {
      handler(nVal) {
        this.mobileFinalRules = nVal && nVal.length ? nVal : this.schema.rules ?? []
        this.mobileRequired = this.mobileFinalRules.some(i => i.required)
      },
      immediate: true,
      deep: true
    }
  }
}
