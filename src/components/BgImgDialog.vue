<template>
  <el-dialog
    title="背景图"
    :visible.sync="dialogVisible"
    width="50%"
    :modal="false"
    class="db-dialog-wrap db-el-dialog"
    :close-on-click-modal="false"
    @closed="$emit('imgUrl', selectImg)"
  >
    <div>
      <el-upload
        ref="uploadDeviceRealImg"
        accept=".jpg,.jpeg,.PNG,.JPG"
        list-type="picture-card"
        :action="actionUrl"
        :limit="returnType ? 1 : 0"
        :on-success="uploadImg"
        :file-list="fileList"
        :on-remove="removeImg"
        :data="fileUploadParam"
        :headers="headers"
        :before-upload="beforeUpload"
        :auto-upload="true"
        :show-file-list="returnType ? true : false"
      >
        <el-button :style="{ display: hideUploadImgBtn && returnType ? 'none' : '' }" type="primary"> 上传图片 </el-button>
      </el-upload>
      <div>
        <el-row :gutter="8" style="margin-top: 8px">
          <el-col
            v-for="img in bgImgList"
            :key="img.name"
            :md="imgType === 'icon' ? 3 : 6"
            :lg="imgType === 'icon' ? 3 : 6"
            :xl="imgType === 'icon' ? 3 : 6"
            style="max-width: 200px"
          >
            <el-image :class="imgType + '-Img'" :src="img.filePath" fit="cover" @click.native="imgSelect(img)" />
            <i class="el-icon-delete" style="margin-left: 45%" @click="deleteImg(img.id)"></i>
          </el-col>
        </el-row>
      </div>
      <div>
        <el-pagination
          :current-page="currentPage"
          :page-sizes="[5, 10, 20, 50]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button class="db-el-button-default" @click="dialogVisible = false"> 取消 </el-button>
      <el-button type="primary" @click="confirm"> 确定 </el-button>
    </div>
  </el-dialog>
</template>
<script>
// import { get } from '@/designModule/js/utils/http'
export default {
  name: 'BgImgDialog',
  props: {
    img: {
      type: Array,
      required: true
    },
    returnType: {
      type: Boolean,
      default: true,
      required: false
    },
    type: {
      type: String,
      default: 'porlet_bg',
      required: false
    },
    imgType: {
      type: String,
      default: 'bg',
      required: false
    }
  },
  data() {
    return {
      currentPage: 1,
      dialogVisible: false,
      hideUploadImgBtn: false,
      bgImgList: [],
      fileList: [],
      imgUrl: '',
      selectImg: {},
      total: 0,
      pageSize: 20,
      pageNum: 1,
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
      if (this.img.length > 0 && this.returnType) {
        if (this.img[0].filePath === '17A发送') this.imgUrl = null
        else this.imgUrl = this.img[0].filePath
      } else {
        this.imgUrl = null
      }
      this.selectImg = this.img[0]
      this.fileList = this.imgUrl
        ? [
            {
              name: '图片',
              url: this.imgUrl
            }
          ]
        : []
      this.hideUploadImgBtn = this.fileList.length !== 0
      this.$commonGet('common', 'getMaterial', {
        businessType: this.type,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      }).then(resp => {
        this.bgImgList = resp.result ? resp.result.rows : []
        this.total = resp.result.total
        // if (!this.returnType) this.$emit('imgList', this.bgImgList)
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
        this.selectImg = response.result
        this.$commonPost('common', 'materialLab', {
          ...response.result,
          businessType: this.type,
          organizationId: this.$store.state.user.buss_organ_id
        }).then(resp => {
          if (!this.returnType) {
            this.$commonGet('common', 'getMaterial', {
              businessType: this.type,
              pageSize: this.pageSize,
              pageNum: this.pageNum
            }).then(resp => {
              this.bgImgList = resp.result ? resp.result.rows : []
              this.total = resp.result.total
              this.imgUrl = null
              this.selectImg = this.img[0]
              this.fileList = []
            })
          }
        })
        if (this.returnType) {
          this.dialogVisible = false
          this.hideUploadImgBtn = true
        }
      }
    },
    removeImg(file, fileList) {
      this.hideUploadImgBtn = fileList.length !== 0
      this.imgUrl = ''
      // if (!this.returnType) this.deleteImg(this.selectImg.id)
      this.selectImg = {}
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
                // businessType: 'portal_page_bg'
                businessType: this.type,
                pageSize: this.pageSize,
                pageNum: this.pageNum
              }).then(resp => {
                this.bgImgList = resp.result ? resp.result.rows : []
                this.total = resp.result.total
                console.log('this.bgImgList', this.bgImgList)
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
    },
    imgSelect(img) {
      this.imgUrl = img.filePath
      this.selectImg = img
      this.dialogVisible = false
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.$commonGet('common', 'getMaterial', {
        businessType: this.type,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      }).then(resp => {
        this.bgImgList = resp.result ? resp.result.rows : []
        this.total = resp.result.total
      })
      // console.log(`每页 ${val} 条`)
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.$commonGet('common', 'getMaterial', {
        businessType: this.type,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      }).then(resp => {
        this.bgImgList = resp.result ? resp.result.rows : []
        this.total = resp.result.total
      })
      // console.log(`当前页: ${val}`)
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-pagination {
  overflow-x: auto;
  overflow-y: hidden;
  text-align: center;
}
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
.icon-Img {
  width: 100px;
  height: 100px;
  cursor: pointer;
}
</style>
