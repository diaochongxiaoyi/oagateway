<!--
 * @Descripttion: 表单设计器 编辑区域顶部操作栏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-21 15:04:23
-->
<template>
  <div class="fd-toolbar">
    <div class="fd-toolbar__right">
      <!-- <el-button icon="el-icon-back" title="撤销">撤销</el-button>
      <el-button icon="el-icon-right" title="重做">重做</el-button> -->
      <el-button icon="el-icon-brush" title="清空" @click="handleReset">清空</el-button>
    </div>

    <!-- json 配置展示 -->
    <el-dialog v-if="jsonCodeVisible" title="JSON配置" :visible.sync="jsonCodeVisible" width="50%">
      <div style="height: 50vh">
        <tr-monaco-editor :value="jsonCode" read-only />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="jsonCodeVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import DeviceSwitch from '../../DeviceSwitch.vue'
export default {
  name: 'MidToolbar',
  components: { DeviceSwitch },
  inject: ['pageSchema', 'designer'],
  data() {
    return {
      jsonCodeVisible: false,
      jsonCode: ''
    }
  },
  computed: {
    platform() {
      return this.designer.state.platform
    }
  },
  methods: {
    handlePlatformChange(e) {
      this.designer.switchPlatform(e)
    },
    handleShowJson() {
      this.jsonCode = JSON.stringify(this.pageSchema, null, 2)
      this.jsonCodeVisible = true
    },
    // 重置表单
    handleReset() {
      this.designer.reset()
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-toolbar {
  height: 40px;
  background: #ffffff;
  box-sizing: border-box;
  border-bottom: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  padding-left: 12px;
  padding-right: 12px;

  .fd-toolbar__left {
    flex: 1;
  }
  .fd-toolbar__right {
    flex: 1;
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
  }
}
</style>
