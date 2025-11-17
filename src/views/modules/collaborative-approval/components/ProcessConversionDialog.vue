<!--
 * @Descripttion: 流程转换
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-05-22 10:22:43
-->
<template>
  <el-dialog v-if="dialogVisible" :visible.sync="dialogVisible" title="流程转换" width="600px" append-to-body>
    <tr-block-form :span="2" :form-items="formItems" :data="formData">
      <template #fileListSlot>
        <el-checkbox-group v-model="formData.checkedList" style="display: flex; flex-direction: column">
          <!-- label为选中时的赋值，中间的slot为展示的标签的值 -->
          <el-checkbox v-for="file in fileList" :key="file.name" class="my-checkbox" :label="file.uid">{{ file.name }} </el-checkbox>
        </el-checkbox-group>
      </template>
      <template #targetProcessSlot>
        <choose-self-process-dialog v-model="targetProcessModel"></choose-self-process-dialog>
      </template>
    </tr-block-form>
    <span slot="footer">
      <el-button @click="dialogVisible = false"> 取消</el-button>
      <el-button type="primary" @click="handleConfirm"> 确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import ChooseSelfProcessDialog from './ChooseSelfProcessDialog.vue'
export default {
  name: 'ProcessConversionDialog',
  components: { ChooseSelfProcessDialog },
  data() {
    return {
      dialogVisible: false,
      fileList: [],
      formItems: [
        {
          label: '选择文件',
          prop: 'fileList',
          span: 4,
          slotName: 'fileListSlot'
        },
        {
          label: '流程标题',
          prop: 'srcProcessName',
          span: 4
        },
        {
          label: '选择流程',
          prop: 'targetProcess',
          span: 4,
          slotName: 'targetProcessSlot'
        }
      ],
      srcProcessId: '',
      srcProcessVersion: '',
      formDataId: '',
      formCode: '',
      sysId: '',
      formVersion: '',
      // 目标流程的信息
      targetProcessModel: {
        targetProcessId: '',
        targetProcessVersion: '',
        targetProcessMainId: ''
      },
      formData: {
        checkedList: [],
        srcProcessName: ''
      },
      srcFormSchema: null
    }
  },
  computed: {
    getFileObjList() {
      return this.fileList.filter(i => this.formData.checkedList.includes(i.uid))
    }
  },
  methods: {
    show({
      fileList = [],
      srcFormSchema,
      processInstanceTitle,
      srcProcessId,
      srcProcessVersion,
      formDataId,
      formCode,
      sysId,
      formVersion
    }) {
      this.formData.srcProcessName = processInstanceTitle
      this.srcFormSchema = srcFormSchema
      this.srcProcessId = srcProcessId
      this.srcProcessVersion = srcProcessVersion
      this.formDataId = formDataId
      this.formCode = formCode
      this.sysId = sysId
      this.formVersion = formVersion
      this.fileList = fileList
      this.dialogVisible = true
    },
    handleConfirm() {
      if (!this.targetProcessModel.targetProcessMainId) {
        this.$message.warning('未选择目标流程')
        return
      }
      const processInfo = {
        fileList: this.getFileObjList,
        srcProcessName: this.formData.srcProcessName,
        srcProcessId: this.srcProcessId,
        srcProcessVersion: this.srcProcessVersion,
        ...this.targetProcessModel
      }
      // 移动要选择目标流程，
      this.$store.commit('workflow/SET_PROCESSCON_INFO', processInfo)

      // 查看是否选中了表单，如果选中了就设置值
      const trFormSchemaUid = this.fileList.find(i => i.fileType === 'tr-form')?.uid ?? ''
      if (trFormSchemaUid && this.formData.checkedList.includes(trFormSchemaUid)) {
        // 保存原流程表单的shcema
        this.$store.commit('workflow/SET_SRC_FORMSCHEMA', this.srcFormSchema)
      } else {
        this.$store.commit('workflow/SET_SRC_FORMSCHEMA', null)
      }

      const srcFormParams = {
        entityId: this.formDataId,
        formCode: this.formCode,
        formVersion: this.formVersion,
        sysId: this.sysId
      }
      const hasAllValues = Object.values(srcFormParams).every(v => v !== undefined && v !== null)
      if (hasAllValues) {
        this.$store.dispatch('workflow/fetchSrcFormData', srcFormParams)
      }
      // 获取原流程和目标流程的映射
      const fieldsMappingQueryModel = {
        sourceProcessId: processInfo.srcProcessId,
        sourceProcessVersion: processInfo.srcProcessVersion,
        targetProcessId: processInfo.targetProcessId,
        targetProcessVersion: processInfo.targetProcessVersion
      }
      this.$store.dispatch('workflow/fetchSrcTargetProcessMapping', fieldsMappingQueryModel)
      this.$router.push({
        path: '/collaborative-approval/start-workflow',
        query: {
          id: this.targetProcessModel.targetProcessMainId,
          type: 'process_conversion'
        }
      })
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .my-checkbox .el-checkbox__label {
  display: inline-grid;
  width: 446px;
  white-space: pre-line;
  word-wrap: break-word;
  line-height: 20px;
  padding-right: 20px;
}
</style>
