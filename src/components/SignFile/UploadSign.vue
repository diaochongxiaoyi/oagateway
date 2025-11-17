<template>
  <el-dialog
    v-if="visible"
    :title="title"
    :close-on-click-modal="false"
    :visible.sync="visible"
    width="1000px"
    append-to-body
    @close="visible = false"
  >
    <tr-block-form ref="sign-form" :data="form" :columns="2" :span-size="2" :form-items="models" :list-types="listTypes">
      <template #usePasswordFlag>
        <el-radio-group v-model="form.usePasswordFlag" @change="changePasswordFlag">
          <el-radio :label="0">不需要验证</el-radio>
          <el-radio :label="1">需要验证</el-radio>
        </el-radio-group>
      </template>
      <template #uploadImg>
        <accessory-sign v-model="form.uploadImg" :limit="1" show-upload title="" :image-size="2" @updateFileData="setFile" />
      </template>
      <template #writeSign>
        <div style="width: 400px; height: 150px; background-color: #ffffff" @click="signreVisible = true">
          <el-image
            :src="form.writeSign"
            style="width: 300px; height: 150px; display: flex; align-items: center; justify-content: center; color: #999"
          >
            <div slot="error">点击签名</div>
          </el-image>
        </div>
      </template>
    </tr-block-form>
    <el-dialog title="手写签名" :visible.sync="signreVisible" width="700px" append-to-body>
      <write-sign @setsignin="setsignre" />
    </el-dialog>
    <template slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">确认</el-button>
    </template>
  </el-dialog>
</template>

<script>
import AccessorySign from './AccessorySign'
import { fileToBase64, base64toBlob } from '@/utils/index.js'
import WriteSign from './WriteSign'
import * as dayjs from 'dayjs'
import { desDecrypt } from '@/utils/security'
export default {
  name: 'UploadSign',
  components: { AccessorySign, WriteSign },
  data() {
    return {
      signreVisible: false,
      title: '录入个人签名',
      isEdit: false,
      visible: false,
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      showOriginPassword: false,
      models: [
        {
          prop: 'sealName',
          label: '印章名称',
          bind: {
            placeholder: '请输入印章名称',
            clearable: true,
            maxlength: 32,
            minlength: 0
          },
          rules: [{ required: true, message: '印章名称不能为空' }]
        },
        {
          prop: 'identificationType',
          label: '证件类型',
          type: 'select',
          listTypeName: 'identificationType',
          bind: {
            clearable: true
          }
        },
        {
          prop: 'identificationNo',
          label: '证件号码',
          rules: [{ required: true, message: '证件号码不能为空' }],
          bind: {
            placeholder: '请输入证件号码',
            clearable: true,
            maxlength: 32,
            minlength: 0,
            readonly: true
          }
        },
        {
          prop: 'uploadType',
          label: '录入方式',
          type: 'select',
          listTypeName: 'uploadType',
          bind: {
            clearable: true
          }
        },
        {
          prop: 'uploadImg',
          label: '上传图片',
          slotName: 'uploadImg',
          show: () => this.form.uploadType === '0',
          span: 4
        },
        {
          prop: 'writeSign',
          label: '手写签名',
          slotName: 'writeSign',
          show: () => this.form.uploadType === '1',
          span: 4
        },
        {
          prop: 'usePasswordFlag',
          label: '密码机制',
          slotName: 'usePasswordFlag',
          span: 4
        },
        {
          prop: 'sealOriginPassword',
          label: '原密码',
          show: () => this.showOriginPassword,
          bind: {
            placeholder: '请输入密码',
            clearable: true,
            maxlength: 32,
            minlength: 0,
            showPassword: true
          },
          rules: [{ required: true, message: '密码不能为空', trigger: 'blur' }],
          sapn: 4
        },
        {
          prop: 'sealPassword',
          label: '密码',
          show: () => this.form.usePasswordFlag === 1,
          bind: {
            placeholder: '请输入密码',
            clearable: true,
            maxlength: 32,
            minlength: 0,
            showPassword: true
          },
          rules: [{ required: true, message: '密码不能为空', trigger: 'blur' }]
        },
        {
          prop: 'sealPasswordCopy',
          label: '确认密码',
          show: () => this.form.usePasswordFlag === 1,
          bind: {
            placeholder: '请输入密码',
            clearable: true,
            maxlength: 32,
            minlength: 0,
            showPassword: true
          }
        }
      ],
      form: {},
      listTypes: {
        identificationType: [
          {
            label: '居民身份证',
            value: 0
          }
        ],
        uploadType: [
          {
            label: '上传图片',
            value: '0'
          },
          {
            label: '手写签名',
            value: '1'
          }
        ]
      }
    }
  },
  created() {
    this.getIdNumber()
  },
  methods: {
    changePasswordFlag(e) {
      this.form.sealPassword = null
    },
    getIdNumber() {
      const params = {
        userIds: [this.$store.getters.userId]
      }
      this.$commonGet('address', 'getUserInfoForData', params).then(res => {
        if (res.result && res.result.records.length) {
          this.identificationNo = desDecrypt(this.thirdSecretKey, res.result.records[0].identityCard) || ''
        }
      })
    },
    setsignre(img) {
      this.form.writeSign = img
      this.form.imageData = img.slice(22)
      this.signreVisible = false
    },
    show(type, personalSign) {
      this.visible = true
      this.showOriginPassword = false
      this.type = type
      if (type === 'edit') {
        this.title = '编辑'
        this.form = {
          sealPassword: '',
          identificationType: 0,
          uploadType: '0',
          writeSign: '',
          id: personalSign.id,
          sealName: personalSign.sealName,
          identificationNo: personalSign.identificationNo,
          sealCode: personalSign.sealCode,
          userName: personalSign.userName,
          usePasswordFlag: Number(personalSign.usePasswordFlag),
          imageData: personalSign.imageData
        }
        if (personalSign.usePasswordFlag === '1') {
          this.showOriginPassword = true
        }
        const img = 'data:image/png;base64,' + personalSign.imageData
        this.form.uploadImg = []
        this.form.uploadImg.push(img)
      } else {
        this.form = {
          sealPassword: '',
          identificationType: 0,
          uploadType: '0',
          writeSign: '',
          identificationNo: this.identificationNo,
          sealCode: this.$store.state.user.sysuser.username + '_' + dayjs(new Date()).format('YYYYMMDDHHmmss'),
          userName: this.$store.state.user.sysuser.name,
          usePasswordFlag: 0
        }
      }
    },
    async setFile(val) {
      fileToBase64(val.file).then(res => {
        this.form.imageData = res
      })
    },
    async handleSave() {
      this.$refs['sign-form'].$refs['tr-block-form'].validate(valid => {
        if (this.form.usePasswordFlag && this.form.sealPassword !== this.form.sealPasswordCopy) {
          this.$message.error('两次密码输入不一致')
          return
        }
        const param = {
          ...this.form
        }
        if (this.type === 'edit') {
          const temp = this.form.sealPassword
          param.sealNewPassword = temp
          param.sealPassword = param.sealOriginPassword
        }
        const method = this.form.id ? 'updatePersonalSeal' : 'savePersonalSeal'
        this.$commonPost('seal', method, param).then(res => {
          if (res.code === 200) {
            this.visible = false
            this.$emit('success')
          } else {
            this.$message.error(res.message)
          }
        })
      })
    }
  }
}
</script>

<style scoped lang="scss">
.el-radio-group {
  padding: 7px;
  display: flex;
}
</style>
