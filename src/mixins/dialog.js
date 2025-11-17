export default {
  props: {
    show: Boolean
  },
  data() {
    return {
      showable: this.show
    }
  },
  watch: {
    show(val) {
      this.showable = val
      this.$nextTick(() => {
        this.afterShow && this.afterShow(val)
      })
    },
    showable(val) {
      this.$emit('update:show', val)
    }
  }
}
