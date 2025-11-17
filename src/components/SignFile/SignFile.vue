<template>
  <div style="display: flex; justify-content: space-between">
    <div style="width: 800px; border: 1px dashed #e8e8e8; padding: 20px; margin-bottom: 20px">
      <web-office-view
        v-show="pdfShow && msg != '暂不支持该文件类型'"
        ref="webOfficeView"
        style="width: 720px"
        @returnOffset="returnOffset"
        @openfile="openfile"
      />
      <p v-show="!(pdfShow && msg != '暂不支持该文件类型')" style="text-align: center; margin: 50px">{{ msg }}</p>
    </div>
    <div style="width: 100%; text-align: left">
      <el-form ref="form" :model="saveModel" label-width="80px">
        <el-form-item label="印章选择">
          <el-radio-group v-model="saveModel.sealSource" @change="handleChange">
            <el-radio :label="1">个人签名</el-radio>
            <el-radio :label="0">公司印章</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div style="margin-left: 80px">
        <div v-if="saveModel.sealSource">
          <div v-if="!hasWriteSign">
            <span>请录入个人签名</span>
            <el-button type="primary" @click="uploadSign">录入</el-button>
          </div>
          <div v-else>
            <el-image
              :src="writeSignImg"
              style="width: 300px; height: 150px; display: flex; align-items: center; justify-content: center; color: #999"
            ></el-image>
          </div>
        </div>
        <div v-else>
          <span v-if="!hasCert">请安装浏览器插件并插入印章对应得Ukey</span>
          <div v-else>
            <div>{{ '证书主题: ' + certDetail.SubjectCN }}</div>
            <div>
              <div>印模：</div>
              <el-image style="margin-left: 80px" :src="pngFile" />
            </div>
          </div>
        </div>
      </div>
    </div>
    <upload-sign ref="uploadSign" @success="getWriteSign"></upload-sign>
    <el-dialog
      title="密码输入"
      :close-on-click-modal="false"
      :visible.sync="showPassDialog"
      append-to-body
      width="700px"
      @close="showPassDialog = false"
    >
      <div style="display: flex; align-items: center">
        <span>请输入密码:</span>
        <el-input v-model="sealPassword" show-password style="width: 500px; margin-left: 5px"></el-input>
      </div>
      <template slot="footer">
        <el-button @click="showPassDialog = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmPass">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script>
import WebOfficeView from './WebOfficeView.vue'
import nmCryptokit from './sealUtils/nmCryptoKit'
import UploadSign from './UploadSign.vue'
export default {
  name: 'SignFile',
  components: { WebOfficeView, UploadSign },
  props: {
    value: {
      type: Object,
      defalut: () => {
        return {}
      },
      required: true
    }
  },
  data() {
    return {
      msg: '正在加载文件...',
      pdfShow: false,
      url: '',
      saveModel: {
        sealSource: 1,
        toPage: ''
      },
      cryptoKit: null,
      hasCert: true,
      isPngExist: false,
      pngFile: null,
      certDetail: {},
      hasWriteSign: false,
      writeSignImg: '',
      sealCode: '',
      algorithm: 'SHA-256',
      // 签章后产生的文件对象
      signedFile: {},
      sealPassword: '',
      showPassDialog: false,
      usePasswordFlag: 0
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val.filePath) {
          this.fileUri = val.fileUri
          this.fileName = val.fileName
          this.fileType = val.fileType
          this.initData(val.filePath, val.fileType)
        }
      },
      immediate: true
    }
  },
  mounted() {
    this.getWriteSign()
  },
  methods: {
    handleChange(e) {
      if (!e) {
        this.initKey()
      } else {
        this.getWriteSign()
      }
    },
    getWriteSign() {
      // 查询是否右个人签名
      this.$commonGet('seal', 'listCurrentUserSealInfo').then(res => {
        if (res.code === 200 && res.result.length) {
          this.hasWriteSign = true
          this.writeSignImg = 'data:image/png;base64,' + res.result[0].imageData
          this.sealCode = res.result[0].sealCode
          this.usePasswordFlag = Number(res.result[0].usePasswordFlag)
        } else {
          this.hasWriteSign = false
        }
      })
    },
    // 录入个人签名
    uploadSign() {
      this.$refs.uploadSign.show()
    },
    // 初始化印章Ukey
    async initKey() {
      const browser = this.browserInfo()
      this.cryptoKit = new nmCryptokit(browser.name)
      this.hasCert = true
      await this.cryptoKit.init().catch(err => {
        this.hasCert = false
        this.showErrorInfo(err)
      })
      this.cryptoKit
        .getVersion()
        .then(res => {
          if (res.result) {
            this.selectCertInfo()
          } else {
            this.hasCert = false
          }
        })
        .catch(err => {
          this.showErrorInfo(err)
        })
    },
    selectCertInfo() {
      this.cryptoKit
        .selectCertificate('', '', '', '')
        .then(res => {
          this.getcertDetail()
        })
        .catch(err => {
          this.hasCert = false
          this.showErrorInfo(err)
        })
    },
    async getcertDetail() {
      try {
        const infoTypes = ['SubjectDN', 'SubjectCN', 'SerialNumber', 'CertContent', 'ValidFrom', 'ValidTo']
        const apis = infoTypes.map(m => this.cryptoKit.getSignCertInfo(m))
        const certResult = await Promise.all(apis)
        certResult.forEach((m, index) => {
          this.certDetail[infoTypes[index]] = m.result
        })
        // 查询是否已存入印模
        const pngResult = await this.$commonGet('seal', 'getBySealCode', { sealCode: this.certDetail.SerialNumber })
        if (pngResult.code === 200 && pngResult.result) {
          this.isPngExist = true
          this.pngFile = 'data:image/png;base64,' + pngResult.result.imageData
        }
        if (!this.isPngExist) {
          const { result } = await this.cryptoKit.getSealImage('CFCA_JXCC_P11.dll')
          this.pngFile = 'data:image/png;base64,' + result
          // 存入印模图片至后台
          const params = {
            imageData: result,
            sealCode: this.certDetail.SerialNumber,
            sealName: this.certDetail.SubjectCN
          }
          this.$commonPost('seal', 'saveSealImage', params)
        }
      } catch (error) {
        this.$message.error(error)
      }
    },
    showErrorInfo(response) {
      if (response == null) {
        this.$message.error('Extension has been remove!')
      } else if (1 == response.errorcode) {
        // connection error
        this.$message.error(response.result)
      } else {
        // host error
        this.cryptoKit.getLastErrorDesc().then(function (response) {
          alert(response.result)
        })
      }
    },
    browserInfo() {
      const res = {
        name: '',
        version: ''
      }
      let reg
      const userAgent = window.navigator.userAgent

      if ((reg = /edge\/([\d\\.]+)/i.exec(userAgent))) {
        res.name = 'Edge'
        res.version = reg[1]
      } else if ((reg = /edg\/([\d\\.]+)/i.exec(userAgent))) {
        res.name = 'Edge(Chromium)'
        res.version = reg[1]
      } else if (/msie/i.test(userAgent)) {
        res.name = 'Internet Explorer'
        res.version = /msie ([\d\\.]+)/i.exec(userAgent)[1]
      } else if (/Trident/i.test(userAgent)) {
        res.name = 'Internet Explorer'
        res.version = /rv:([\d\\.]+)/i.exec(userAgent)[1]
      } else if (/chrome/i.test(userAgent)) {
        res.name = 'Chrome'
        res.version = /chrome\/([\d\\.]+)/i.exec(userAgent)[1]
      } else if (/safari/i.test(userAgent)) {
        res.name = 'Safari'
        res.version = /version\/([\d\\.]+)/i.exec(userAgent)[1]
      } else if (/firefox/i.test(userAgent)) {
        res.name = 'Firefox'
        res.version = /firefox\/([\d\\.]+)/i.exec(userAgent)[1]
      }
      return res
    },
    openfile(e) {
      this.msg = e
    },
    returnOffset(e) {
      this.$confirm('将在此处进行盖章, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        titleType: 'warning'
      })
        .then(() => {
          this.GetSealOnClick(e)
        })
        .catch(() => {})
    },
    getFileUrl(fileUrl) {
      return `/oaportal/oaCommon/file/download?file=${fileUrl}&token=${this.$store.state.user.token}`
    },
    initData(url, type) {
      this.$nextTick(() => {
        this.url = url
        this.pdfShow = true
        this.$nextTick(() => {
          this.$refs.webOfficeView.initData(this.getFileUrl(this.url), type)
        })
      })
    },
    handleConfirmPass() {
      this.showPassDialog = false
      this.savePersonalSign(this.local)
    },
    savePersonalSign(e) {
      const params = {
        sealPassword: this.sealPassword,
        pageNo: e.page || this.$refs.webOfficeView?.activeName,
        fileUri: this.fileUri,
        fileName: this.fileName,
        sealPerson: this.$store.state.user.sysuser.name,
        sealCode: this.sealCode
      }
      if (this.fileType === '.pdf') {
        params.lx = e.lx ? this.$decimal(e.lx).div(e.width).mul(580).toFixed(6).toString() : e.lx
        params.ly = e.ly ? this.$decimal(e.ly).div(e.height).mul(820).toFixed(6).toString() : e.ly
      } else {
        params.lx = e.lx ? this.$decimal(e.lx).div(e.width).mul(200).toFixed(6).toString() : e.lx
        params.ly = e.ly ? (170 - this.$decimal(e.ly).div(e.height).mul(150)).toFixed(6).toString() : e.ly
      }
      this.$commonPost('seal', 'saveSealFile', params)
        .then(res => {
          if (res.code === 200) {
            this.usePasswordFlag = 0
            this.fileUri = res.result.fileUri
            this.fileName = res.result.fileName
            this.fileType = res.result.fileType
            this.initData(this.fileUri, this.fileType)
            this.signedFile = res.result
          }
        })
        .catch(err => {
          if (err.message === '密码错误！') {
            this.showPassDialog = true
            this.sealPassword = ''
          } else {
            this.initData(this.url, this.fileType)
          }
        })
    },
    GetSealOnClick(e) {
      // 个人签名
      if (this.saveModel.sealSource) {
        // 点击签章
        //this.pdfShow = false
        if (this.usePasswordFlag) {
          this.showPassDialog = true
          this.sealPassword = ''
          this.local = e
          return
        }
        this.savePersonalSign(e)
      } else {
        //Ukey签名
        const params = {
          pageNo: e.page || this.$refs.webOfficeView?.activeName,
          fileUri: this.fileUri,
          fileName: this.fileName,
          sealPerson: this.$store.state.user.sysuser.name,
          lx: e.lx ? (this.$decimal(e.lx).div(e.width).mul(600).toFixed(6) - 50).toString() : e.lx,
          ly: e.ly ? (this.$decimal(e.ly).div(e.height).mul(829).toFixed(6) - 50).toString() : e.ly,
          sealCode: this.certDetail.SerialNumber,
          x509Cert: this.certDetail.CertContent
        }
        if (Number(params.lx) < 0) {
          params.lx = 0
        }
        if (Number(params.ly) < 0) {
          params.ly = 0
        }
        this.$commonPost('seal', 'calculateHash', params).then(res => {
          if (res.code === 200 && res.result) {
            const fileInfo = res.result
            this.doCertSign(fileInfo)
          }
        })
      }
    },
    async doCertSign(fileInfo) {
      this.cryptoKit
        .signHashPKCS7Detached(fileInfo.sealHash, this.algorithm)
        .then(response => {
          const params = {
            tmpFileId: fileInfo.tmpFileId,
            signature: response.result,
            fileUri: this.fileUri,
            fileName: this.fileName
          }
          this.$commonPost('seal', 'synthesizeOuterSignature', params)
            .then(res => {
              if ((res.code === 200, res.result)) {
                this.fileUri = res.result.fileUri
                this.fileName = res.result.fileName
                this.fileType = res.result.fileType
                this.initData(res.result.filePath, res.result.fileType)
                this.signedFile = res.result
              }
            })
            .catch(err => {
              this.initData(this.url, this.fileType)
            })
        })
        .catch(err => {
          this.showErrorInfo(err)
        })
    }
  }
}
</script>
<style lang="scss" scoped></style>
