<template>
  <div id="the-canvas" class="pagePdf">
    <el-tabs v-model="activeName" tab-position="left">
      <el-tab-pane v-for="i in numPages" :key="i" :name="i.toString()" :label="'第' + i + '页'" @tab-click="initData">
        <div
          @click="
            e => {
              canvasClick(e, i)
            }
          "
        >
          <pdf v-if="fileType === '.pdf'" :id="`id_${i}`" ref="pdf" :key="leKey" :src="url" :page="i" class="custom-cursor"></pdf>
          <ofd v-else-if="fileType === '.ofd'" :id="`id_${i}`" ref="ofd" :div="ofdDivs[i - 1]" class="custom-cursor"></ofd>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import pdf from 'vue-pdf-sign'
import ofd from './ofd.vue'
import CMapReaderFactory from 'vue-pdf-sign/src/CMapReaderFactory.js'
import { parseOfdDocument, renderOfd } from '@/utils/ofd/ofd'
export default {
  name: 'WebOfficeVIEW',
  components: {
    pdf,
    ofd
  },
  data() {
    // 这里存放数据
    return {
      ofdDivs: null,
      fileType: '',
      leKey: 1,
      activeName: '1',
      url: '',
      config: {},
      logo: require('@/assets/images/logo.png'),
      numPages: null // pdf 总页数
    }
  },
  methods: {
    canvasClick(e, i, id) {
      const node = document.getElementById('id_' + i)
      const height = node.offsetHeight
      const width = node.offsetWidth
      this.$emit('returnOffset', {
        lx: e.offsetX,
        ly: height - e.offsetY,
        height: height,
        width: width,
        page: i,
        pdfPath: this.url,
        toPage: this.numPages
      })
    },
    async initData(url = this.url, type = '.pdf') {
      if (type.indexOf('doc') > -1) {
        // this.initOnlyOffice({ fileId })
        this.$message.error('暂不支持该文件类型')
        this.$emit('openfile', '暂不支持该文件类型')
      } else if (type.indexOf('pdf') > -1) {
        this.url = url
        this.fileType = type
        this.getPdfNumPages()
      } else if (type.indexOf('ofd') > -1) {
        this.url = url
        this.fileType = type
        debugger
        this.getOfdNumPages()
      } else {
        this.$message.error('暂不支持该文件类型')
        this.$emit('openfile', '暂不支持该文件类型')
      }
      this.leKey++
    },
    getPdfNumPages() {
      const loadingTask = pdf.createLoadingTask({ url: this.url, CMapReaderFactory })
      loadingTask.promise
        .then(pdf => {
          this.numPages = pdf.numPages
        })
        .catch(err => {
          console.error('pdf 加载失败', err)
        })
    },
    getOfdNumPages() {
      const that = this
      const file = this.url
      parseOfdDocument({
        ofd: file,
        success(res) {
          that.numPages = res[0].pages.length
          that.ofdDivs = renderOfd(635, res[0])
        },
        fail(error) {
          that.$alert('OFD打开失败', error, {
            confirmButtonText: '确定',
            callback: action => {
              this.$message({
                type: 'info',
                message: `action: ${action}`
              })
            }
          })
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.pagePdf {
  // padding: 20px;
  & > span {
    margin: 5px 0;
    width: 100%;
    display: inline-block;
    &:last-child {
      margin: 0;
    }
  }
}
::v-deep .el-tabs__header {
  height: 700px !important;
}
.custom-cursor {
  cursor: url('./印章.ico') 0 32, auto; /* 自动回退到默认指针 */
  img {
    cursor: url('./印章.ico') 0 32, auto;
  }
}
</style>
