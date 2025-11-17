<script>
export default {
  name: 'RenderEditCell',
  functional: true,
  props: {
    // eslint-disable-next-line vue/require-default-prop
    params: Object,
    // eslint-disable-next-line vue/require-default-prop
    render: Function
  },
  render(h, context) {
    return context.props.render(context.props.params, h)
  }
}
</script>
