<template>
  <el-dialog v-if="visible" :title="isEdit ? '编辑字典' : '新建字典'" :visible.sync="visible" width="500px" @close="visible = false">
    <tr-form
      ref="dict-type-form"
      v-model="dictTypeForm"
      label-position="right"
      :columns="1"
      label-width="80px"
      :models="dictTypeFormModels"
    >
    </tr-form>
    <span slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { dictTypeSave, dictTypeUpdateById } from '../apis'
export default {
  name: 'AddDictTypeDialog',
  data() {
    return {
      isEdit: false,
      visible: false,
      dictTypeForm: {},
      dictTypeFormModels: [
        {
          id: 'name',
          label: '字典名称',
          prop: 'name',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '字典名称'
          }
        },
        {
          id: 'code',
          label: '字典编码',
          prop: 'code',
          required: true,
          disabled: () => this.isEdit,
          component: 'tr-input',
          bind: {
            placeholder: '字典编码'
          }
        }
      ]
    }
  },
  methods: {
    show(data) {
      if (data) {
        this.isEdit = true
        this.dictTypeForm = { ...data }
      } else {
        this.isEdit = false
        this.dictTypeForm = {}
      }
      this.visible = true
    },
    async confirm() {
      const validate = await this.$refs['dict-type-form'].validate()
      if (validate) {
        if (this.dictTypeForm.id) {
          dictTypeUpdateById(this.dictTypeForm).then(res => {
            this.$message.success('编辑成功！')
            this.visible = false
            this.$emit('success')
          })
        } else {
          dictTypeSave(this.dictTypeForm).then(res => {
            this.$message.success('新增成功！')
            this.visible = false
            this.$emit('success')
          })
        }
      }
    }
  }
}
</script>

<style></style>
