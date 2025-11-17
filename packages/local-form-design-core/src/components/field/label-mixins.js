/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-03 16:51:49
 */
export default {
  computed: {
    _label() {
      if (this.schema.labelHidden) {
        return ''
      }
      return this.schema.fieldName
    },
    _labelWidth() {
      if (this.schema.labelHidden) {
        return '12px'
      }
      return this.schema.labelWidth
    },
    // label 自定义 字体颜色、大小、粗细
    _labelCustomStyle() {
      return {
        color: this.schema.labelColor,
        fontSize: this.schema.labelFontSize,
        fontWeight: this.schema.labelFontWeight
      }
    },
    // 字段提示
    _labelFiedlDesc() {
      return this.schema.fieldDesc
    }
  }
}
