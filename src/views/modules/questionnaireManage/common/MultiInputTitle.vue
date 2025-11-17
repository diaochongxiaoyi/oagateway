<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-07-12 16:51:05
-->
<script>
export default {
  name: 'multi-input-title',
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
    },
    children: {
      type: Array,
      default: () => []
    },
    index: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      default: 'add'
    }
  },
  data() {
    return {
      inputStyle: 'background-color: transparent;border: solid 1px transparent;padding: 3px;border-bottom: solid 1px #a6a6a6;'
    }
  },
  mounted() {
    // 有答案就赋值
    this.$nextTick(() => {
      this.children.map((item, index) => {
        const idString = 'result' + this.index + '_' + index
        if (item.children[0].content !== '') {
          document.getElementById(idString).value = item.children[0].content
        }
      })
    })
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
    // 区分查看答卷与设计问卷
    // if (this.type === 'view') {
    // 转换由富文本编辑所获取tag
    // let htmlString = this.data.replace('<p>', '<span>')
    // htmlString = htmlString.replace('</p>', '</span>')
    // let htmlString = this.replacePTagWithSpanTag(this.data)
    // htmlString = htmlString.replace(new RegExp('_____', 'g'), '<input style="' + this.inputStyle + '"></input>')
    //   return createElement(this.tag, { domProps: { innerHTML: htmlString } }, [])
    // } else {
    let htmlString = this.data.replace('<p>', '<span>')
    htmlString = htmlString.replace('</p>', '</span>')
    // 根据children.length判断题目数量从而放入prop
    this.children.map((item, index) => {
      const idString = 'result' + this.index + '_' + index
      if (this.type === 'view') {
        htmlString = htmlString.replace('_____', '<input  id="' + idString + '" style="' + this.inputStyle + '" readonly ></input>')
      } else {
        htmlString = htmlString.replace('_____', '<input  id="' + idString + '" style="' + this.inputStyle + '" ></input>')
      }
    })
    return createElement(this.tag, { domProps: { innerHTML: htmlString } }, [])
    // }
  }
}
</script>
