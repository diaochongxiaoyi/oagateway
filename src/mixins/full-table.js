/*
 * @Descripttion: 列表满屏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-07 08:48:38
 */
export default {
  data() {
    return {
      // 是否有分页
      pageHeight: 42,
      // 是否存在横向滚动条
      hasHorizontalScroll: false,
      // 搜索高度
      searchHeight: 0,
      // 表格高度
      tableHeight: 0
    }
  },
  mounted() {
    this._getTableHeight()
  },
  activated() {
    this._getTableHeight()
  },
  methods: {
    hasHorizontalScrollbar(element) {
      return element.scrollWidth > element.clientWidth
    },
    // 计算table高度
    _getTableHeight() {
      this.$nextTick(() => {
        this._calcTableHeight()
      })
      window.onresize = () => {
        setTimeout(() => {
          this._calcTableHeight()
        }, 160)
      }
      this.$on('hook:beforeDestroy', () => {
        window.onresize = null
      })
      this.$on('hook:deactivated', () => {
        window.onresize = null
      })
    },
    _calcTableHeight() {
      // 是否存在横向滚动条
      this.hasHorizontalScroll =
        document.getElementsByClassName('el-table')[0].getElementsByClassName('el-table__header')[0].scrollWidth >
        document.getElementsByClassName('el-table')[0].scrollWidth
      // 设置横向滚动条高度  暂不启用/有特殊需求自行改造
      const scrollHeight = this.hasHorizontalScroll ? 10 : 0
      this.searchHeight = document.getElementsByClassName('tr-search-form')[0].clientHeight
      const maincontentHeight = document.getElementsByClassName('maincontent')[0].clientHeight
      // maincontent padding
      const mainContentPadding = 20
      // maincontent 内div padding
      const mainContentDivPadding = 36
      this.tableHeight = maincontentHeight - this.searchHeight - this.pageHeight - mainContentPadding - mainContentDivPadding - 48
    }
  }
}
