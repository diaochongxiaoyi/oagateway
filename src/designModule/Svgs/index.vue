<template>
  <icon-svg :name="config.icon" class="page-opt-list-icon icon-box" />
</template>

<script>
import IconSvg from '@/designModule/SvgIcon'
export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'svgs',
  components: {
    IconSvg
  },
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style lang="scss" scoped>
.icon-box {
  width: 100%;
  height: 100%;
}
</style>
