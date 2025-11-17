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
      <el-form-item class="lc-field-body" label="适配方式">
        <el-radio v-model="config.customize.fitMethod" label="none">显示原图</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="contain">等比拉伸</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="fill">填充拉伸</el-radio>
      </el-form-item>
      <setting-title>布局</setting-title>
      <el-form-item class="lc-field-body" label="文字">
        <el-radio v-model="config.customize.titleShow" label="2">浮在上方</el-radio>
        <el-radio v-model="config.customize.titleShow" label="0">置于下方</el-radio>
      </el-form-item>
      <el-form-item class="lc-field-body" label="排列方向">
        <el-radio v-model="config.customize.displayDirection" label="row">横向</el-radio>
        <el-radio v-model="config.customize.displayDirection" label="column">纵向</el-radio>
      </el-form-item>
      <el-form-item class="lc-field-body" label="适配方式">
        <el-radio v-model="config.customize.flexMethod" label="1">间距固定</el-radio>
        <el-radio v-model="config.customize.flexMethod" label="2">图片固定</el-radio>
        <el-input-number
          v-if="config.customize.flexMethod == 1"
          v-model="config.customize.gap"
          class="db-el-input-number"
          placeholder="请输入间距"
          :min="0"
          :step="1"
        />
      </el-form-item>
      <el-form-item v-if="config.customize.flexMethod == 2" class="lc-field-body" label="尺寸">
        <el-radio v-model="config.customize.size" label="1">134*180</el-radio>
        <el-radio v-model="config.customize.size" label="2">293*165</el-radio>
      </el-form-item>
      <el-form-item v-if="config.customize.flexMethod == 2" class="lc-field-body" label="宽度">
        <el-input-number v-model="config.customize.width" class="db-el-input-number" placeholder="请输入间距" :min="0" :step="1"
      /></el-form-item>
      <el-form-item class="lc-field-body" label="高度">
        <el-input-number v-model="config.customize.height" class="db-el-input-number" placeholder="请输入间距" :min="0" :step="1"
      /></el-form-item>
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
  watch: {
    // 'config.customize.displayDirection': function (val) {
    //   this.config.customize.listNum = this.config.customize.displayDirection == 'row' ? 3 : 4
    // },
    'config.customize.titleShow': function (val) {
      console.log('configSetting', this.config)
    },
    'config.customize.size': function (val) {
      if (val == 1) {
        this.config.customize.height = 134
        this.config.customize.width = 180
      } else {
        this.config.customize.height = 165
        this.config.customize.width = 293
      }
    }
  },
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
