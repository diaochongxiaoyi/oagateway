<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 10:17:00
-->
<template>
  <el-dialog width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" :title="title" @close="dialogVisible = false">
    <div style="text-align: center; margin-bottom: 20px">
      <span>来访码</span>
      <div class="asideCode">
        <canvas id="qrcode-canvas"></canvas>
      </div>
      <span>请向门卫出示</span>
    </div>

    <el-form ref="form" class="archive-form" size="mini" label-width="100px" :model="baseInfo">
      <el-form-item label="受访单位" prop="unitName">
        <el-input v-model="baseInfo.unitName" readonly></el-input>
      </el-form-item>
      <el-form-item label="访问区域" prop="areaName">
        <el-input v-model="baseInfo.areaName" readonly></el-input>
      </el-form-item>
      <el-form-item label="受访人" prop="userName">
        <el-input v-model="baseInfo.userName" readonly></el-input>
      </el-form-item>
      <el-form-item label="来访时间" prop="visitTime">
        <el-input v-model="baseInfo.visitTime" readonly></el-input>
      </el-form-item>
      <el-form-item label="来访人数" prop="visitNumber">
        <el-input v-model="baseInfo.visitNumber" readonly></el-input>
      </el-form-item>
      <el-form-item label="来访事由" prop="visitCauseMatter">
        <el-input v-model="baseInfo.visitCauseMatter" readonly></el-input>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="访客姓名" prop="visitUserName">
            <el-input v-model="baseInfo.visitUserName" readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系电话" prop="visitPhone">
            <el-input v-model="baseInfo.visitPhone" readonly></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="访问人脸头像" prop="visitAvatar">
        <accessory-upload v-model="visitAvatarList" title="" :limit="1" :show-upload="false" accept=".jpg,.jpeg,.png"></accessory-upload>
      </el-form-item>
      <el-form-item label="访问人车牌号" prop="visitVehicleNumber">
        <el-input
          v-model="baseInfo.visitVehicleNumber"
          :autosize="{ minRows: 2, maxRows: 3 }"
          type="textarea"
          readonly
          style="word-break: break-all"
        ></el-input>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script>
import QRCode from 'qrcode'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import { generateCodeFrame } from 'vue-template-compiler'
export default {
  name: 'VisitDetailDialog',
  components: {
    AccessoryUpload
  },
  props: {},
  data() {
    return {
      title: '来访详情',
      dialogVisible: false,
      QRCodeData: '',
      baseInfo: {
        id: null,
        state: '',
        type: '',
        unitId: null,
        unitName: '',
        areaId: null,
        areaName: '',
        userId: null,
        userName: '',
        visitTime: [],
        visitStartTime: '',
        visitEndTime: '',
        visitNumber: null,
        visitCauseMatter: '',
        visitUserName: '',
        visitPhone: '',
        visitAvatar: '',
        visitVehicleNumber: ''
      },
      visitAvatarList: []
    }
  },
  watch: {},

  created() {},
  methods: {
    show(id) {
      this.dialogVisible = true
      this.fetchDetailById(id)
    },
    // 获取详情
    async fetchDetailById(id) {
      const resp = await this.$commonGet('visitManage', 'getOneByIdApply', { id }).catch(console.log)
      if (resp.code === 200) {
        this.baseInfo = {
          ...resp.result,
          visitTime: resp.result.visitStartTime + ' - ' + resp.result.visitEndTime
        }
        this.visitAvatarList = []
        if (this.baseInfo.visitAvatar) {
          this.visitAvatarList.push(JSON.parse(this.baseInfo.visitAvatar))
        }
        this.generateQRCode2()
      }
    },
    // 发布生成二维码
    generateQRCode2() {
      // console.log(location.host)
      // eslint-disable-next-line no-constant-condition
      // const _redirect ='https://www.baidu.com/'
      const messageJson = {
        sysId: '179',
        // url: `https://www.baidu.com/`,
        url: `http://newtestoaemail.jxcc.com/visitManage/checkResult?id=${this.baseInfo.id}`,
        sysCode: 'oaGateway'
      }
      const QRcodeJson = {
        code: '3',
        result: {
          message: JSON.stringify(messageJson)
        }
      }
      // console.log('json= ', JSON.stringify(messageJson), JSON.stringify(QRcodeJson))
      this.QRCodeData = JSON.stringify(QRcodeJson)
      // this.QRCodeData = 'http://testyptkmediah5.jxcc.com/ypActivity/activityDetail?id=' + this.articleId.toString()
      console.log('qrcode= ', this.QRCodeData)
      const canvas = document.getElementById('qrcode-canvas') // 在模板中的canvas元素设置id为 qrcode-canvas
      const opt = {
        width: 180,
        height: 180
      }
      QRCode.toCanvas(canvas, this.QRCodeData, opt, function (error) {
        if (error) {
          console.error(error)
        }
        console.log('生成二维码成功')
      })
    }
  }
}
</script>
<style lang="scss" scoped></style>
