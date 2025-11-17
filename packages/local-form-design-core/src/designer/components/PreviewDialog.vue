<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-02 16:55:03
-->
<template>
  <el-dialog :visible.sync="visible" fullscreen append-to-body :show-close="false">
    <template #title>
      <div class="fd-dialog-title">
        <div class="fd-dialog-title__left">
          预览 <device-switch :platform="platform" style="margin-left: 30px" @change="handlePlatformchange" />
        </div>
        <div class="fd-dialog-right">
          <!-- <el-button type="primary" @click="testBackData">测试数据回填</el-button> -->
          <!-- <el-button type="primary" @click="handleDisabledIds">设置禁用ids</el-button>
          <el-button type="primary" @click="handleHideIds">设置隐藏ids</el-button>
          <el-button type="primary" @click="handleRequireIds">设置必填ids</el-button>

          <el-button type="primary" @click="validate">校验数据</el-button>
          <el-button type="primary" @click="globalDisabled">全局禁用编辑</el-button>
          <el-button type="primary" @click="globalEnabled">全局启用编辑</el-button> -->
          <el-button type="primary" plain @click="cancel">关闭</el-button>
        </div>
      </div>
    </template>
    <div v-if="pageSchema" class="fd-preview">
      <div :class="['fd-preview__content', platform != 'PC' ? 'mobile' : '']">
        <tr-form-build ref="tr-form-build" :page-schema="pageSchema" :platform="platform" />
      </div>
    </div>
  </el-dialog>
</template>

<script>
import TrFormBuild from '../../builder'
import DeviceSwitch from './DeviceSwitch.vue'
export default {
  name: 'PreviewDialog',
  components: { TrFormBuild, DeviceSwitch },
  data() {
    return {
      visible: false,
      pageSchema: null,
      platform: 'PC'
    }
  },
  methods: {
    show(pageSchema) {
      this.pageSchema = pageSchema
      this.visible = true
    },
    cancel() {
      this.visible = false
      this.pageSchema = null
    },
    handlePlatformchange(e) {
      this.platform = e
    },
    async validate() {
      const data = await this.$refs['tr-form-build'].getFormData()
      console.log('表单数据', JSON.stringify(data))
    },
    globalDisabled() {
      this.$refs['tr-form-build'].disableForm()
    },
    globalEnabled() {
      this.$refs['tr-form-build'].enableForm()
    },
    testBackData() {
      const data = {
        ba0z1mua: [
          {
            gesvxubs: '11',
            xkssotxv: '11',
            '5ojg4nwe': ['1'],
            wtjtxa7e: '选项1',
            mtrutyig: 1,
            '18iii8gp': true,
            k1dgoc42: '1',
            rrhbi5y1: null,
            _index: 0
          },
          {
            gesvxubs: '22',
            xkssotxv: '22',
            '5ojg4nwe': ['1', '2'],
            wtjtxa7e: '选项2',
            mtrutyig: 2,
            '18iii8gp': false,
            k1dgoc42: '2',
            rrhbi5y1: null,
            _index: 1
          }
        ],
        njm6nrrt: '2',
        kd7mp1ly: ['2', '1'],
        qxxxc0pq: '1',
        createName: '123',
        createTime: '123',
        updateName: '123',
        updateTime: '123'
      }
      this.$refs['tr-form-build'].setFormData(data)
    },
    handleDisabledIds() {
      this.$refs['tr-form-build'].setFieldDisabledIds(['fz17hc4xu'])
    },
    handleHideIds() {
      this.$refs['tr-form-build'].setFieldHideIds(['fz17hc4xu'])
    },
    handleRequireIds() {
      this.$refs['tr-form-build'].setFieldRequireIds(['fz17hc4xu'])
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-dialog-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.fd-preview {
  height: calc(100vh - 70px);
  display: flex;
  flex-direction: column;

  .fd-preview__header {
    display: flex;
    justify-content: center;
    padding-bottom: 6px;
  }
  .fd-preview__content {
    overflow-y: auto;
    cursor: pointer;
    position: relative;
    border: 2px solid #f5f5f5;
    flex: 1;

    &.mobile {
      width: 360px;
      margin: 0 auto;
    }
  }
}
</style>
