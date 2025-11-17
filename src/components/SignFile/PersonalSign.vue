<template>
  <el-dialog
    v-if="visible"
    :title="title"
    :close-on-click-modal="false"
    :visible.sync="visible"
    width="600px"
    append-to-body
    @close="visible = false"
  >
    <div>
      <div v-if="!hasPersonalSign" class="personal-sign">
        <span>您还没有维护电子签名,点击添加</span>
        <br />
        <el-button type="primary" @click="uploadSign">上传或录入签名图片</el-button>
      </div>
      <div v-else class="personal-sign">
        <div v-for="(personalSign, index) in personalSignList" :key="personalSign.sealCode" class="personal-sign-item">
          <el-radio v-model="personalSignIndex" :label="index">
            <el-image :src="'data:image/png;base64,' + personalSign.imageData" class="signImage"></el-image>
          </el-radio>
          <el-button type="text" @click="updatePersonalSign(personalSign)">编辑</el-button>
          <el-button type="text" @click="deletePersonalSign(personalSign)">删除</el-button>
        </div>
      </div>
    </div>
    <br />
    <upload-sign ref="uploadSign" @success="getWriteSign"></upload-sign>
    <template slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">确认</el-button>
    </template>
  </el-dialog>
</template>

<script>
import UploadSign from './UploadSign.vue'
export default {
  name: 'PersonalSign',
  components: { UploadSign },
  data() {
    return {
      visible: false,
      hasPersonalSign: false,
      personalSignList: [],
      personalSignIndex: 0,
      title: '电子签名'
    }
  },
  mounted() {},
  methods: {
    show() {
      this.visible = true
      this.getWriteSign()
    },
    getWriteSign() {
      // 查询是否右个人签名
      this.$commonGet('seal', 'listCurrentUserSealInfo').then(res => {
        if (res.code === 200 && res.result.length) {
          this.hasPersonalSign = true
          this.personalSignList = res.result
        } else {
          this.hasPersonalSign = false
        }
      })
    },
    // 录入个人签名
    uploadSign() {
      this.$refs.uploadSign.show()
    },
    handleSave() {
      const signInfo = this.personalSignList[this.personalSignIndex]
      this.$emit('confirm', signInfo)
      this.visible = false
    },
    updatePersonalSign(personalSign) {
      this.$refs.uploadSign.show('edit', personalSign)
    },
    deletePersonalSign(personalSign) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('seal', 'deleteById', { id: personalSign.id }).then(res => {
          if (res.success) {
            this.$message.success('操作成功')
            this.getWriteSign()
          } else {
            this.$message.error(res.message)
          }
        })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.personal-sign {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}
.personal-sign-item {
  display: flex;
  flex-direction: row;
  width: 500px;
}
.signImage {
  margin: 10px;
  width: 300px;
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  border: 1px solid #d2d2d2;
  box-sizing: border-box;
}
::v-deep .el-radio__input {
  display: flex;
  align-items: center;
}
::v-deep .el-radio {
  display: flex;
}
</style>
