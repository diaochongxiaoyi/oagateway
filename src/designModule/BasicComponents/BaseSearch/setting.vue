<template>
  <div class="db-setting-wrap"></div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    AccessoryUpload
  },
  data() {
    return {}
  },
  computed: {
    config: {
      get() {
        return this.$store.state.dashboard.activeItemConfig
      },
      set(val) {
        this.$store.state.dashboard.activeItemConfig = val
      }
    }
  },
  watch: {},
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped></style>
