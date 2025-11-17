/*
 * @Descripttion: 列表页面mixins
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-08-24 21:21:16
 */
export default {
  data() {
    return {
      // 查询条件
      query: {},
      // 状态列表
      tableIndex: '-1',
      chooseInfo: [],
      // table数据
      list: [],
      total: 0
    }
  },

  mounted() {
    // 初始化查询条件
    if (this._initQuery) {
      this.query = this._initQuery()
    }
    if (!this.$store.getters.refresh) {
      this.loadData()
    }
  },
  activated() {
    // keep-live 返回刷新
    if (this.$store.getters.refresh) {
      if (this._initQuery) {
        this.query = this._initQuery()
      }
      this.$store.commit('REFRESH', false)
      this.loadData()
    }
  },
  methods: {
    /**
     * 查询操作 查询操作回第一页
     */
    _doSearch() {
      this.query.pageNum = 1
      this.loadData()
    },
    /**
     * 重置查询
     */
    _reset() {
      if (this._initQuery) {
        this.query = this._initQuery()
      }
      this.loadData()
    },
    _reload() {
      this.loadData()
    },
    /**
     * 分页page
     * @param {*} e
     */
    _pageChange(e) {
      this.query.pageNum = e
      this.loadData()
    },
    /**
     * 分页size
     * @param {*} e
     */
    _sizeChange(e) {
      this.query.pageSize = e
      this.query.pageNum = 1
      this.loadData()
    },
    /**
     * 状态选择栏切换
     * @param {*} e
     */
    _handleChooseType(e) {
      if (e == 'ALL') {
        this.query.status = ''
      } else {
        this.query.status = e
      }
      this.query.pageNum = 1
      this.loadData()
    },
    //===============================================//

    async loadData() {
      const params = this.$utils.obj.copy({}, this.query)
      // 特殊处理数组类型，比如时间范围 createTime:['2023-10-11','2023-10-12']
      Object.keys(params).forEach(k => {
        if (Array.isArray(params[k])) {
          params[k + 'Start'] = params[k][0]
          params[k + 'End'] = params[k][1]
          delete params[k]
        }
      })
      let response
      try {
        // _load 外部实现方法
        response = await Promise.resolve(this._load(params)).catch(err => new Error(err))
      } catch (e) {
        // console.error && console.error(e)
        this.list = []
        this.total = 0
        return
      }
      if (response instanceof Error) {
        this.list = []
        this.total = 0
        return
      }
      // 是否取records 看接口返回
      this.list = (response.result?.records || response.result?.rows) ?? []
      this.total = response.result?.total ?? 0

      //检查当前数据集合是否没有数据 且pageNum>1 返回上一页
      if (this.list.length == 0 && params.pageNum > 1) {
        this._pageChange(params.pageNum - 1)
      }

      this._nextLoad && this._nextLoad()
    }
  }
}
