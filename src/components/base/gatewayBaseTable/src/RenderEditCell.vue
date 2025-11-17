<!--
 * @Descripttion: EditCell中使用得render方法
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-07-25 09:08:07
-->
<script>
export default {
  name: 'RenderEditCell',
  functional: true,
  props: {
    // eslint-disable-next-line vue/require-default-prop
    row: Object,
    // eslint-disable-next-line vue/require-default-prop
    render: Function,
    // eslint-disable-next-line vue/require-default-prop
    index: Number
  },
  render(h, context) {
    return context.props.render(context.props.row, context.props.index, h)
  }
}
</script>
