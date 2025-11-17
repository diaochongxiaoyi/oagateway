<template>
  <div>
    <card-title title="个人资料" :collapse="false">
      <el-upload
        class="avatar-uploader"
        action=""
        :show-file-list="false"
        :http-request="uploadFileMethod"
        :before-upload="beforeUpload"
        :accept="accept"
      >
        <img v-if="imageUrl" :src="'/' + imageUrl" class="avatar" />
        <i v-else class="el-icon-plus avatar-uploader-icon"></i>
      </el-upload>
      <el-form label-width="100px" label-position="right">
        <el-row :gutter="20">
          <!-- 第一行，每项独占一列 -->
          <el-col v-for="(item, index) in firstFourItems" :key="index" :span="24">
            <el-form-item :label="item.label" prop="fixedContent">
              {{ formData[item.field] }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <!-- 之后的每两项占一行 -->
          <el-col v-for="(item, index) in inputItems" :key="index + 4" :span="12">
            <el-form-item :label="item.label" prop="inputFields">
              <!-- 内部div用于包裹输入框和复选框，并应用flex布局 -->
              <div style="display: flex; align-items: center; justify-content: space-between">
                <el-input
                  v-if="!noedit.includes(item.field)"
                  v-model="formData[item.field]"
                  style="flex: 1; margin-right: 10px"
                  placeholder="请输入内容"
                ></el-input>
                <span v-else>{{ formData[item.field] || '无' }}</span>
                <el-checkbox v-model="checkData[item.field]" :checked="checkData[item.field]">公开</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 特殊处理最后一个输入项：通讯地址 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item :label="'通讯地址:'" prop="address">
              <div style="display: flex; align-items: center">
                <!-- <el-input
                  v-model="formData['address']"
                  type="textarea"
                  placeholder="请输入通讯地址"
                  style="flex: 1; margin-right: 10px"
                  :rows="4"
                ></el-input> -->
                <div style="flex: 1; margin-right: 10px">{{ formData['address'] || '无' }}</div>
                <el-checkbox v-model="checkData['address']" :checked="checkData['address']">公开</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div style="margin: 10px auto; display: flex; justify-content: center">
        <el-button type="primary" @click="save">提交</el-button>
      </div>
    </card-title>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'
import { desDecrypt } from '@/utils/security'
export default {
  name: 'user-inform',
  components: {
    CardTitle
  },
  data() {
    return {
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      imageUrl: '', // 保存上传后的图片URL
      formData: {}, // 用于存储所有输入字段的值
      checkData: {
        outEmail: true,
        email: true,
        telephone: true,
        phone: true,
        fax: true,
        faxExtension: true,
        extensionPhone: true,
        backPhone: true,
        positionalTitlesLevel: true,
        qq: true,
        positionalTitles: true,
        duty: true,
        address: true
      },
      accept: '.jpg,.jpeg,.png,.tiff,.gif',
      noedit: ['email', 'phone', 'telephone', 'positionalTitlesLevel', 'positionalTitles'],
      firstFourItems: [
        { label: '用户姓名:', field: 'name' },
        { label: '所属部门:', field: 'deptName' },
        { label: '用户性别:', field: 'gender' },
        { label: '职位:', field: 'positionName' }
      ],
      inputItems: [
        { label: '内部邮件:', field: 'email' },
        { label: '外部邮件:', field: 'outEmail' },
        { label: '移动电话:', field: 'telephone' },
        { label: '办公电话:', field: 'phone' },
        { label: '传真:', field: 'fax' },
        { label: '传真分机:', field: 'faxExtension' },
        { label: '分机号码:', field: 'extensionPhone' },
        { label: '备用手机:', field: 'backPhone' },
        { label: '职位级别:', field: 'positionalTitlesLevel' },
        { label: 'QQ:', field: 'qq' },
        { label: '职称:', field: 'positionalTitles' },
        { label: '职务:', field: 'duty' }
        // { label: '通讯地址:', field: 'origin', isPublic: false }
      ]
    }
  },
  activated() {
    this.loadData()
  },
  created() {
    // this.inputItems.forEach(i => {
    //   this.checkData[i.field] = true
    // })
    // this.checkData['address'] = true
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData(val) {
      const res = await this.$commonGet('base', 'nameList', { userId: this.$store.getters.userId })
      if (res.code === 200) {
        this.formData = res.result || {}
        // const [arr] =
        //   this.formData.allDeptId &&
        //   this.formData.allDeptId.filter(item => {
        //     return item.isrespposition === '1'
        //   })
        this.formData.name = res.result?.name ?? ''
        this.formData.deptName = res.result?.deptName ?? ''
        this.formData.positionName = res.result?.positionName ?? ''
        this.formData.telephone = res.result.telephone ? desDecrypt(this.thirdSecretKey, res.result.telephone) : ''
        this.formData.phone = res.result.phone ? desDecrypt(this.thirdSecretKey, res.result.phone) : ''
        this.formData.email = res.result.email ? desDecrypt(this.thirdSecretKey, res.result.email) : ''
        this.formData.address = res.result.address ? desDecrypt(this.thirdSecretKey, res.result.address) : ''
        this.formData.gender = this.formData.gender == '2' ? '女' : '男'
        this.formData.positionalTitlesLevel = res.result?.rankConfig?.name ?? null
      }
      const res2 = await this.$commonGet('base', 'getUserInformById', { id: this.$store.getters.userId })
      if (res2.code === 200 && res2.result && res2.result.profileConfig) {
        const profileConfig = res2.result.profileConfig
        const formData = {}
        const checkData = {}
        for (const key in profileConfig) {
          if (profileConfig.hasOwnProperty(key)) {
            const item = profileConfig[key]
            checkData[key] = item.publicFlag
            formData[key] = item.value
          }
        }
        this.formData = { ...formData, ...this.formData }
        this.checkData = { ...this.checkData, ...checkData }
        this.imageUrl = this.formData?.imageUrl ?? ''
      }
    },
    save() {
      const profileConfig = {}
      this.inputItems.forEach(i => {
        profileConfig[i.field] = {
          value: this.formData[i.field],
          publicFlag: this.checkData[i.field]
        }
      })
      profileConfig['address'] = {
        value: this.formData['address'],
        publicFlag: this.checkData['address']
      }
      profileConfig['imageUrl'] = {
        value: this.imageUrl,
        publicFlag: true
      }
      console.log('this.saveData', profileConfig)
      this.$commonPost('base', 'saveOrUpdateUserId', { profileConfig: profileConfig }).then(res => {
        if (res.code == 200) {
          console.log(res)
          this.$message.success('保存成功')
        }
      })
    },
    beforeUpload(file) {
      if (file.size > 1024 * 1024 * 50) {
        this.$message.error('上传图片大小不能超过 50MB!')
        return false
      }
      const fileNameArr = file.name.split('.')
      const type = file.name && fileNameArr[fileNameArr.length - 1]
      const valideFileType = file.type && this.accept.indexOf(type) >= 0
      if (this.accept !== '*' && !valideFileType) {
        this.$message.error(`不支持上传${type}类型的文件`)
        return false
      }
    },
    // 文件上传
    async uploadFileMethod(param) {
      this.loading = true
      const fileObject = param.file
      const fileData = new FormData()
      fileData.append('file', fileObject)
      try {
        const apiModule = this.isNotice ? 'announce' : 'common'
        const res = await this.$commonPost(apiModule, 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
        if (res.code === 200) {
          this.loading = false
          console.log(res)
          this.imageUrl = res.result.fileUri
          // this.$emit('updateFileData', this.imageUrl)
        }
      } catch (error) {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.online {
  color: #1890ff;
}
.arrow {
  cursor: pointer;
}

.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 72px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
}
.item-title {
  color: #1890ff;
  &:hover {
    cursor: pointer;
  }
}
.avatar-uploader {
  display: flex;
  justify-content: center;
  ::v-deep.el-upload {
    border: 1px dashed #0b0b0b;
    border-radius: 50%;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    &:hover {
      border-color: #409eff;
    }
  }
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}
.avatar {
  width: 100px;
  height: 100px;
  display: block;
  border-radius: 50%;
  object-fit: cover; /* 保持图片宽高比并填充到圆形中 */
  cursor: pointer;
}
</style>
