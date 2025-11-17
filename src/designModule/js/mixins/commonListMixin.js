export default {
  data() {
    return {}
  },
  methods: {
    chooseType(id) {
      this.searchData.pageNum = 1
      this.tableIndex = id
      this.loadData()
    },
    clickSearch() {
      this.searchData.pageNum = 1
      // // 清除空属性
      // Object.keys(this.searchData).forEach(key => {
      //   !this.searchData[key] && this.$delete(this.searchData, key)
      // })
      this.loadData()
    },
    reset() {
      this.searchData = this.$options.data.call(this).searchData
      this.search()
    },
    search() {
      this.searchData.pageNum = 1
      this.loadData()
      this.getStatusCount()
    },
    currentChange(e) {
      this.searchData.pageNum = e
      this.loadData()
    },
    sizeChange(e) {
      this.searchData.pageSize = e
      this.searchData.pageNum = 1
      this.loadData()
    },
    // 针对daterange组件及接口传值要求，拆分开始和结束时间
    getBeginAndEndDate(searchData) {
      this.formItems &&
        this.formItems.forEach(item => {
          if (item.type === 'daterange') {
            if (searchData[item.value]) {
              searchData[`${item.value}Begin`] = searchData[item.value][0]
              searchData[`${item.value}End`] = searchData[item.value][1]
              delete searchData[item.value]
            }
          }
        })
    }
  }
}
