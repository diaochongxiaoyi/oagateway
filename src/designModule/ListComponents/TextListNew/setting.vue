<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-16 14:09:43
-->
<template>
  <div>
    <el-form ref="form" :model="config" :rules="customRules" label-width="120px" label-position="left" class="setting-body">
      <setting-title>基本信息</setting-title>
      <el-form-item class="lc-field-body" label="是否显示分割线">
        <el-checkbox v-model="config.customize.ifBottomLine">{{ config.customize.ifBottomLine ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item class="lc-field-body" label="是否自动循环">
        <el-checkbox v-model="config.customize.ifInterval">{{ config.customize.ifInterval ? '已开启' : '已关闭' }}</el-checkbox>
      </el-form-item>
      <el-form-item v-if="config.customize.ifInterval" class="lc-field-body" label="循环间隔">
        <el-radio v-model="config.customize.interval" :label="3">3s</el-radio>
        <el-radio v-model="config.customize.interval" :label="5">5s</el-radio>
        <el-radio v-model="config.customize.interval" :label="8">8s</el-radio>
        <el-radio v-model="config.customize.interval" :label="10">10s</el-radio>
        <el-input-number
          v-model="config.customize.interval"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="1"
          :step="1"
        />
      </el-form-item>
      <el-form-item class="lc-field-body" label="图片效果">
        <el-radio v-model="config.customize.fitMethod" label="none">显示原图</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="contain">等比拉伸</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="fill">填充拉伸</el-radio>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import ColorPicker from '@/designModule/ColorPicker/index.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import { chartSettingMixins } from '@/designModule/js/mixins/chartSettingMixins'
export default {
  name: 'setting',
  components: {
    ColorPicker,
    IconPicker,
    SettingTitle
  },
  mixins: [chartSettingMixins],
  data() {
    return {
      predefineThemeColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32']
    }
  },
  computed: {
    config: {
      get() {
        return this.$store.state.dashboard.activeItemConfig
      },
      set(val) {
        this.$store.state.dashboard.activeItemConfig = val
      }
    },
    pageCode() {
      return this.$route.query.code
    }
  },
  watch: {},
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';

.lc-field-body {
  padding: 12px 16px;
}
</style>
