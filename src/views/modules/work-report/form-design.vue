<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-07-17 15:31:26
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ pageTagName }}</span>
    </div>
    <!-- <tr-page-wrapper :title="pageTagName" style="height: calc(100vh - 48px - 33px - 20px); padding: 20px"> -->
    <div class="container">
      <el-tabs v-model="activeName" :before-leave="handleTabBeforeChange">
        <el-tab-pane label="基础设置" name="tab-base-setting" style="overlfow: auto">
          <data-config-form ref="dataConfigFormRef" :mode="mode" :save-model="saveModel" @check="check"></data-config-form>
        </el-tab-pane>
        <el-tab-pane label="内容设置" name="tab-form-design">
          <!-- 高度包裹 -->
          <div style="height: calc(100vh - 170px)">
            <tr-form-designer ref="tr-form-design" :system-schemas="systemSchemas" :component-permissions="componentPermissions" />
          </div>
        </el-tab-pane>
      </el-tabs>
      <div class="btn-wrapper">
        <el-button type="primary" @click="handleStep">{{ activeName === 'tab-base-setting' ? '下一步' : '上一步' }}</el-button>
        <el-button v-if="activeName == 'tab-form-design' && disabledView" type="primary" @click="handlePreview">预览</el-button>
        <el-button v-if="activeName == 'tab-form-design' && disabledView" type="primary" @click="handleSave">保存</el-button>
        <el-button v-if="activeName == 'tab-form-design' && disabledView" type="primary" @click="handleEnable">发布</el-button>
        <el-button type="primary" @click="_back">返回</el-button>
      </div>
    </div>
    <!-- 选择数据-->
    <!-- </tr-page-wrapper> -->
  </div>
</template>
<script>
import { setupComponent, pluginManager, TrFormDesigner } from 'local-form-design-core'
import DataConfigForm from './components/DataConfigForm.vue'
setupComponent(pluginManager) // 初始化 design-core里面的组件，必须要做的！！
import 'local-form-design-core/lib/index.css'

export default {
  name: 'form-design-new-add',
  components: {
    TrFormDesigner,
    DataConfigForm
  },
  data() {
    return {
      mode: 'add',
      val: null,
      disabledView: null,
      saveModel: {},
      activeName: 'tab-base-setting',
      componentPermissions: [
        {
          id: 67,
          sysId: null,
          code: 'title-layout',
          name: '文本',
          dataType: 'DEFAULT',
          dataLength: null,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },
        {
          id: 53,
          sysId: null,
          code: 'file-uploader',
          name: '文件上传',
          dataType: 'TEXT',
          dataLength: null,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },
        {
          id: 42,
          sysId: null,
          code: 'date',
          name: '日期选择',
          dataType: 'TIMESTAMP',
          dataLength: 32,
          type: 'BASIC',
          state: null,
          sysDefault: '1'
        },
        {
          id: 43,

          sysId: null,
          code: 'select',
          name: '下拉列表',
          dataType: 'VARCHAR',
          dataLength: 256,
          type: 'BASIC',
          state: null,
          sysDefault: '1'
        },
        {
          id: 45,

          sysId: null,
          code: 'input-number',
          name: '数字输入',
          dataType: 'DECIMAL',
          dataLength: null,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },
        {
          id: 46,
          sysId: null,
          code: 'radio',
          name: '单项选择',
          dataType: 'VARCHAR',
          dataLength: 256,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },
        {
          id: 47,
          sysId: null,
          code: 'input',
          name: '输入框',
          dataType: 'VARCHAR',
          dataLength: 256,
          type: 'BASIC',
          state: null,
          sysDefault: '1'
        },
        {
          id: 48,
          sysId: null,
          code: 'textarea',
          name: '多行文本',
          dataType: 'TEXT',
          dataLength: null,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },
        {
          id: 49,
          sysId: null,
          code: 'checkbox',
          name: '多项选择',
          dataType: 'VARCHAR',
          dataLength: 256,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        },

        {
          id: 52,
          orgId: null,
          deptId: null,
          deptName: null,
          sysId: null,
          code: 'image-uploader',
          name: '图片上传',
          dataType: 'TEXT',
          dataLength: null,
          type: 'BASIC',
          state: null,
          sysDefault: '0'
        }
      ],
      systemSchemas: [],
      pageTagName: '新建模板'
    }
  },
  created() {
    const { id, mode = '' } = this.$route.query
    this.disabledView = mode === 'view' ? false : true
    if (!id) {
      // 没有id，说明是新增
      this.mode = 'add'
      this.pageTagName = '新建汇报模板'
    } else {
      // 有id，直接拉取详情
      this.mode = mode
      this.pageTagName = '编辑汇报模板'
      this.getDetail(id, 'getByTemplate')
    }
  },
  methods: {
    getDetail(id, api) {
      this.$commonGet('workReport', api, { id: id }).then(res => {
        if (res.code === 200) {
          this.saveModel = res.result || {}
          if (this.mode === 'copy') {
            this.$set(this.saveModel, 'templateName', '')
          }
          if (res.result?.formConfig) {
            this.pageSchema = JSON.parse(res.result.formConfig)
            this.$refs['tr-form-design'].setData(JSON.parse(res.result.formConfig))
          }
        }
      })
    },
    // tab切换钩子

    // 上一步/下一步切换
    handleStep() {
      console.log(1)
      this.$refs.dataConfigFormRef.validate()
    },
    async handleTabBeforeChange(activeName, oldActiveName) {
      if (oldActiveName == 'tab-base-setting') {
        this.$refs.dataConfigFormRef.validate()

        if (this.val) {
          // 设置表单有无数据源配置 和 数据源配置表
        } else {
          return Promise.reject(false)
        }
      }
    },
    check(val) {
      this.val = val
      if (this.activeName == 'tab-base-setting') {
        if (val) {
          this.activeName = 'tab-form-design'
        }
      } else {
        this.activeName = 'tab-base-setting'
      }
    },
    // generateRandomInteger(min, max) {
    //   return Math.floor(Math.random() * (max - min + 1)) + min
    // },

    handleEnable() {
      const { pageSchema, columns } = this.$refs['tr-form-design'].save()
      const param = this.$refs.dataConfigFormRef.data
      param.formConfig = JSON.stringify(pageSchema)
      // if (!param.templateIcon) {
      //   param.templateIcon = 'icon' + this.generateRandomInteger(1, 8)
      // }
      param.columns = columns
      if (param.frequencyType != 'notFixed') {
        delete param.fillDeadlineDate
      }
      if (this.mode === 'copy') {
        delete param.id
      }
      param.reportReceiveUserIdList = this.convertToArrayIfString(param.reportReceiveUserIdList)
      param.fillUserIdList = this.convertToArrayIfString(param.fillUserIdList)
      param.managerUserIdList = this.convertToArrayIfString(param.managerUserIdList)
      this.$commonPost('workReport', 'saveOrUpdateTemplateAndPublish', param).then(res => {
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.$router.push({
            path: '/workReport/reportTemplate'
          })
        }
      })
    },
    convertToArrayIfString(value) {
      if (typeof value === 'string') {
        // 将字符串转换为数组，这里假设你想要将字符串的每个字符作为数组的一个元素
        return value.split(',')
      }
      // 如果值不是字符串，则直接返回原值
      return value
    },
    handleSave() {
      const { pageSchema, columns } = this.$refs['tr-form-design'].save()
      const param = this.$refs.dataConfigFormRef.data
      param.formConfig = JSON.stringify(pageSchema)
      param.columns = columns
      if (param.frequencyType != 'notFixed') {
        delete param.fillDeadlineDate
      }
      if (this.mode === 'copy') {
        delete param.id
      }
      param.reportReceiveUserIdList = this.convertToArrayIfString(param.reportReceiveUserIdList)
      param.fillUserIdList = this.convertToArrayIfString(param.fillUserIdList)
      param.managerUserIdList = this.convertToArrayIfString(param.managerUserIdList)
      this.$commonPost('workReport', 'saveOrUpdateTemplate', param).then(res => {
        if (res.code === 200) {
          this.$message.success('保存成功')
          this.$router.push({
            path: '/workReport/reportTemplate'
          })
        }
      })
    },
    handlePreview() {
      this.$refs['tr-form-design'].preview()
    }
  }
}
</script>
<style lang="scss" scoped>
::v-deep .el-tabs__nav-scroll {
  width: 50%;
  margin: 0 auto;
  display: flex;
  justify-content: center;
}
.form-container {
  height: 80vh;
  .form-wrapper {
    width: 50%;
    margin-left: auto;
    margin-right: auto;
    padding: 1em;
    height: 100%;
  }
  .btn-wrapper {
    border: 1px solid red;
  }
  .card {
    background-color: #ffffff;
    border: 1px solid #eaeaea;
    border-radius: 4px;
    padding: 16px;
    box-sizing: border-box;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}
.add-btn {
  border: 1px dotted black;
  width: 100%;
  color: #409eff;
  background: #ffffff;
}

::v-deep .el-select-dropdown {
  text-align: center;
}

.container {
  position: relative;
  .btn-wrapper {
    position: absolute;
    top: 0.5em;
    right: 0;
  }
}
</style>
