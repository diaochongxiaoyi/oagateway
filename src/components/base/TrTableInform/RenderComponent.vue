<!--
 * @Descripttion: TrTable 中使
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-08-29 13:35:37
-->
<script>
export default {
  name: 'RenderComponent',
  functional: true,
  props: {
    // eslint-disable-next-line vue/require-default-prop
    row: Object,
    // eslint-disable-next-line vue/require-default-prop
    render: Function,
    // eslint-disable-next-line vue/require-default-prop
    index: Number,
    column: {
      type: Object,
      default: null
    }
  },
  render(h, context) {
    const params = {
      row: context.props.row,
      index: context.props.index
    }
    if (context.props.column) params.column = context.props.column
    return context.props.render(context.props.row[context.props.column.prop], context.props.row, context.props.index, h)
  }
}
</script>
