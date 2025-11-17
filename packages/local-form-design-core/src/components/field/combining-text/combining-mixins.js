/*
 * @Descripttion: 组合文本
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 13:29:30
 */
export default {
  inject: ['designer'],
  computed: {
    formData() {
      return this.designer.state.formData
    }
  },
  watch: {
    formData: {
      handler(data) {
        const combiningList = this.schema.componentProps.combining
        if (!combiningList.length) {
          return ''
        }
        const result = combiningList
          .map(it => {
            if (it.type == 'FORM') {
              if (Object.hasOwnProperty.call(data, it.fieldCode)) {
                return data[it.fieldCode]
              } else {
                return ''
              }
            } else {
              return it.fieldCode
            }
          })
          .join('')
        this.result = result
        this.$emit('input', this.result)
      },
      deep: true,
      immediate: true
    }
  }
}
