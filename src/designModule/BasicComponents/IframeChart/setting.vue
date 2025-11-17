<!--
 * @description: 外链
 * @Date: 2022-09-01 15:26:34
 * @Author: xingheng
-->

<template>
  <div>
    <el-form ref="form" label-width="100px" label-position="left" :model="config">
      <setting-title>基础</setting-title>
      <div class="setting-wrap">
        <el-form-item label="URL" label-width="100px">
          <el-input v-model="config.url" type="textarea" rows="4" placeholder="请输入URL" />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
export default {
  name: 'iframe-chart-setting',
  components: {
    SettingTitle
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

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';
.setting-wrap {
  padding: 12px 16px;
}
</style>
