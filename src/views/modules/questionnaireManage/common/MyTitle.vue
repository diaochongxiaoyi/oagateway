<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-07-12 16:51:05
-->
<script>
export default {
  name: 'my-title',
  props: {
    tag: {
      type: String,
      default: 'div',
      required: true
    },
    data: {
      type: String,
      default: '<p>标题</p>',
      required: true
    }
  },
  methods: {
    replacePTagWithSpanTag(str) {
      const regex = /<p(.*?)>([\s\S]*?)<\/p>/g

      // 替换函数，用于构建新的<span>标签
      const replacement = (match, p1, p2) => `<span${p1}>${p2}</span>`

      // 使用replace方法替换所有匹配项
      const result = str.replace(regex, replacement)

      return result
    }
  },
  render(createElement) {
    // 转换由富文本编辑所获取tag
    const htmlString = this.replacePTagWithSpanTag(this.data)
    // let htmlString = this.data.replace('<p>', '<span>')
    // htmlString = htmlString.replace('</p>', '</span>')
    // htmlString = htmlString.replace('<p', '<span')
    return createElement(this.tag, { domProps: { innerHTML: htmlString } }, [])
  }
}
</script>
