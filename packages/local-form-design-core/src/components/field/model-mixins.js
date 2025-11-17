/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-25 13:49:58
 */
export default {
  props: {
    value: {
      type: [String, Array, Number, Object, Boolean],
      default: '',
      require: true
    }
  },
  watch: {
    value: {
      handler: function (val) {
        if (val) {
          this.modelValue = val
        }
      },
      immediate: true
    }
  },
  methods: {
    _handleChange(e) {
      console.log('_handleChange', e)
      this.$emit('input', e)
    }
  }
}
