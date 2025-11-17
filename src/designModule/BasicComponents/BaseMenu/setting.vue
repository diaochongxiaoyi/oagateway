<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-12-19 13:21:39
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" :model="config" label-width="100px" label-position="left" class="setting-body">
      <div>
        <slot name="top" />
        <el-form :model="config.customize" label-position="left" class="setting-body" label-width="100px">
          <setting-title>导航不可在门户设计时进行配置</setting-title>
        </el-form>
      </div>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
export default {
  name: 'setting',
  components: {
    SettingTitle
  },
  props: {
    config: {
      type: Object,
      required: true
    }
  },
  data() {
    return {}
  },
  watch: {},
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped>
.lc-field-body {
  width: 97%;
  padding: 16px;
  //padding-bottom: 70px;
}
</style>
