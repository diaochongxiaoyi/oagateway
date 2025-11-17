<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-03-21 09:43:12
-->
<template>
  <div class="tr-page-wrapper">
    <div class="content">
      <div class="page-title">
        <div style="flex: 1">
          <slot name="name">
            <span>{{ title }}</span>
          </slot>
        </div>

        <i v-if="closeBtn" class="el-icon-close" @click="back" />
      </div>

      <el-backtop target=".maincontent" />
      <slot />
    </div>
    <slot name="other" />
  </div>
</template>
<script>
export default {
  name: 'TrPageWrapper',
  props: {
    title: {
      type: String,
      default: ''
    },
    closeBtn: {
      type: Boolean,
      default: true
    }
  },
  watch: {
    title: {
      handler: function (value) {
        const { path, fullPath } = this.$route
        // 更新标签名称
        if (value) {
          this.$tabsHandle && this.$tabsHandle('update', { fullPath: fullPath, path: path, name: value })
        }
      },
      immediate: true
    }
  },
  methods: {
    back() {
      this.$tabsHandle && this.$tabsHandle('del', this.$route)
      this.$router.go(-1)
    }
  }
}
</script>
<style lang="scss" scoped>
.tr-page-wrapper {
  box-sizing: border-box;
  background: #fff;
  position: relative;
  .page-title {
    font-weight: 600;
    display: flex;
  }
  .el-icon-close {
    cursor: pointer;
    &:hover {
      opacity: 0.7;
    }
  }
}
</style>
