<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-26 17:04:35
-->
<template>
  <el-dialog v-if="visible" :title="title" :close-on-click-modal="false" :visible.sync="visible" width="1000px" @close="visible = false">
    <tr-form ref="fix-form" v-model="fix" :columns="1" label-position="right" layout="horizontal" :models="fixModels" :text-mode="false">
    </tr-form>
    <template slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确认更正</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { sync } from '@jxcc/tr-utils'
import { updateById } from '../apis'
export default {
  name: 'fix-count',
  data() {
    return {
      title: '',
      isEdit: false,
      visible: false,
      fixModels: [
        {
          id: 'count',
          prop: 'count',
          label: '数量',
          column: 1,
          component: 'tr-number-input',
          required: true,
          disabled: false,
          bind: {
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 0,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'remark',
          prop: 'remark',
          label: '调整说明',
          column: 4,
          component: 'tr-textarea',
          required: true,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            showWordLimit: false,
            maxlength: 500,
            minlength: 0,
            rows: 2
          }
        }
      ],
      fix: {}
    }
  },
  computed: {},
  methods: {
    show(data) {
      if (data) {
        this.title = '数据更正'
        this.fix.id = data.id
      }
      this.visible = true
    },
    async handleSubmit() {
      const valid = await this.$refs['fix-form'].validate()
      if (!valid) return
      const params = this.fix
      this._handleMessage(
        async () => {
          const [err, res] = await sync(updateById(params))
          if (!err) {
            this.$message.success('更正成功')
            this.visible = false
            this.$emit('success', false)
          }
        },
        { type: 'error', msg: '确认后所有相关数据将会更新，请谨慎操作！' }
      )
    }
  }
}
</script>

<style></style>
