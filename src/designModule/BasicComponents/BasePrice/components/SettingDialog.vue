<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 10:17:00
-->
<template>
  <el-dialog
    width="600px"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    :title="title"
    append-to-body
    @close="dialogVisible = false"
  >
    <el-form ref="form" class="archive-form" size="mini" label-width="100px" :model="form" :rules="rules">
      <el-form-item label="期货代码" prop="futuresCode">
        <el-input v-model="form.futuresCode" clearable placeholder="请输入期货代码">
          <template #append>
            <el-button @click="getFutures">校验</el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="期货名称" prop="futuresName">
        <el-input v-model="form.futuresName" readonly placeholder="校验代码后自动带出"></el-input>
      </el-form-item>
      <el-form-item label="显示名称" prop="showName">
        <el-input v-model="form.showName" clearable placeholder="请输入显示名称"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="hanldeConfirm">提交</el-button>
    </div>
  </el-dialog>
</template>
<script>
import API from '../api.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
export default {
  name: 'SettingDialog',
  components: {},
  props: {},
  data() {
    return {
      title: '编辑主产品信息',
      dialogVisible: false,
      form: {
        futuresCode: '',
        futuresName: '',
        showName: ''
      },
      rules: {
        futuresCode: [{ required: true, message: '请输入期货代码', trigger: 'blur' }],
        futuresName: [{ required: true, message: '请校验期货代码', trigger: 'blur' }],
        showName: [{ required: true, message: '请输入显示名称', trigger: 'blur' }]
      }
    }
  },
  watch: {},

  created() {},
  methods: {
    show() {
      this.dialogVisible = true
    },
    hanldeConfirm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.$emit('confirm', this.form)
          this.dialogVisible = false
        }
      })
    },
    getFutures() {
      const url = 'http://hq.sinajs.cn/list=' + this.form.futuresCode
      trRequestGet(API.sina, { url: url }).then(resp => {
        let str = ''
        for (const key in resp) {
          str += resp[key]
        }
        const dataStr = str.match(/="([^"]+)"/)[1]
        const dataArray = dataStr.split(',')
        if (dataArray.length === 1 && dataArray[0] === 'FAILED') {
          this.$message.error('期货代码校验失败,请输入正确的期货代码(东方财富网)')
          return
        }
        const futureData = {
          name: dataArray[0], // 期货名称
          code: parseFloat(dataArray[1]), // 期货代码
          open: parseFloat(dataArray[2]), // 开盘价
          high: parseFloat(dataArray[3]), // 最高价
          low: parseFloat(dataArray[4]), // 最低价
          close: parseFloat(dataArray[5]), // 收盘价
          volume: parseInt(dataArray[13]), // 成交量
          amount: parseInt(dataArray[14]), // 成交额
          date: dataArray[17], // 日期
          lastPrice: parseFloat(dataArray[19]), // 最新价
          change: parseFloat(dataArray[27]) // 涨跌幅
        }
        this.form.futuresName = futureData.name
      })
    }
  }
}
</script>
<style lang="scss" scoped></style>
