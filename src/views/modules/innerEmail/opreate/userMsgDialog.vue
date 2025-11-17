<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog title="用户信息" :visible.sync="dialogVisible" width="50%" :before-close="handleClose">
      <card-title title="基础信息">
        <div class="imgtitle">
          <div class="itemImg">
            <img v-if="imageUrl" :src="'/' + imageUrl" class="avatar" />
            <div v-else class="imgBox">
              {{ (userMsgDetail.name && userMsgDetail.name.substring(0, 1)) || '无' }}
            </div>
          </div>
        </div>
        <div v-for="(item, index) in baseMsgLabel" :key="index" style="margin-top: 10px">
          {{ item.label }}：{{ userMsgDetail[item.value] || '--' }}
        </div>
      </card-title>
      <card-title title="联系信息">
        <el-row :gutter="20">
          <el-col v-for="item in contactMsgLabel" :key="item.label" style="margin-top: 10px" :span="12"
            >{{ item.label }}：{{ userMsgDetail[item.value] || '--' }}</el-col
          >
        </el-row>
      </card-title>
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleClose">关 闭</el-button>
        <!-- <el-button type="primary" @click="submitForm">发消息</el-button> -->
      </div>
    </el-dialog>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'
import { desDecrypt } from '@/utils/security'
export default {
  name: 'user-msg-dialog',
  components: {
    CardTitle
  },
  props: {
    userid: {
      type: [Number, String],
      default: ''
    }
  },
  data() {
    return {
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      imageUrl: '',
      dialogVisible: false,
      rules: [],
      userMsgDetail: {},
      form: {},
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
      baseMsgLabel: [
        { label: '用户姓名', value: 'name' },
        { label: '所属部门', value: 'deptName' },
        { label: '用户性别', value: 'gender' },
        { label: '职位', value: 'positionName' }
      ],
      contactMsgLabel: [
        { label: '内部邮件:', value: 'email' },
        { label: '外部邮件:', value: 'outEmail' },
        { label: '移动电话:', value: 'telephone' },
        { label: '传真:', value: 'fax' },
        { label: '办公电话:', value: 'phone' },
        { label: '传真分机:', value: 'faxExtension' },
        { label: '分机号码:', value: 'extensionPhone' },
        { label: '备用手机:', value: 'backPhone' },
        { label: '职位级别:', value: 'positionalTitlesLevel' },
        { label: 'QQ:', value: 'qq' },
        { label: '职称:', value: 'positionalTitles' },
        { label: '职务:', value: 'duty' },
        { label: '通讯地址:', value: 'address' }
      ]
    }
  },
  watch: {
    dialogVisible(val) {
      if (val) {
        this.queryById()
      } else {
        this.imageUrl = ''
        this.userMsgDetail = {}
        this.checkData = {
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
        }
      }
    }
  },

  methods: {
    async queryById() {
      const res = await this.$commonGet('base', 'nameList', { userId: this.userid })
      if (res.code === 200) {
        this.userMsgDetail = res.result || {}
        this.userMsgDetail.telephone = res.result.telephone ? desDecrypt(this.thirdSecretKey, res.result.telephone) : ''
        this.userMsgDetail.phone = res.result.phone ? desDecrypt(this.thirdSecretKey, res.result.phone) : ''
        this.userMsgDetail.email = res.result.email ? desDecrypt(this.thirdSecretKey, res.result.email) : ''
        this.userMsgDetail.address = res.result.address ? desDecrypt(this.thirdSecretKey, res.result.address) : ''
        this.userMsgDetail.gender = this.userMsgDetail.gender == '2' ? '女' : '男'
        this.userMsgDetail.positionalTitlesLevel = res.result?.rankConfig?.name ?? null
      }
      const res2 = await this.$commonGet('base', 'getUserInformById', { id: this.userid })
      if (res2.code === 200 && res2.result && res2.result.profileConfig) {
        const profileConfig = res2.result.profileConfig
        const userMsgDetail = {}
        const checkData = {}
        for (const key in profileConfig) {
          if (profileConfig.hasOwnProperty(key)) {
            const item = profileConfig[key]
            checkData[key] = item.publicFlag
            if (checkData[key] === true) {
              userMsgDetail[key] = item.value
            } else {
              userMsgDetail[key] = '******'
            }
          }
        }
        this.userMsgDetail = { ...this.userMsgDetail, ...userMsgDetail }
        this.checkData = { ...this.checkData, ...checkData }
        this.imageUrl = this.userMsgDetail?.imageUrl ?? ''
      }
    },
    submitForm() {
      this.dialogVisible = false
    },
    showDialog() {
      this.dialogVisible = true
    },
    handleClose() {
      this.dialogVisible = false
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-dialog__body {
  padding-top: 0;
}
.imgtitle {
  width: 100%;
  display: flex;
  justify-content: center;
}
.itemImg {
  .avatar {
    width: 60px;
    height: 60px;
    display: block;
    border-radius: 50%;
    object-fit: cover; /* 保持图片宽高比并填充到圆形中 */
    cursor: pointer;
  }
  .imgBox {
    width: 60px;
    height: 60px;
    line-height: 60px;
    text-align: center;
    border-radius: 50%;
    background-color: #0094ff;
    color: white;
    font-size: 24px;
    margin-right: 10px;
  }
}
.itemInfo {
  width: 100%;
  .infoName {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .nameBox {
      font-size: 14px;
      color: #333333;
    }
    .file {
      font-size: 12px;
    }
  }
  .infoTitle {
    font-size: 12px;
    &.noread {
      font-weight: 900;
      color: #aaaaaa;
    }
    &.read {
      color: #333333;
    }
  }
  .infoContent {
    font-size: 12px;
    &.noread {
      font-weight: 900;
      color: #aaaaaa;
    }
    &.read {
      color: #333333;
    }
  }
}
</style>
