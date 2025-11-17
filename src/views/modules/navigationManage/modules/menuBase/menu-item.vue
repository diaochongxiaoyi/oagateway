<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-02 09:57:18
-->
<script>
export default {
  name: 'menu-item',
  functional: true,
  props: {
    icon: {
      type: [String, Boolean],
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  },
  render(h, context) {
    const title = context.props.title
    const vnodes = []
    const icon = `i-icon icon iconfont ${context.props.icon}`
    if (icon) {
      vnodes.push(<i class={icon}></i>)
    }
    if (title) {
      vnodes.push(<span slot="title">{title}</span>)
    }
    return vnodes
  }
}
</script>
