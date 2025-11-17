<template>
  <div>
    <el-form>
      <el-col v-if="showUpload" :span="24">
        <el-form-item :label-width="title ? '80' : '0'" :label="title" :required="required">
          <div style="display: flex; gap: 30px; padding-left: 7px">
            <el-upload
              ref="upload"
              class="upload-demo"
              action=""
              :before-upload="beforeUpload"
              :show-file-list="false"
              :limit="limit"
              :http-request="uploadFileMethod"
              :accept="accept !== '.' ? accept : null"
              :file-list="uploadFiles"
              multiple
              :drag="ifDrag"
            >
              <div v-if="ifDrag">
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
                <div v-if="tips" slot="tip" class="el-upload__tip" style="color: #999999; font-size: 12px; display: block">
                  支持{{ accept == '.' ? (noAccept ? `,${noAccept}所有类型` : '所有类型') : accept }} ，{{
                    ifAcceptImage() ? `且大小不超过${fileSize}M ` : null
                  }}
                </div>
              </div>
              <div v-else>
                <el-button
                  type="primary"
                  icon="el-icon-upload"
                  :disabled="uploadFiles.length >= limit"
                  :loading="loading"
                  style="min-width: 84px"
                  >上传文件</el-button
                >
                <div v-if="tips" slot="tip" class="el-upload__tip" style="color: #999999; font-size: 12px; display: inline">
                  支持{{ accept == '.' ? (noAccept ? `除${noAccept}所有类型` : '所有类型') : accept }} ，{{
                    ifAcceptImage() ? `且大小不超过${fileSize}M ` : null
                  }}
                </div>
              </div>
            </el-upload>
          </div>
        </el-form-item>
      </el-col>
      <el-col v-if="showProgress" :span="24">
        <div style="display: flex">
          <div style="width: 350px; margin-left: 90px">
            <el-progress :percentage="percentage"></el-progress>
          </div>
          <el-button type="text" style="margin-top: -5px; color: #f56c6c" @click="handleCancelUpload">取消</el-button>
        </div>
      </el-col>

      <el-col v-if="uploadFiles && uploadFiles.length > 0" :span="24">
        <el-form-item label="">
          <div v-if="uploadFiles && uploadFiles.length > 0">附件列表</div>
          <div v-if="uploadFiles && uploadFiles.length > 0" class="upload-file-list">
            <div v-for="(item, index) in uploadFiles" :key="index" class="upload-file-item">
              <template v-if="imageShow2">
                <!--上传图片展示-->
                <el-image
                  v-if="item.fileType.indexOf('jpeg') > -1 || item.fileType.indexOf('jpg') > -1 || item.fileType.indexOf('png') > -1"
                  fit="cover"
                  :src="'/' + item.fileUri"
                  alt=""
                  class="upload-img"
                />
                <!--上传文件缩略图展示-->
                <img v-else-if="item.fileType.indexOf('pdf') > -1" src="@/icons/pdf.png" alt="" class="upload-img" />
                <img v-else-if="item.fileType.indexOf('rar') > -1" src="@/icons/rar.webp" alt="" class="upload-img" />
                <img v-else-if="item.fileType.indexOf('dwg') > -1" src="@/icons/dwg.png" alt="" class="upload-img" />
                <img
                  v-else-if="item.fileType.indexOf('xlsx') > -1 || item.fileType.indexOf('xls') > -1"
                  src="@/icons/xlsx.webp"
                  alt=""
                  class="upload-img"
                />
                <img v-else-if="item.fileType.indexOf('zip') > -1" src="@/icons/zip.webp" alt="" class="upload-img" />
                <img v-else-if="item.fileType.indexOf('txt') > -1" src="@/icons/TET.png" alt="" class="upload-img" />
                <img v-else-if="item.fileType.indexOf('csv') > -1" src="@/icons/CSV.png" alt="" class="upload-img" />
                <img
                  v-else-if="item.fileType.indexOf('doc') > -1 || item.fileType.indexOf('docx') > -1"
                  src="@/icons/word.webp"
                  alt=""
                  class="upload-img"
                />
                <img
                  v-else-if="item.fileType.indexOf('ppt') > -1 || item.fileType.indexOf('pptx') > -1"
                  src="@/icons/PPT.png"
                  alt=""
                  class="upload-img"
                />
                <img
                  v-else-if="item.fileType.indexOf('mp4') > -1 || item.fileType.indexOf('avi') > -1 || item.fileType.indexOf('wmv') > -1"
                  src="@/icons/VIDEO.png"
                  alt=""
                  class="upload-img"
                />
                <img v-else src="@/assets/images/icon_file.png" alt="" class="upload-img" />
              </template>

              <div style="flex: 1; overflow: hidden">
                <div class="item-head">
                  <i v-if="!imageShow2" class="el-icon-paperclip" style="color: #409eff"></i>
                  <div
                    :style="[
                      { '--previewColor': isPreviewAble(item) ? '#409eff' : '#000' },
                      { '--previewCursor': isPreviewAble(item) ? 'pointer' : 'unset' }
                    ]"
                    class="item-name"
                    :title="item.fileName || item.name"
                    @click="
                      () => {
                        if (isPreviewAble(item)) previewFile(item)
                      }
                    "
                  >
                    {{ item.fileName || item.name }}
                  </div>
                  <div>
                    <span v-if="item.fileSize" class="item-size">({{ formatSize(item.fileSize) }})</span>
                    <!-- <span class="item-status">上传完成</span> -->
                  </div>
                  <div>
                    <div v-if="isShowInContentType(item.fileType)" style="margin-left: 16px">
                      <el-checkbox
                        v-model="showInContentId"
                        :true-label="item.filePath"
                        :false-label="null"
                        @change="handleShowInContentCheckbox(item)"
                      >
                        在正文中显示
                      </el-checkbox>
                    </div>
                  </div>
                  <div class="btn-flex">
                    <!-- <div v-if="isPreviewAble(item)" class="item-btn" @click="() => previewFile(item)">打开</div> -->
                    <a class="item-btn" @click="downloadFile(item)">下载</a>
                    <a v-if="showUpload" class="item-btn" @click="deleteFile(index, item)">删除</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-if="uploadFiles && uploadFiles.length === 0 && !showUpload">暂无数据</div>
        </el-form-item>
      </el-col>
    </el-form>
    <el-dialog
      v-if="dialogVisible"
      title="预览"
      style="margin-top: 0 !important"
      :modal="false"
      :visible.sync="dialogVisible"
      width="98vw"
      class="dialogPreview"
      :close-on-click-modal="false"
    >
      <div style="height: 98vh; overflow: auto">
        <wps-office v-if="previewFileData && documentType === 'wps'" :url="previewFileData.url"></wps-office>
        <tr-only-office
          v-if="previewFileData && documentType !== 'wps'"
          :doc-api-url="previewFileData.api"
          :config="previewFileData.config"
        ></tr-only-office>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import { documentType } from '@/settings'
import WpsOffice from '@/components/wps/WpsOffice'
import SparkMD5 from 'spark-md5'
export default {
  name: 'BaseBigSizeUploadNew',
  components: { WpsOffice },
  props: {
    required: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '附件：'
    },
    accept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx,.dwg,.rar,.zip,.ppts,.pptx,.txt,.csv,.mp4,.avi,.wmv,.rtf'
    },
    noAccept: {
      type: String,
      default: ''
    },
    accept2: {
      type: String,
      default: '.doc,.docx,xlsx,pdf,xls'
    },
    noAccept2: {
      type: String,
      default: ''
    },
    showAccept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx'
    },
    acceptImage: {
      type: Array,
      default: () => ['image/jpeg', 'image/png']
    },
    tips: {
      type: Boolean,
      default: true
    },
    tips2: {
      type: Boolean,
      default: true
    },
    imageShow: {
      type: Boolean,
      default: false
    },
    imageShow2: {
      type: Boolean,
      default: false
    },
    save: {
      type: Boolean,
      default: false
    },
    fileList: {
      type: Array,
      default: () => []
    },
    fileList2: {
      type: Array,
      default: () => []
    },
    limit: {
      type: Number,
      default: 100
    },
    limit2: {
      type: Number,
      default: 1
    },
    imageSize: {
      type: Number,
      default: 50
    },
    fileSize: {
      type: Number,
      default: 200
    },
    imageSize2: {
      type: Number,
      default: 50
    },
    fileSize2: {
      type: Number,
      default: 200
    },
    doDel: {
      type: Boolean,
      default: false
    },
    value: {
      type: [Object, Array],
      default: () => []
    },
    value2: {
      type: [Object, Array],
      default: () => []
    },
    showUpload: {
      type: Boolean,
      default: true
    },
    // 是否为通知公告
    isNotice: {
      type: Boolean,
      default: false
    },
    // 是否为通知公告
    isKnowledge: {
      type: Boolean,
      default: false
    },
    ifShowAccept2: {
      type: Boolean,
      false: false
    },
    ifDrag: {
      type: Boolean,
      false: false
    },
    // 是否展示即发即显示按钮
    showDisplayBtn: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      cancelUploadFlag: false,
      showInContentId: null,
      showProgress: false,
      jfjx: ['.doc', '.docx', '.xlsx', '.pdf', '.xls', '.ppt', '.pptx', '.txt', '.rtf', '.jpg', '.jpeg', '.png', '.bmp'],
      percentage: 0,
      // 上传文件列表
      documentType,
      uploadFiles: this.fileList || [],
      uploadFiles2: this.fileList2 || [],
      loading: false,
      loading2: false,
      dialogVisible: false,
      previewFileData: {
        api: '',
        config: {}
      },
      config: {},
      dialogHeight: {
        height: document.body.clientHeight - 70 + 'px'
      }
    }
  },
  watch: {
    fileList(value) {
      this.uploadFiles = value || []
    },
    fileList2: {
      handler: function (value, oldValue) {
        this.uploadFiles2 = value || []
        // 只有初次有值时才赋值
        if (!oldValue || oldValue.length === 0) {
          if (value && value.length > 0) {
            this.showInContentId = value[0].filePath
          } else {
            this.showInContentId = null
          }
        }
      },
      immediate: true
    },
    value: {
      handler: function (val) {
        this.uploadFiles = val || []
      },
      immediate: true
    }
  },
  methods: {
    isShowInContentType(fileType) {
      return this.jfjx.includes(fileType)
    },
    // ...existing code...
    handleShowInContentCheckbox(item) {
      this.$emit('updateFileData2', [item])
    },
    handleCancelUpload() {
      this.$confirm('确定要取消当前上传吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.showProgress = false
          this.cancelUploadFlag = true
          this.percentage = 0
        })
        .catch(() => {
          // 用户点了取消，不做处理
        })
    },
    isPreviewAble(item) {
      // 通知公告不支持预览
      if (this.isNotice) {
        return false
      }
      const fileType = item.fileType
      return (
        fileType.indexOf('pdf') > -1 ||
        fileType.indexOf('xls') > -1 ||
        fileType.indexOf('xlsx') > -1 ||
        fileType.indexOf('doc') > -1 ||
        fileType.indexOf('docx') > -1 ||
        fileType.indexOf('ppt') > -1 ||
        fileType.indexOf('pptx') > -1 ||
        fileType.indexOf('png') > -1 ||
        fileType.indexOf('jpg') > -1 ||
        fileType.indexOf('bmp') > -1 ||
        fileType.indexOf('gif') > -1 ||
        fileType.indexOf('zip') > -1 ||
        fileType.indexOf('rar') > -1 ||
        fileType.indexOf('html') > -1
      )
    },
    ifAcceptImage() {
      if (this.accept == '.') {
        if (
          this.noAccept == '' ||
          this.noAccept.indexOf('jpg') < 0 ||
          this.noAccept.indexOf('png') < 0 ||
          this.noAccept.indexOf('gif') < 0 ||
          this.noAccept.indexOf('jpeg') < 0
        ) {
          return true
        } else return false
      } else {
        if (
          this.accept.indexOf('jpg') > -1 ||
          this.accept.indexOf('png') > -1 ||
          this.accept.indexOf('gif') > -1 ||
          this.accept.indexOf('jpeg') > -1
        ) {
          return true
        } else return false
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    // 文件上传格式校验
    beforeUpload(file) {
      // console.log(file)
      if (this.acceptImage.includes(file.type)) {
        if (file.size > 1024 * 1024 * this.imageSize) {
          this.$message.warning(`上传图片大小不能超过${this.imageSize}MB!`)
          return false
        }
      }
      if (file.size > 1024 * 1024 * this.fileSize) {
        this.$message.warning(`上传文件大小不能超过${this.fileSize}MB!`)
        return false
      }
      if (this.uploadFiles && this.uploadFiles.length >= this.limit) {
        this.$message.warning(`文件上传数量不能超过${this.limit}个!`)
        return false
      }
      const type = file.name && file.name.replace(/.+\./, '')
      if (this.accept != '.') {
        const validateFileType = this.accept.indexOf(type.toLowerCase()) > -1
        if (!validateFileType) {
          this.$message.warning('文件类型不支持!')
          return false
        }
      }
      //accept为所有时noAccept生效
      if (this.accept == '.' && this.noAccept) {
        const validateFileType = this.noAccept.indexOf(type.toLowerCase()) > -1
        if (validateFileType) {
          this.$message.warning('文件类型不支持!')
          return false
        }
      }
      // 增加文件名长度限制
      const MAX_FILENAME_LENGTH = 64
      if (file.name && file.name.length > MAX_FILENAME_LENGTH) {
        this.$message.warning('文件名长度超出64个字符!')
        return false
      }
    },
    beforeUpload2(file) {
      if (file.size > 1024 * 1024 * this.fileSize) {
        this.$message.warning(`上传文件大小不能超过${this.fileSize}MB!`)
        return false
      }
      if (this.uploadFiles2 && this.uploadFiles2.length >= this.limit2) {
        this.$message.warning(`即发即显文件上传数量不能超过${this.limit2}个!`)
        return false
      }
      const type = file.name && file.name.replace(/.+\./, '')
      if (this.accept2 != '.') {
        const validateFileType = this.accept2.indexOf(type.toLowerCase()) > -1
        if (!validateFileType) {
          this.$message.warning('文件类型不支持!')
          return false
        }
      }
      if (this.accept2 == '.' && this.noAccept2) {
        const validateFileType = this.noAccept2.indexOf(type.toLowerCase()) > -1
        if (validateFileType) {
          this.$message.warning('文件类型不支持!')
          return false
        }
      }
    },
    // 文件上传
    async uploadFileMethod(param) {
      if (param.file.size > 1024 * 1024 * 20) {
        // 计算文件的 MD5 值
        const { md5 } = await this.computeMD5(param.file)
        // 调用分片上传的方法
        await this.uploadFileChunk(param, md5, 1)
      } else {
        // 小文件直接上传
        this.loading = true
        const fileObject = param.file
        const fileData = new FormData()
        fileData.append('file', fileObject)
        try {
          const apiModule = this.isNotice ? 'announce' : 'common'
          const res = await this.$commonPost(apiModule, 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
          if (res.code === 200) {
            this.loading = false
            if (!this.uploadFiles) {
              this.uploadFiles = []
            }
            this.uploadFiles.push(res.result)
            this.$emit('updateFileData', this.uploadFiles)
          }
        } catch (error) {
          this.loading = false
          // console.log(error);
        }
      }
    },
    async uploadFileMethod2(param) {
      if (param.file.size > 1024 * 1024 * 20) {
        // 计算文件的 MD5 值
        const { md5 } = await this.computeMD5(param.file)
        // 调用分片上传的方法
        await this.uploadFileChunk(param, md5, 2)
      } else {
        // 小文件直接上传
        console.log(param)
        this.loading2 = true
        const fileObject = param.file
        const fileData = new FormData()
        fileData.append('file', fileObject)
        try {
          const apiModule = this.isNotice ? 'announce' : 'common'
          const res = await this.$commonPost(apiModule, 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
          if (res.code === 200) {
            this.loading2 = false
            if (!this.uploadFiles2) {
              this.uploadFiles2 = []
            }
            this.uploadFiles2.push(res.result)
            this.$emit('updateFileData2', this.uploadFiles2)
          }
        } catch (error) {
          this.loading2 = false
          // console.log(error)
        }
      }
    },
    async computeMD5(file) {
      this.showProgress = true
      const fileReader = new FileReader()
      const time = new Date().getTime()
      const blobSlice = File.prototype.slice || File.prototype.mozSlice || File.prototype.webkitSlice
      let currentChunk = 0
      const chunkSize = 8 * 1024 * 1024
      const chunks = Math.ceil(file.size / chunkSize)
      const spark = new SparkMD5.ArrayBuffer()
      // file.pause()
      loadNext()

      return new Promise((resolve, reject) => {
        fileReader.onload = e => {
          spark.append(e.target.result)
          if (currentChunk < chunks) {
            currentChunk++
            loadNext()
          } else {
            const md5 = spark.end()
            resolve({ md5, file })
            console.log(
              `MD5计算完毕：${file.name} \nMD5：${md5} \n分片：${chunks} 大小:${file.size} 用时：${new Date().getTime() - time} ms`
            )
          }
        }

        fileReader.onerror = function () {
          this.error(`文件${file.name}读取出错，请检查该文件`)
          file.cancel()
          reject()
        }
      })

      function loadNext() {
        const start = currentChunk * chunkSize
        const end = start + chunkSize >= file.size ? file.size : start + chunkSize
        fileReader.readAsArrayBuffer(blobSlice.call(file, start, end))
      }
    },
    async uploadFileChunk(param, md5, flag) {
      this.cancelUploadFlag = false // 每次上传前重置
      const file = param.file
      const chunkSize = 8 * 1024 * 1024
      const totalChunks = Math.ceil(file.size / chunkSize)
      const fileName = file.name
      for (let i = 0; i < totalChunks; i = i + 2) {
        if (this.cancelUploadFlag) break
        await this.test(i, chunkSize, file, totalChunks, fileName, md5, flag)
        if (i + 1 === totalChunks) break
        if (this.cancelUploadFlag) break
        await this.test(i + 1, chunkSize, file, totalChunks, fileName, md5, flag)
        this.percentage = Math.round(((i + 1) / totalChunks) * 100)
      }
    },
    // async uploadFileChunk(param, md5, flag) {
    //   const file = param.file
    //   const chunkSize = 8 * 1024 * 1024 // 8MB
    //   const totalChunks = Math.ceil(file.size / chunkSize)
    //   const fileName = file.name

    //   const uploadTasks = [] // 收集所有除了最后一片的异步任务
    //   await this.test(0, chunkSize, file, totalChunks, fileName, md5, flag)
    //   for (let i = 1; i < totalChunks - 1; i = i + 2) {
    //     // 异步发第二个（不 await）
    //     uploadTasks.push(this.test(i, chunkSize, file, totalChunks, fileName, md5, flag))

    //     // 第二个 await
    //     if (i + 1 < totalChunks - 1) {
    //       await this.test(i + 1, chunkSize, file, totalChunks, fileName, md5, flag)
    //       this.percentage = Math.round(((i + 1) / totalChunks) * 100)
    //     }
    //   }

    //   // 等所有并发的 test(i) 都完成
    //   await Promise.all(uploadTasks)

    //   // 最后一片单独上传（必须等前面的都完成）
    //   await this.test(totalChunks - 1, chunkSize, file, totalChunks, fileName, md5, flag)
    //   this.percentage = 100

    //   // 展示完成后隐藏
    //   setTimeout(() => {
    //     this.showProgress = false
    //     this.percentage = 0
    //   }, 500)
    // },
    async test(i, chunkSize, file, totalChunks, fileName, md5, flag) {
      const start = i * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      const chunk = file.slice(start, end)

      const fileExtension = fileName.slice(fileName.lastIndexOf('.'))
      const formData = new FormData()

      formData.append('chunkNumber', i + 1)
      formData.append('identifier', md5) // 添加 MD5 值
      formData.append('file', chunk, fileName)
      formData.append('totalSize', file.size)
      formData.append('chunkSize', chunkSize)
      formData.append('currentChunkSize', chunk.size)
      formData.append('totalChunks', totalChunks)
      formData.append('fileType', fileExtension)
      formData.append('fileName', fileName)
      formData.append('relativePath', fileName)
      try {
        const res = await this.$commonPost('common', 'chunkUpload', formData, {
          // headers: { 'Content-Type': 'multipart/form-data' },
          hideLoading: true
        })
        if (res.code === 200) {
          console.log(i, totalChunks)
          if (i === totalChunks - 1) {
            this.percentage = 100
            // 展示一秒进度条后隐藏
            setTimeout(() => {
              this.showProgress = false
              this.percentage = 0
            }, 500)
            if (flag === 1) {
              if (!this.uploadFiles) {
                this.uploadFiles = []
              }
              res.result.fileName = fileName
              this.uploadFiles.push(res.result)
              this.$emit('updateFileData', this.uploadFiles)
            } else {
              if (!this.uploadFiles2) {
                this.uploadFiles2 = []
              }
              res.result.fileName = fileName
              this.uploadFiles2.push(res.result)
              this.$emit('updateFileData2', this.uploadFiles2)
            }
          }
        }
      } catch (error) {
        console.error(error)
        return false // 失败时返回 false
      }
    },
    deleteFile(index, item) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const deledFile = this.uploadFiles[index]
          this.$emit('deleteFile', JSON.parse(JSON.stringify(deledFile)))
          this.uploadFiles.splice(index, 1)
          this.$emit('updateFileData', this.uploadFiles)
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    deleteFile2(index, item) {
      this.$confirm('即将删除即发即显文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const deledFile = this.uploadFiles2[index]
          this.$emit('deleteFile2', JSON.parse(JSON.stringify(deledFile)))
          this.uploadFiles2.splice(index, 1)
          this.$emit('updateFileData2', this.uploadFiles2)
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    downloadFile(item) {
      this.$emit('downloadFile', item)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.download = item.fileName // 自定义下载的文件名
      a.href = item.filePath
      a.click()
      // 是否为外部附件
      // const isExt = item.isExt || false
      // const apiModule = 'common'
      // const param = { file: item.fileUri, ext: isExt }
      // this.$commonGet(apiModule, 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
      //   // 如果是json格式的数据，不下载
      //   if (res && res.type === 'application/json') {
      //     return
      //   } else {
      //     let fileName = item.fileName || item.name
      //     const { fileType } = item
      //     // make a time stamp YYYY-MM-DD HH:mm:ss
      //     const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
      //     fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
      //     // console.log(res)
      //     filters.downloadFn(res.data, fileName)
      //   }
      // })
    },
    formatSize(size) {
      if (size / 1024 > 1024) {
        return `${(size / 1024 / 1024).toFixed(2)}M`
      } else {
        return `${(size / 1024).toFixed(2)}K`
      }
    },
    previewFile(item) {
      const params = {
        fileUrl: item.fileUri,
        mode: 'view',
        type: 'desktop'
      }
      if (documentType === 'wps') {
        this.$commonGet('common', 'getPreviewLink', { filePath: item.filePath }).then(res => {
          if (res && res.code === 200) {
            this.dialogVisible = true
            this.previewFileData = {
              url: res.result.clean
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', params).then(res => {
          if (res.code === 200) {
            this.dialogVisible = true
            this.previewFileData.api = res.result.api
            this.previewFileData.config = res.result.config
          }
        })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.upload-file-list {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  .upload-file-item {
    width: 100%;
    border-radius: 2px;
    border: 1px solid #d2d2d2;
    display: flex;
    align-items: center;
    padding: 3px 7px;
    margin: 0px 0 5px 0;
    .upload-img {
      width: 60px;
      height: 60px;
      margin: 0 10px;
    }
    .item-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      justify-content: start;
      gap: 10px;
    }
    .item-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      &:hover {
        cursor: var(--previewCursor);
        color: var(--previewColor);
      }
      a {
        cursor: pointer;
      }
    }
    .btn-flex {
      display: flex;
    }
    .item-btn {
      color: #409eff;
      margin-right: 10px;
      cursor: pointer;
    }
    .item-btn:hover {
      text-decoration: underline;
    }
    .item-size {
      color: #d2d2d2;
      margin-right: 10px;
    }
    .item-status {
      color: #67c23a;
    }
  }
}
.dialogPreview {
  height: 98vh;
}
::v-deep .el-dialog {
  margin-top: 1vh !important;
  height: 98vh;
}
::v-deep .el-dialog__body {
  height: 98vh !important;
  max-height: 98vh !important;
}
</style>
