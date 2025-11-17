<!--
 * @Descripttion: 表单设计器编辑区域
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 15:13:08
-->
<template>
  <div class="fd-mid-panel">
    <mid-toolbar />
    <div
      :class="['fd-mid-panel__contnet', platform != 'PC' ? 'mobile' : '']"
      :style="{ background: rootSchema.componentProps.style.background }"
    >
      <mid-content :root-schema="rootSchema" style="height: 100%" />
    </div>
  </div>
</template>

<script>
import MidToolbar from './components/MidToolbar.vue'
import MidContent from './components/MidContent.vue'
export default {
  name: 'MidPanel',
  components: { MidToolbar, MidContent },
  inject: ['pageSchema', 'designer'],
  data() {
    return { forms: [] }
  },
  computed: {
    rootSchema() {
      return this.pageSchema.schemas[0]
    },
    platform() {
      return this.designer.state.platform
    }
  },
  created() {
    console.log('rootSchema', this.rootSchema)
  },
  methods: {}
}
</script>

<style lang="scss">
.fd-mid-panel {
  flex: 1;
  background: #f5f5f5;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;

  .fd-mid-panel__contnet {
    // background-color: #fff;
    padding: 10px 10px 0px 10px;
    overflow-y: auto;
    cursor: pointer;
    position: relative;
    flex: 1;
    height: 100%;
    // background: red;

    &.mobile {
      width: 360px;
      margin: 0 auto;
    }

    .draggable-range {
      min-height: 60px;
      height: calc(100%);
      border: 1px #d9d9d9 dashed;
      width: calc(100%);
      position: relative;
    }

    > div > .draggable-range {
      border: transparent;

      // 屏蔽antd element-plus label点击事件
      .ant-form-item-label > label,
      .el-form-item > .el-form-item__label {
        pointer-events: none;
      }
    }
    // .van-cell {
    //   margin-bottom: 2px;
    // }
  }
}
</style>
