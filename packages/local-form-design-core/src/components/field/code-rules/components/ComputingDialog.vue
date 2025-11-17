<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-20 15:20:44
-->
<template>
  <el-dialog title="取号弹窗" :visible.sync="dialogVisible" width="400px">
    <div class="computing" style="padding: 30px; display: flex">
      <span style="width: 20%">本此号码: </span>
      <span v-if="change" style="width: 20%; margin-left: 40px">{{ code }}</span>
      <el-input v-else v-model="code" style="width: 50%"></el-input>
      <el-button type="primary" style="width: 30%" @click="change = false">手工调整</el-button>
    </div>
    <span slot="footer">
      <el-button style="margin-left: 20px" @click="cancel">取消</el-button>
      <el-button type="primary" style="margin-left: 20px" @click="confrim">确认</el-button>
    </span>
  </el-dialog>
</template>
<script>
import { trRequestGet } from '@jxcc/tr-plugin-request'
import codeRulesApi from '../code-rules.js'

export default {
  name: 'ComputingDialog',
  inject: ['builderExtendData'],
  props: {
    value: {
      type: Object,
      default: () => {},
      require: true
    }
  },

  data() {
    return {
      dataZero: '',
      date: '',
      dialogVisible: false,
      change: true,
      code: ''
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          val.componentProps.rules.forEach(item => {
            if (item.type === 'code') {
              this.code = item.value.startIndex
            }
          })
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    show() {
      this.dialogVisible = true
      this.change = true
    },
    cancel() {
      this.dialogVisible = false
    },
    updatePreview(val) {
      if (val) {
        this.value.componentProps.preview = ''
        for (let i = 0; i < val.length; i++) {
          if (val[i].type === 'fixed' && val[i].value != '') {
            this.value.componentProps.preview = this.value.componentProps.preview + val[i].value
          } else if (val[i].type === 'sysdate' && val[i].value != '') {
            const monthZero = new Date().getMonth() + 1 > 10 ? '' : '0'
            const dateZero = new Date().getDate() > 10 ? '' : '0'
            if (val[i].value === '〔YYYY〕') {
              this.date = '〔' + new Date().getFullYear() + '〕'
            } else if (val[i].value === 'YYYY') {
              this.date = `${new Date().getFullYear()}`
            } else if (val[i].value === '〔YYYY-MM〕') {
              this.date = '〔' + new Date().getFullYear() + monthZero + `${new Date().getMonth() + 1}` + '〕'
            } else if (val[i].value === 'YYYY-MM') {
              this.date = `${new Date().getFullYear()}` + monthZero + `${new Date().getMonth() + 1}`
            } else if (val[i].value === '〔YYYY-MM-DD〕') {
              this.date =
                '〔' + new Date().getFullYear() + monthZero + `${new Date().getMonth() + 1}` + dateZero + new Date().getDate() + '〕'
            } else {
              this.date = `${new Date().getFullYear()}` + monthZero + `${new Date().getMonth() + 1}` + dateZero + `${new Date().getDate()}`
            }
            this.value.componentProps.preview = this.value.componentProps.preview + this.date
          } else {
            if (val[i].value.startIndex != null) {
              if (val[i].value.checked) {
                this.dataZero = ''
                for (let j = 1; j < val[i].value.bitNum; j++) {
                  this.dataZero = this.dataZero + '0'
                }
              } else {
                this.dataZero = ''
              }
              this.value.componentProps.preview = this.value.componentProps.preview + this.dataZero + val[i].value.startIndex
            }
          }
        }
      }
    },
    /**
     * @description 响应确认按钮
     */
    confrim() {
      const params = {
        formCode: this.builderExtendData.formInfo.formCode,
        formVersion: this.builderExtendData.formInfo.formVersion,
        numberCode: this.code,
        ruleCode: this.value.valueFormat
      }
      trRequestGet(codeRulesApi.lock, params)
        .then(res => {
          if (res.code === 200) {
            this.value.componentProps.rules.forEach(item => {
              if (item.type === 'code') {
                item.value.startIndex = this.code
              }
            })

            this.updatePreview(this.value.componentProps.rules)

            this.$emit('input', this.value)
            this.$emit('change', this.value)
            this.$emit('success')
            this.dialogVisible = false
          }
        })
        .catch(console.log)
    }
  }
}
</script>
