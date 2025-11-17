<template>
  <div class="db-setting-wrap">
    <!-- <el-tabs>
      <el-tab-pane label="内容"> -->
    <el-form ref="form" :model="config" label-width="90px" label-position="left" class="setting-body">
      <div class="setting-inner-wrap">
        <el-form :model="config.customize" label-position="left" class="setting-body" label-width="90px">
          <setting-title>内容</setting-title>
          <el-form-item class="lc-field-body" label="字体大小">
            <el-input-number v-model="config.customize.fontSize" class="db-el-input-number" placeholder="请输入字体大小" :min="1" :step="1"
          /></el-form-item>
          <el-form-item class="lc-field-body" label="字体颜色">
            <el-color-picker v-model="config.customize.fontColor" />
          </el-form-item>
          <el-form-item class="lc-field-body" label="是否显示圆点">
            <el-checkbox v-model="config.customize.ifCircle">{{ config.customize.ifCircle ? '已显示' : '已隐藏' }}</el-checkbox>
          </el-form-item>
          <el-form-item v-show="config.customize.ifCircle" class="lc-field-body" label="圆点大小">
            <el-input-number
              v-model="config.customize.circleSize"
              class="db-el-input-number"
              placeholder="请输入圆点大小"
              :min="1"
              :step="1"
          /></el-form-item>
          <el-form-item v-show="config.customize.ifCircle" class="lc-field-body" label="圆点颜色">
            <el-color-picker v-model="config.customize.circleColor" />
          </el-form-item>
          <el-form-item class="lc-field-body" label="显示模式">
            <el-radio v-model="config.customize.showModel" label="single">单独显示</el-radio>
            <el-radio v-model="config.customize.showModel" label="mix">合并显示</el-radio>
          </el-form-item>
          <el-form-item class="lc-field-body" label="显示分割线">
            <el-checkbox v-model="config.customize.ifBottomLine">{{ config.customize.ifBottomLine ? '已显示' : '已隐藏' }}</el-checkbox>
          </el-form-item>
          <el-form-item v-if="config.customize.showModel == 'mix'" class="lc-field-body" label="列间距">
            <el-input-number v-model="config.customize.columnGap" class="db-el-input-number" placeholder="请输入列间距" :min="0" :step="1"
          /></el-form-item>
          <el-form-item class="lc-field-body" label="行间距">
            <el-input-number v-model="config.customize.rowGap" class="db-el-input-number" placeholder="请输入行间距" :min="0" :step="1"
          /></el-form-item>
        </el-form>
      </div>
    </el-form>
    <!-- </el-tab-pane>
    </el-tabs> -->
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import ColorPicker from '@/designModule/ColorPicker/index.vue'
export default {
  name: 'bar-setting',
  components: {
    SettingTitle,
    ColorPicker
  },
  data() {
    return {
      rules: {}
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
    }
  },
  watch: {},
  mounted() {},
  methods: {
    handleClick(val) {
      this.$set(this, 'activeName', val.name)
    },
    // 取消
    close() {
      this.$emit('closeRightPanel')
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';
.db-setting-wrap {
  ::v-deep .el-form-item {
    margin-bottom: 14px !important;
  }
  .setting-inner-wrap {
    overflow: auto;
    padding: 0 8px;
  }
  .link-set-item {
    // position: relative;
    border: 1px solid #f5f7fa;
    padding: 30px 16px 10px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;

    .del-icon {
      cursor: pointer;
      position: absolute;
      right: 10px;
      top: 5px;
      font-size: 20px;
      color: #f00;
    }

    .opt-wrap {
      display: flex;
      justify-content: center;
    }
  }

  .add-link-btn {
    width: 100%;
  }

  ::v-deep.el-button--primary {
    span {
      margin: 0 auto;
    }
  }
}
</style>
