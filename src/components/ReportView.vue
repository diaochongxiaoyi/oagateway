<template>
  <div>
    <tr-search-form
      v-if="showSearchForm"
      :form-items="formItems"
      :list-types="listTypes"
      :data="query"
      @reset="_handleReset"
      @search="_handleSearch"
    />
    <div>
      <div class="operate">
        <div>
          <el-button class="btn btn-default ureport-printing" title="在线打印" @click="printButton">
            <img src="@/assets/images/report/print.png" width="20px" height="20px" />
          </el-button>
          <el-button class="btn btn-default ureport-export-pdf" title="导出PDF" @click="pdfExport">
            <img src="@/assets/images/report/pdf.png" width="20px" height="20px" />
          </el-button>
          <el-button class="btn btn-default ureport-export-excel-paging" title="导出EXCEL" @click="excelExport">
            <img src="@/assets/images/report/excel.png" width="20px" height="20px" />
          </el-button>
          <el-button class="btn btn-default ureport-export-excel-paging-shee" title="分页分sheet导出EXCEL" @click="excelExportSheet">
            <img src="@/assets/images/report/excel-with-paging-sheet.png" width="20px" height="20px" />
          </el-button>
          <div class="btn-group">
            <el-dropdown trigger="click" @command="previewCommand">
              <el-button type="text">
                {{ previewState === 'preview' ? '预览' : '分页预览' }}<i class="el-icon-arrow-down el-icon--right"></i>
              </el-button>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="preview">预览</el-dropdown-item>
                <el-dropdown-item command="pagingPreview">分页预览</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <span v-if="previewState === 'pagingPreview'" class="page-num">
            共<span id="totalPageLabel">{{ pageSum }}</span
            >页
            <el-select v-model="page" :style="{ width: '60px' }" @change="pageChange">
              <el-option v-for="item in pageSum" :key="item" :value="item"></el-option>
            </el-select>
            <span id="pageLinkContainer">
              <el-button v-if="pageSum > 0 && page > 1" type="text" class="btn-link btn-sm" @click="prevPage">上一页</el-button>
              <el-button v-if="pageSum > 0 && page < pageSum" type="text" class="btn-link btn-sm" @click="nextPage">下一页</el-button>
            </span>
          </span>
        </div>
      </div>
      <div ref="report-table" :style="{ width: '100%', height, overflow: 'auto' }"></div>
      <iframe name="_print_frame" width="0" height="0" frameborder="0" src="about:blank"></iframe>
    </div>
  </div>
</template>

<script>
import { stringify } from 'qs'
export default {
  name: 'ReportView',
  props: {
    showSearchForm: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    formItems: {
      type: Array,
      default: () => {
        return []
      }
    },
    listTypes: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 报表编码
    reportCode: {
      type: String,
      default: () => {
        return ''
      },
      require: true
    },
    customParamsFun: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      height: '750px',
      query: {}, // 查询参数
      // 预览还是分页预览
      previewState: 'pagingPreview',
      // 当前页数
      page: 1,
      // 总页数
      pageSum: 0,
      // 表格样式
      style: ''
    }
  },
  watch: {
    reportCode: {
      handler() {
        this.getData()
      }
    }
  },
  created() {
    this.query = this.$parent._initQuery()
    this.getData()
  },
  mounted() {
    this._initHeight()
    window.onresize = () => {
      this._initHeight()
    }
  },
  destroyed() {
    window.onresize = null
  },
  methods: {
    // 初始化高度
    _initHeight() {
      const rootHeight = document.getElementsByClassName('maincontent')[0].clientHeight
      const searchHeight = document.getElementsByClassName('tr-search-form')[0].clientHeight
      const operateHeight = document.getElementsByClassName('operate')[0].clientHeight
      this.height = rootHeight - searchHeight - operateHeight - 88 + 'px'
    },
    // 重置
    _handleReset() {
      this.query = this.$parent._initQuery()
      this.page = this.previewState === 'preview' ? 0 : 1
      this.$emit('reset', this.query)
      this.getData()
    },
    // 查询
    _handleSearch() {
      this.page = this.previewState === 'preview' ? 0 : 1
      this.$emit('search', this.query)
      this.getData()
    },
    // 处理查询参数
    buildSearchParams() {
      const query = Object.assign({}, this.query)
      return `&${stringify(query, { encode: true })}`
    },
    // 获取数据
    getData() {
      let params = {
        reportCode: this.reportCode,
        page: this.page,
        customParameters: this.buildSearchParams()
      }
      if (this.customParamsFun) {
        params = this.customParamsFun(this.query, params)
      }
      this.$commonPost('report', 'previewLoadData', params).then(res => {
        if (res.code === 200) {
          const { totalPage, content, style } = res.data || {}
          const classArr = style.match(/._(\S*?)(?=[{])/g) || []
          const styleArr = style.match(/(?<={)[^}]+/g) || []
          this.style = style
          this.$refs['report-table'].innerHTML = content
          this.pageSum = totalPage
          classArr.forEach((className, index) => {
            document.querySelectorAll(className).forEach(row => {
              row.style.cssText = styleArr[index]
            })
          })
        }
      })
    },
    pointToMM(point) {
      const value = point * 0.352778
      return Math.round(value)
    },
    // 在线打印
    printButton() {
      this.$commonPost('report', 'loadPrintPages', {
        reportCode: this.reportCode,
        customParameters: this.buildSearchParams()
      }).then(res => {
        this.$commonGet('report', 'loadPagePaper', { _u: 'code:' + this.reportCode, ...this.query }).then(res2 => {
          const html = res.data.html
          const iFrame = window.frames['_print_frame']
          const paperType =
            res2.data.paperType == 'CUSTOM'
              ? this.pointToMM(res2.data.width) + 'mm ' + this.pointToMM(res2.data.height) + 'mm'
              : res2.data.paperType
          const styles = `<style type="text/css">
                  @media print {
                      .page-break{
                      display: block;
                      page-break-before: always;
                    }
                  }
                  @page {
                    size: ${paperType} ${res2.data.orientation};
                  }${this.style}</style>`
          iFrame.document.body.innerHTML = styles + html
          iFrame.window.focus()
          iFrame.window.print()
        })
      })
    },
    // 导出PDF
    pdfExport() {
      const headers = {
        responseType: 'arraybuffer'
      }
      this.$commonGet('report', 'downloadPDF', { _u: 'code:' + this.reportCode, ...this.query }, headers)
        .then(res => {
          const name = res.headers['content-disposition'].split('=')[1]
          const fileName = decodeURI(name)
          const content = res.data
          // 组装a标签
          const elink = document.createElement('a')
          // 设置下载文件名
          elink.download = fileName.replace(new RegExp('"', 'g'), '')
          elink.style.display = 'none'
          const blob = new Blob([content], { type: 'application/xlsx' })
          elink.href = URL.createObjectURL(blob)
          document.body.appendChild(elink)
          elink.click()
          document.body.removeChild(elink)
        })
        .catch(error => {
          this.$message.error('导出失败')
        })
    },
    // 导出WORD
    wordExport() {
      const headers = {
        responseType: 'arraybuffer'
      }
      this.$commonGet('report', 'downloadWORD', { _u: 'code:' + this.reportCode, ...this.query }, headers)
        .then(res => {
          const name = res.headers['content-disposition'].split('=')[1]
          const fileName = decodeURI(name)
          const content = res.data
          // 组装a标签
          const elink = document.createElement('a')
          // 设置下载文件名
          elink.download = fileName.replace(new RegExp('"', 'g'), '')
          elink.style.display = 'none'
          const blob = new Blob([content], { type: 'application/xlsx' })
          elink.href = URL.createObjectURL(blob)
          document.body.appendChild(elink)
          elink.click()
          document.body.removeChild(elink)
        })
        .catch(error => {
          this.$message.error('导出失败')
        })
    },
    // 导出excel
    excelExport() {
      const headers = {
        responseType: 'arraybuffer'
      }
      this.$commonGet('report', 'downloadEXCEL', { _u: 'code:' + this.reportCode, ...this.query }, headers)
        .then(res => {
          const name = res.headers['content-disposition'].split('=')[1]
          const fileName = decodeURI(name)
          const content = res.data
          // 组装a标签
          const elink = document.createElement('a')
          // 设置下载文件名
          elink.download = fileName.replace(new RegExp('"', 'g'), '')
          elink.style.display = 'none'
          const blob = new Blob([content], { type: 'application/xlsx' })
          elink.href = URL.createObjectURL(blob)
          document.body.appendChild(elink)
          elink.click()
          document.body.removeChild(elink)
        })
        .catch(error => {
          this.$message.error('导出失败')
        })
    },
    // 分页分sheet导出excel
    excelExportSheet() {
      const headers = {
        responseType: 'arraybuffer'
      }
      this.$commonGet('report', 'downloadEXCELSheet', { _u: 'code:' + this.reportCode, ...this.query }, headers)
        .then(res => {
          const name = res.headers['content-disposition'].split('=')[1]
          const fileName = decodeURI(name)
          const content = res.data
          // 组装a标签
          const elink = document.createElement('a')
          // 设置下载文件名
          elink.download = fileName.replace(new RegExp('"', 'g'), '')
          elink.style.display = 'none'
          const blob = new Blob([content], { type: 'application/xlsx' })
          elink.href = URL.createObjectURL(blob)
          document.body.appendChild(elink)
          elink.click()
          document.body.removeChild(elink)
        })
        .catch(error => {
          this.$message.error('导出失败')
        })
    },
    // 预览或分页预览点击事件
    previewCommand(key) {
      if (this.previewState === key) {
        return
      }
      this.previewState = key
      this.page = key === 'preview' ? 0 : 1
      this.getData()
    },
    // 切换页码
    pageChange(num) {
      this.page = num
      this.getData()
    },
    // 点击上一页
    prevPage() {
      this.page -= 1
      this.getData()
    },
    // 点击下一页
    nextPage() {
      this.page += 1
      this.getData()
    }
  }
}
</script>

<style lang="scss" scoped>
.operate {
  border: solid 1px #ddd;
  border-radius: 5px;
  height: 35px;
  width: 100%;
  margin: 5px 0;
  background: #f8f8f8;
  text-align: left;
  .btn {
    padding: 0;
    background: #f8f8f8;
    border: none;
    margin: 6px 0px 6px 8px;
    float: left;
  }

  .btn-group {
    margin: 4px 20px;
    height: 35px;
    float: left;
  }
  .page-num {
    font-size: 12px;
    margin: 4px 7px;
    color: #409eff;
    height: 35px;
    float: left;

    #pageLinkContainer {
      margin-left: 5px;
    }
  }
}
</style>
