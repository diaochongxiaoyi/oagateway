/*
 * @Descripttion: 公式运算 mixins，支持简单公式配置运算 支持脚本配置运算
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-08 14:10:40
 */
import Mexp from 'math-expression-evaluator'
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
        // 简单计算
        if (this.schema.componentProps.calcMode == 'SIMPLE') {
          const formula = this.schema.componentProps.formula
          const expression = Array.from(formula)
            .map(it => it.symbol)
            .join('')
          const mexp = new Mexp()
          const tokens = Object.entries(data).map(([key, val]) => {
            return { token: key, type: 1, value: val ?? void 0 }
          })
          try {
            const result = mexp.eval(expression, tokens)
            // 根据设置的进度转换
            if (isNaN(result)) {
              this.result = null
              this.$emit('input', null)
            } else {
              const precision = this.schema.componentProps.precision
              this.result = result.toFixed(precision)
              this.$emit('input', this.result)
            }
          } catch (e) {
            console.log('e', e)
          }
        }
        // 高级计算
        if (this.schema.componentProps.calcMode == 'ADVANCED') {
          const scriptStr = this.schema.componentProps.script
          const result = new Function(`${scriptStr}`).bind(this)()
          this.result = result
          this.$emit('input', result)
        }
      },
      deep: true
    }
  }
}
