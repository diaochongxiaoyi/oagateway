<template>
  <div class="uploader">
    <slot :files="files" :file-list="fileList" :started="started" @finish="finishDate">
      <uploader-unsupport />
      <uploader-drop v-model="value">
        <uploader-btn v-if="showUpload">点击上传 </uploader-btn>
        <span v-if="showUpload" class="testys">请上传小于{{ maxSize / 1024 / 1024 }}M的视频格式文件</span>
        <div v-if="havefileList.length">
          <div v-for="(item, index) in havefileList" :key="index" class="videobor">
            <div class="titName">
              <el-tooltip class="item" effect="dark" :content="item.fileName" placement="bottom">
                <div class="text">{{ item.fileName }}</div>
              </el-tooltip>
              <div>
                <el-link v-if="showUpload && item.flag !== 'updata'" type="primary" @click="delData(item)">删除</el-link>
                <el-link v-if="item.flag !== 'updata'" style="margin-left: 10px" type="primary" @click="clickurl(item)">下载</el-link>
              </div>
            </div>
            <video
              v-if="item.fileType === '.mp4' || item.fileType === '.WebM' || item.fileType === '.Ogg'"
              width="320"
              height="200"
              :src="item.filePath"
              controls
            />
            <el-link v-else type="primary" @click="clickurl(item.filePath)">{{ item.fileName }}</el-link>
            <!-- <a download="item" :href="item.filePath">{{ item.fileName }}</a> -->
          </div>
        </div>
        <div v-if="havefileList.length === 0 && !showUpload">暂无数据</div>
      </uploader-drop>

      <uploader-list />
    </slot>
  </div>
</template>

<script>
import Uploader from 'simple-uploader.js'
import { kebabCase } from './utils'
import UploaderBtn from './btn.vue'
import SparkMD5 from 'spark-md5'
import UploaderDrop from './drop.vue'
import UploaderUnsupport from './unsupport.vue'
import UploaderList from './list.vue'
// import UploaderFiles from './files.vue'
// import UploaderFile from './file.vue'

const COMPONENT_NAME = 'uploader'
const FILE_ADDED_EVENT = 'fileAdded'
const FILES_ADDED_EVENT = 'filesAdded'
const UPLOAD_START_EVENT = 'uploadStart'

export default {
  name: COMPONENT_NAME,
  components: {
    UploaderBtn,
    UploaderDrop,
    UploaderUnsupport,
    UploaderList
    // UploaderFiles,
    // UploaderFile
  },
  provide() {
    return {
      uploader: this
    }
  },
  props: {
    showUpload: {
      type: Boolean,
      default: true
    },
    maxSize: {
      type: Number,
      default: 800 * 1024 * 1024
    },
    value: {
      type: [Object, Array],
      default: () => []
    },
    options: {
      type: Object,
      default() {
        return {
          target: '/oaportal/oaCommon/file/chunkUpload',
          // target: 'http://192.168.1.21:8000/fastDfsChunkUpload',
          testChunks: false,
          simultaneousUploads: 1,
          forceChunkSize: true,
          chunkSize: 8 * 1024 * 1024,
          headers: {
            accessToken: this.$store.state.user.token
          }
        }
      }
    },

    autoStart: {
      type: Boolean,
      default: true
    },

    fileStatusText: {
      type: [Object, Function],
      default() {
        return {
          success: '成功了',
          error: '出错了',
          uploading: '上传中',
          paused: '暂停中',
          waiting: '等待中'
        }
      }
    }
  },
  data() {
    return {
      started: false,
      files: [],
      uploadFiles: [],
      fileList: [],
      videoType: ['MP4', 'WebM', 'Ogg'],
      havefileList: []
    }
  },
  watch: {
    value: {
      handler: function (val, newVal) {
        // this.$set(this.uploader, 'fileList', val)
        this.havefileList = val
        // this.files = val
      },
      immediate: true
    }
  },
  created() {
    this.options.initialPaused = !this.autoStart
    const uploader = new Uploader(this.options)
    this.uploader = uploader
    this.uploader.fileStatusText = this.fileStatusText
    uploader.on('catchAll', this.allEvent)
    uploader.on(FILE_ADDED_EVENT, this.fileAdded)
    uploader.on(FILES_ADDED_EVENT, this.filesAdded)
    uploader.on('fileRemoved', this.fileRemoved)
    uploader.on('fileComplete', this.fileComplete)
    uploader.on('fileSuccess', this.fileSuccess)
    uploader.on('filesSubmitted', this.filesSubmitted)
  },
  destroyed() {
    const uploader = this.uploader
    uploader.off('catchAll', this.allEvent)
    uploader.off(FILE_ADDED_EVENT, this.fileAdded)
    uploader.off(FILES_ADDED_EVENT, this.filesAdded)
    uploader.off('fileRemoved', this.fileRemoved)
    uploader.off('fileComplete', this.fileComplete)
    uploader.on('fileSuccess', this.fileSuccess)
    uploader.off('filesSubmitted', this.filesSubmitted)
    this.uploader = null
  },
  mounted() {},
  methods: {
    clickurl(val) {
      window.location.href = val.filePath
      // window.open(val, '_self')
    },
    uploadStart() {
      this.started = true
    },
    fileSuccess(rootFile, file, message, chunk) {
      const msg = JSON.parse(message)
      if (msg.code === 200) {
        const json = msg.result
        json.id = rootFile && rootFile.id
        json.flag = 'updata'
        this.havefileList.push(json)
        this.$emit('updateFileData', this.havefileList)
      } else {
        const havefileList = this.havefileList
        this.$message({
          message: msg.message,
          type: 'error'
        })
        this.$emit('updateFileData', havefileList)
        this.fileList.forEach((value, index, array) => {
          if (value.id === file.id) {
            array.splice(index, 1)
          }
        })
        this.files.forEach((value, index, array) => {
          if (value.id === file.id) {
            array.splice(index, 1)
          }
        })
      }
    },
    delData(file) {
      this.havefileList.forEach((value, index, array) => {
        if (value.id === file.id) {
          array.splice(index, 1)
        }
      })
      this.$emit('updateFileData', this.havefileList)
      // this.files = this.uploader.files
      // this.fileList = this.uploader.fileList
    },
    fileRemoved(file) {
      this.havefileList.forEach((value, index, array) => {
        if (value.id === file.id) {
          array.splice(index, 1)
        }
      })
      this.$emit('updateFileData', this.havefileList)
      this.files = this.uploader.files
      this.fileList = this.uploader.fileList
    },
    fileAdded(file) {
      if (file.size > this.maxSize) {
        this.$message({
          message: `请选择小于${this.maxSize / 1024 / 1024}M的视频文件`,
          type: 'warning'
        })
        this.fileList.forEach((value, index, array) => {
          if (value.id === file.id) {
            array.splice(index, 1)
          }
        })
        this.files.forEach((value, index, array) => {
          if (value.id === file.id) {
            array.splice(index, 1)
          }
        })
        this.cancel()
      } else {
        this.$emit(kebabCase(FILE_ADDED_EVENT), file)
        this.computeMD5(file).then(result => {
          file.uniqueIdentifier = result.md5 || 0
          file.resume()
        })
        if (file.ignored) {
          // is ignored, filter it
          return false
        }
      }
    },
    computeMD5(file) {
      const fileReader = new FileReader()

      const time = new Date().getTime()

      const blobSlice = File.prototype.slice || File.prototype.mozSlice || File.prototype.webkitSlice

      let currentChunk = 0

      const chunkSize = 8 * 1024 * 1024

      const chunks = Math.ceil(file.size / chunkSize)

      const spark = new SparkMD5.ArrayBuffer()

      // 文件状态设为"计算MD5"

      // this.statusSet(file.id, 'md5')

      file.pause()

      loadNext()

      return new Promise((resolve, reject) => {
        fileReader.onload = e => {
          spark.append(e.target.result)

          if (currentChunk < chunks) {
            currentChunk++

            loadNext()
          } else {
            const md5 = spark.end()

            // md5计算完毕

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

        fileReader.readAsArrayBuffer(blobSlice.call(file.file, start, end))
      }
    },
    async filesAdded(files, fileList) {
      this.$emit(kebabCase(FILES_ADDED_EVENT), files, fileList)

      if (files.ignored || fileList.ignored) {
        // is ignored, filter it
        return false
      }
    },

    fileComplete(files, fileList) {},
    filesSubmitted(files, fileList) {
      this.files = this.uploader.files
      this.fileList = this.uploader.fileList
      if (this.autoStart) {
        this.uploader.upload()
      }
    },
    allEvent(...args) {
      const name = args[0]
      const EVENTSMAP = {
        [FILE_ADDED_EVENT]: true,
        [FILES_ADDED_EVENT]: true,
        [UPLOAD_START_EVENT]: 'uploadStart'
      }
      const handler = EVENTSMAP[name]
      if (handler) {
        if (handler === true) {
          return
        }
        this[handler].apply(this, args.slice(1))
      }
      args[0] = kebabCase(name)
      this.$emit.apply(this, args)
    }
  }
}
</script>

<style>
.uploader {
  position: relative;
  min-width: 340px;
}
.videobor {
  border-radius: 2px;
  padding: 0 10px;
  border: 1px solid #d2d2d2;
  margin-top: 20px;
  margin-right: 20px;
  width: 332px;
  display: inline-block;
}
.titName {
  display: flex;
  -webkit-box-pack: justify;
  -webkit-justify-content: space-between;
  -ms-flex-pack: justify;
  justify-content: space-between;
}
.text {
  max-width: 70%;
  white-space: nowrap;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
}
.testys {
  margin-left: 20px;
  color: #999;
  font-size: 12px;
}
</style>
