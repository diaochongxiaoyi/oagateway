/*
 * @Descripttion:处理移动端的picker组件
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-21 11:17:55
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
          const label = this.options.find(i => i.value === val)?.label
          this.modelValue = label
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
