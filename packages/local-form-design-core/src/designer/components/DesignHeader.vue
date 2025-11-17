<!--
 * @Descripttion: 表单设计器头部header
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-18 14:45:59
-->
<template>
  <header class="fd-header">
    <!-- 左侧title -->
    <div class="fd-header__logo">
      <slot name="logo">
        <img src="../../assets/logo.png" style="width: 18px; height: 18px" />
        <span style="margin-left: 4px"> 铜锐表单设计器</span>
      </slot>
    </div>
    <!-- 中间title区域 -->
    <div class="fd-header__title">
      <slot name="title">
        <div>默认表单名称</div>
      </slot>
    </div>
    <!-- 右侧 -->
    <div class="fd-header__operate">
      <el-button type="primary" @click="handlePreview">预览</el-button>
      <!-- <el-button type="primary" @click="handleReset">重置</el-button> -->
      <el-button type="primary" @click="handleSave">保存</el-button>
      <slot name="operate"></slot>
    </div>

    <preview-dialog ref="preview-dialog" />
  </header>
</template>
<script>
import PreviewDialog from './PreviewDialog.vue'
export default {
  name: 'DesignHeader',
  components: { PreviewDialog },
  inject: ['pageSchema', 'designer'],
  data() {
    return {
      previewVisible: false
    }
  },
  methods: {
    handlePreview() {
      this.$refs['preview-dialog'].show(this.pageSchema)
    },
    handleSave() {
      this.$emit('save')
    },
    handleReset() {
      this.$emit('reset')
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-header {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 1px solid #eaeaea;
  position: relative;

  .fd-header__logo {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #3d3d3d;
  }
  .fd-header__title {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #3d3d3d;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
  }
  .fd-header__operate {
    display: flex;
    align-items: center;
  }
}
</style>
