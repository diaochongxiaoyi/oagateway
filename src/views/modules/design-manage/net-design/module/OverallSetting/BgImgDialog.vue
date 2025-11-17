<template>
  <el-dialog
    title="背景图"
    :visible.sync="dialogVisible"
    width="50%"
    :modal="true"
    :modal-append-to-body="false"
    :appen-to-body="true"
    :close-on-click-modal="false"
    class="db-dialog-wrap db-el-dialog"
    @closed="$emit('imgUrl', imgUrl)"
  >
    <div>
      <el-upload
        ref="uploadDeviceRealImg"
        accept=".jpg,.jpeg,.PNG,.JPG"
        list-type="picture-card"
        :action="actionUrl"
        :limit="1"
        :on-success="uploadImg"
        :file-list="fileList"
        :data="fileUploadParam"
        :headers="headers"
        :on-remove="removeImg"
        :before-upload="beforeUpload"
        :auto-upload="true"
      >
        <el-button :style="{ display: hideUploadImgBtn ? 'none' : '' }" type="primary"> 上传背景图 </el-button>
      </el-upload>
      <div>
        <el-row :gutter="8" style="margin-top: 8px">
          <el-col v-for="img in bgImgList" :key="img.name" :md="6" :lg="6" :xl="6" style="max-width: 200px">
            <el-image
              class="bg-img db-el-img"
              :src="img.filePath"
              fit="cover"
              @click.native="
                imgUrl = img.filePath
                dialogVisible = false
              "
            />
            <i class="el-icon-delete" style="margin-left: 45%" @click="deleteImg(img.id)"></i>
          </el-col>
        </el-row>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button class="db-el-button-default" @click="dialogVisible = false"> 取消 </el-button>
      <el-button type="primary" @click="confirm"> 确定 </el-button>
    </div>
  </el-dialog>
</template>
<script>
import { transToblob } from '../../../../../../utils'
// import { get } from '@/designModule/js/utils/http'
export default {
  name: 'bg-img-dialog',
  props: {
    form: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      dialogVisible: false,
      hideUploadImgBtn: false,
      bgImgList: [],
      fileList: [],
      imgUrl: '',
      fileUploadParam: {
        module: 'attachment'
      },
      headers: {
        accessToken: this.$store.state.user.token
      },
      actionUrl: '/oaportal/jxccportal/file/upfile'
    }
  },
  computed: {},
  mounted() {},
  methods: {
    init() {
      this.dialogVisible = true
      this.imgUrl = this.form.bg
      this.fileList = this.imgUrl
        ? [
            {
              name: '背景图',
              url: this.imgUrl
            }
          ]
        : []
      this.hideUploadImgBtn = this.fileList.length !== 0
      this.$commonGet('common', 'getMaterial', {
        businessType: 'portal_page_bg'
      }).then(resp => {
        this.bgImgList = resp.result ? resp.result.rows : []
      })
    },
    async uploadImg(response, file) {
      if (response.code !== 200) {
        this.$message.error(response.msg)
        const idx = this.$refs.uploadDeviceRealImg.uploadFiles.findIndex(item => item.uid === file.uid)
        this.$refs.uploadDeviceRealImg.uploadFiles.splice(idx, 1)
      } else {
        // const blobUrl = await transToblob(response.result.fileUri)
        this.imgUrl = response.result.filePath
        this.$commonPost('common', 'materialLab', {
          ...response.result,
          businessType: 'portal_page_bg',
          organizationId: this.$store.state.user.buss_organ_id
        })
        this.dialogVisible = false
        this.hideUploadImgBtn = true
      }
    },
    removeImg(file, fileList) {
      this.hideUploadImgBtn = fileList.length !== 0
      this.imgUrl = ''
    },
    deleteImg(id) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonDelete('common', 'deleteMaterial', { id: id }).then(resp => {
            if (resp.code === 200) {
              this.$message({
                type: 'success',
                message: '删除成功'
              })
              this.$commonGet('common', 'getMaterial', {
                businessType: 'portal_page_bg'
              }).then(resp => {
                this.bgImgList = resp.result ? resp.result.rows : []
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    beforeUpload(file) {
      if (file.size > 30 * 1024 * 1024) {
        this.$message.error('上传图片大小不能超过 30MB!')
        return false
      }
      return new Promise(resolve => {
        this.$nextTick(() => {
          resolve()
        })
      })
    },
    confirm() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.el-upload-list__item.is-ready,
.el-upload-list__item.is-uploading {
  display: none !important;
}

::v-deep .el-upload-list__item {
  transition: none !important;
}

::v-deep .el-upload--picture-card {
  width: 0;
  height: 0;
  display: table-row;
  line-height: 0;
  background-color: transparent;
}

::v-deep .el-upload-list__item {
  width: 200px;
  height: 150px;
  margin: 0;
}

.bg-img {
  width: 100%;
  height: 100px;
  cursor: pointer;
}
</style>
