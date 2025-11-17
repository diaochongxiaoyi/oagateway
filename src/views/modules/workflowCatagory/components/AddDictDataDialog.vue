<template>
  <el-dialog v-if="visible" :title="isEdit ? '编辑分类' : '新建分类'" :visible.sync="visible" width="500px" @close="visible = false">
    <tr-form
      ref="dict-data-form"
      v-model="dictDataForm"
      label-position="right"
      :columns="1"
      label-width="100px"
      :models="dictDataFormModels"
    />
    <span slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { dictDataSave, dictDataUpdateById, systemnameSystemList } from '../apis'
import { getDictServiceCode } from '../context.js'
import { systemId } from '@/settings.js'
export default {
  name: 'AddDictDataDialog',
  props: {},
  data() {
    return {
      isEdit: false,
      visible: false,
      dictDataForm: {},
      dictDataFormModels: [
        {
          id: 'dictValue',
          label: '分类名称',
          prop: 'dictValue',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '分类名称'
          }
        },
        {
          id: 'dictCode',
          label: '分类编号',
          prop: 'dictCode',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '分类编号'
          }
        },
        {
          id: 'enabled',
          label: '启用/禁用',
          required: true,
          prop: 'enabled',
          component: 'tr-switch',
          bind: {
            activeValue: 1,
            inactiveValue: 0
          }
        },
        {
          id: 'dictSort',
          label: '排序',
          prop: 'dictSort',
          component: 'tr-number-input',
          bind: {
            placeholder: '排序'
          }
        }
        // 基础平台特殊处理 字典项需要绑定系统
        // {
        //   id: 'sysId',
        //   label: '所属系统',
        //   prop: 'sysId',
        //   component: 'tr-select',
        //   display: () => getDictServiceCode() == null,
        //   bind: {
        //     labelKey: 'name',
        //     valueKey: 'id',
        //     filterable: true,
        //     optionsFunc: async () => {
        //       const res = await systemnameSystemList()
        //       return res?.result ?? []
        //     }
        //   }
        // }
        // {
        //   id: 'ext1',
        //   label: '拓展项1',
        //   prop: 'ext1',
        //   component: 'tr-input',
        //   bind: {
        //     placeholder: '拓展项1'
        //   }
        // },
        // {
        //   id: 'ext2',
        //   label: '拓展项2',
        //   prop: 'ext2',
        //   component: 'tr-input',
        //   bind: {
        //     placeholder: '拓展项2'
        //   }
        // },
        // {
        //   id: 'ext3',
        //   label: '拓展项3',
        //   prop: 'ext3',
        //   component: 'tr-input',
        //   bind: {
        //     placeholder: '拓展项3'
        //   }
        // },
        // {
        //   id: 'ext4',
        //   label: '拓展项4',
        //   prop: 'ext4',
        //   component: 'tr-input',
        //   bind: {
        //     placeholder: '拓展项4'
        //   }
        // },
        // {
        //   id: 'ext5',
        //   label: '拓展项5',
        //   prop: 'ext5',
        //   component: 'tr-input',
        //   bind: {
        //     placeholder: '拓展项5'
        //   }
        // }
      ]
    }
  },
  methods: {
    show(data) {
      if (data) {
        this.isEdit = true
        this.dictDataForm = { ...data }
      } else {
        this.isEdit = false
        this.dictDataForm = {
          // 默认启用
          enabled: 1,
          sysId: systemId
        }
      }
      this.visible = true
    },
    async confirm() {
      const validate = await this.$refs['dict-data-form'].validate()
      if (validate) {
        if (this.dictDataForm.id) {
          dictDataUpdateById(this.dictDataForm).then(res => {
            this.$message.success('编辑成功！')
            this.visible = false
            this.$emit('success', false)
          })
        } else {
          dictDataSave({ ...this.dictDataForm, dictTypeCode: 'category_type' }).then(res => {
            this.$message.success('新增成功！')
            this.visible = false
            this.$emit('success', true)
          })
        }
      }
    }
  }
}
</script>

<style></style>
