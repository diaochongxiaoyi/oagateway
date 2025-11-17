import { mapMutations, mapState } from 'vuex'
import axiosFormatting from '../../js/utils/httpParamsFormatting'
import _ from 'lodash'
export default {
  data() {
    return {
      filterList: [],
      treeParentId: 0,
      dataLoading: false
    }
  },
  computed: {
    ...mapState({
      pageCode: state => state.dashboard.pageInfo.code
    }),
    isPreview() {
      return this.$route.path !== window?.DS_CONFIG?.routers?.designUrl
    }
  },
  mounted() {
    this.chartInit()
  },
  methods: {
    ...mapMutations({
      changeChartConfig: 'dashboard/changeChartConfig',
      changeActiveItemConfig: 'dashboard/changeActiveItemConfig'
    }),
    /**
     * 初始化组件
     */
    chartInit() {
      let config = this.config
      // key和code相等，说明是一进来刷新，调用list接口
      if (this.isPreview) {
        // 改变样式
        config = this.changeStyle(config) ? this.changeStyle(config) : config
        // 改变数据
        config = this.changeDataByCode(config)
      } else {
        // 否则说明是更新，这里的更新只指更新数据（改变样式时是直接调取changeStyle方法），因为更新数据会改变key,调用chart接口
        // eslint-disable-next-line no-unused-vars
        config = this.changeData(config)
      }
    },
    // 获取所有子节点
    getAllChildNodeIds(treeData, nodeIdKey = 'id', childrenKey = 'children') {
      const ids = []

      function traverse(node) {
        if (node[nodeIdKey]) {
          ids.push(node[nodeIdKey])
        }
        if (node[childrenKey] && node[childrenKey].length > 0) {
          node[childrenKey].forEach(child => {
            traverse(child)
          })
        }
      }

      if (Array.isArray(treeData)) {
        treeData.forEach(rootNode => {
          traverse(rootNode)
        })
      } else {
        // 如果传入的是单个根节点对象而不是数组
        traverse(treeData)
      }

      return ids
    },
    /**
     * 初始化组件时获取后端返回的数据, 返回数据和当前组件的配置_list
     * @param settingConfig 设置时的配置。不传则为当前组件的配置
     * @returns {Promise<unknown>}
     */
    getKnowledge(params, config) {
      new Promise((resolve, reject) =>
        this.$commonPost('knowledge', 'knowledgeList', params)
          .then(async res => {
            if (res.code === 200) {
              const rows = res.result.rows
              for (const index in rows) {
                rows[index].source = rows[index].catalogyIsnName
                rows[index].createTime = rows[index].publishTime
                rows[index].url = '/knowledgeCenter/knowledgeView?type=view&id=' + rows[index].id
                rows[index].clickUrl = '/knowledgeCenter/knowledgeView?ype=view&id=' + rows[index].id
                rows[index].text = rows[index].name
                rows[index].state = ''
              }
              config.option.data = rows
              if (this.chart) {
                // 单指标组件和多指标组件的changeData传参不同
                if (['Liquid', 'Gauge', 'RingProgress'].includes(config.chartType)) {
                  this.chart.changeData(config.option.percent)
                } else {
                  this.chart.changeData(config.option.data)
                }
              }
            }
          })
          .catch(err => {
            console.log(err)
          })
          .finally(() => {
            resolve(config)
          })
      )
    },
    changeDataByCode(config) {
      let currentPage = 1
      let size = 10
      if (config?.option?.pagination) {
        currentPage = config.option.pagination.currentPage
        size = config.option.pagination.pageSize
      }
      return new Promise((resolve, reject) => {
        config.option.data = []
        if (config.option.displayOption.dataType === 2) {
          const params = {
            pageSize: config.option.displayOption.newsPageNum || 10,
            pageNum: 1
          }
          if (config.option.displayOption.newsType === 'zt') {
            params.topicId = config.option.displayOption.newsSource
          } else if (config.option.displayOption.newsType === 'lm') {
            params.columnId = config.option.displayOption.newsSource
          }
          this.$commonGet('newsCenter', 'newhomeAlltPageQuery', params)
            .then(async res => {
              if (res.code === 200) {
                const rows = res.result.rows
                for (const index in rows) {
                  if (rows[index].coverFile && rows[index].coverFile.length > 0) {
                    const resp = await this.$commonGet(
                      'common',
                      'downloadFile',
                      { file: rows[index].coverFile[0].filePath },
                      { responseType: 'blob', timeout: 0, hideLoading: true }
                    )
                    const blob = new Blob([resp.data], { type: 'image/jpeg' })
                    rows[index].imgUrl = window.URL.createObjectURL(blob)
                    rows[index].abstract = rows[index].title
                    rows[index].description = rows[index].title
                    rows[index].createTime = rows[index].publishTime
                    rows[index].imgTitle = rows[index].title
                    rows[index].url = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].clickUrl = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].text = rows[index].title
                  } else {
                    rows[index].imgUrl = require('@/assets/images/noImg.png')
                    rows[index].abstract = rows[index].title
                    rows[index].description = rows[index].title
                    rows[index].createTime = rows[index].publishTime
                    rows[index].imgTitle = rows[index].title
                    rows[index].url = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].clickUrl = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].text = rows[index].title
                  }
                }
                config.option.data = rows
                this.changeChartConfig(config)
              }
            })
            .catch(err => {
              console.log(err)
            })
            .finally(() => {
              resolve(config)
            })
        } else if (config.option.displayOption.dataType === 3) {
          const params = {
            pageSize: 10,
            pageNum: 1,
            orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
          }
          if (config.option.displayOption.knowledgeType === 'ml') {
            params.catalogyIdList = [Number(config.option.displayOption.knowledgeSource)]
            this.getKnowledge(params, config)
          } else if (config.option.displayOption.knowledgeType === 'bq') {
            this.$commonPost('knowledge', 'catalogyTree', { orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds }).then(
              res => {
                if (res.code == 200) {
                  const treeData = res?.result ?? []
                  if (treeData && Array.isArray(treeData) && treeData.length) {
                    params.catalogyIdList = this.getAllChildNodeIds(treeData)
                  }
                  params.labelIdList = [Number(config.option.displayOption.knowledgeSource)]
                  this.getKnowledge(params, config)
                }
              }
            )
          } else {
            this.$commonPost('knowledge', 'newPageQuery', params)
              .then(async res => {
                if (res.code === 200) {
                  const rows = res.result.rows
                  for (const index in rows) {
                    rows[index].source = rows[index].catalogyIsnName
                    rows[index].createTime = rows[index].publishTime
                    rows[index].url = '/knowledgeCenter/knowledgeView?type=view&id=' + rows[index].id
                    rows[index].clickUrl = '/knowledgeCenter/knowledgeView?ype=view&id=' + rows[index].id
                    rows[index].text = rows[index].name
                    rows[index].state = ''
                  }
                  config.option.data = rows
                  if (this.chart) {
                    // 单指标组件和多指标组件的changeData传参不同
                    if (['Liquid', 'Gauge', 'RingProgress'].includes(config.chartType)) {
                      this.chart.changeData(config.option.percent)
                    } else {
                      this.chart.changeData(config.option.data)
                    }
                  }
                }
              })
              .catch(err => {
                console.log(err)
              })
              .finally(() => {
                resolve(config)
              })
          }
        } else {
          if (config.dataSource.businessKey) {
            this.$commonPost('dataSource', 'execute', {
              id: Number(config.dataSource.businessKey),
              sysCode: 'oaGateway'
            })
              .then(async data => {
                let _res = _.cloneDeep(data)
                if (data.executionByFrontend) {
                  if (data.data.datasetType === 'http') {
                    _res = await axiosFormatting(data.data)
                    _res = this.httpDataFormatting(data, _res)
                  }
                  if (data.data.datasetType === 'js') {
                    try {
                      const scriptAfterReplacement = data.data.script.replace(/\${(.*?)}/g, (match, p) => {
                        const value = this.config.dataSource?.params[p]
                        if (!isNaN(value)) {
                          return value || p
                        } else {
                          return `'${value}' || '${p}'`
                        }
                      })
                      // eslint-disable-next-line no-new-func
                      const scriptMethod = new Function(scriptAfterReplacement)
                      data.data = scriptMethod()
                    } catch (error) {
                      console.error('数据集脚本执行失败', error)
                    }
                  }
                }
                config = this.dataFormatting(config, _res)
                this.changeChartConfig(config)
              })
              .catch(err => {
                console.log(err)
              })
              .finally(() => {
                resolve(config)
              })
          } else resolve(config)
        }
      })
    },
    /**
     * @description: 更新chart
     * @param {Object} config
     */
    changeData(config, filterList) {
      const params = {
        chart: {
          ...config,
          option: undefined
        },
        current: 1,
        pageCode: this.pageCode,
        type: config.type,
        filterList: filterList || this.filterList
      }
      return new Promise((resolve, reject) => {
        // 如果显示选择得新闻则拿去新闻
        if (config.option.displayOption.dataType === 2) {
          const params = {
            pageSize: 10,
            pageNum: 1
          }
          if (config.option.displayOption.newsType === 'zt') {
            params.topicId = config.option.displayOption.newsSource
          } else if (config.option.displayOption.newsType === 'lm') {
            params.columnId = config.option.displayOption.newsSource
          }
          this.$commonGet('newsCenter', 'newhomeAlltPageQuery', params)
            .then(async res => {
              if (res.code === 200) {
                const rows = res.result.rows
                for (const index in rows) {
                  if (rows[index].coverFile && rows[index].coverFile.length > 0) {
                    const resp = await this.$commonGet(
                      'common',
                      'downloadFile',
                      { file: rows[index].coverFile[0].filePath },
                      { responseType: 'blob', timeout: 0, hideLoading: true }
                    )
                    const blob = new Blob([resp.data], { type: 'image/jpeg' })
                    rows[index].imgUrl = window.URL.createObjectURL(blob)
                    rows[index].abstract = rows[index].title
                    rows[index].description = rows[index].title
                    rows[index].createTime = rows[index].publishTime
                    rows[index].imgTitle = rows[index].title
                    rows[index].url = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].clickUrl = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].text = rows[index].title
                  } else {
                    rows[index].imgUrl = require('@/assets/images/noImg.png')
                    rows[index].abstract = rows[index].title
                    rows[index].imgUrl = '/noImg.png'
                    rows[index].description = rows[index].title
                    rows[index].createTime = rows[index].publishTime
                    rows[index].imgTitle = rows[index].title
                    rows[index].url = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].clickUrl = '/newsCenter/myNews/view?id=' + rows[index].id
                    rows[index].text = rows[index].title
                  }
                }
                config.option.data = rows
                if (this.chart) {
                  // 单指标组件和多指标组件的changeData传参不同
                  if (['Liquid', 'Gauge', 'RingProgress'].includes(config.chartType)) {
                    this.chart.changeData(config.option.percent)
                  } else {
                    this.chart.changeData(config.option.data)
                  }
                }
              }
            })
            .catch(err => {
              console.log(err)
            })
            .finally(() => {
              resolve(config)
            })
        } else if (config.option.displayOption.dataType === 3) {
          const params = {
            pageSize: 10,
            pageNum: 1,
            orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
          }
          if (config.option.displayOption.knowledgeType === 'ml') {
            params.catalogyIdList = [Number(config.option.displayOption.knowledgeSource)]
            this.getKnowledge(params, config)
          } else if (config.option.displayOption.knowledgeType === 'bq') {
            this.$commonPost('knowledge', 'catalogyTree', { orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds }).then(
              res => {
                if (res.code == 200) {
                  const treeData = res?.result ?? []
                  if (treeData && Array.isArray(treeData) && treeData.length) {
                    params.catalogyIdList = this.getAllChildNodeIds(treeData)
                  }
                  params.labelIdList = [Number(config.option.displayOption.knowledgeSource)]
                  this.getKnowledge(params, config)
                }
              }
            )
          } else {
            this.$commonPost('knowledge', 'newPageQuery', params)
              .then(async res => {
                if (res.code === 200) {
                  const rows = res.result.rows
                  for (const index in rows) {
                    rows[index].source = rows[index].catalogyIsnName
                    rows[index].createTime = rows[index].publishTime
                    rows[index].url = '/knowledgeCenter/knowledgeView?type=view&id=' + rows[index].id
                    rows[index].clickUrl = '/knowledgeCenter/knowledgeView?ype=view&id=' + rows[index].id
                    rows[index].text = rows[index].name
                    rows[index].state = ''
                  }
                  config.option.data = rows
                  if (this.chart) {
                    // 单指标组件和多指标组件的changeData传参不同
                    if (['Liquid', 'Gauge', 'RingProgress'].includes(config.chartType)) {
                      this.chart.changeData(config.option.percent)
                    } else {
                      this.chart.changeData(config.option.data)
                    }
                  }
                }
              })
              .catch(err => {
                console.log(err)
              })
              .finally(() => {
                resolve(config)
              })
          }
        } else {
          this.$commonPost('dataSource', 'execute', {
            id: Number(config.dataSource.businessKey),
            sysCode: 'oaGateway',
            ...params
          })
            .then(async data => {
              let _res = _.cloneDeep(data)
              if (data.executionByFrontend) {
                if (data.data.datasetType === 'http') {
                  _res = await axiosFormatting(data.data)
                  _res = this.httpDataFormatting(data, _res)
                }
                if (data.data.datasetType === 'js') {
                  try {
                    const scriptAfterReplacement = data.data.script.replace(/\${(.*?)}/g, (match, p) => {
                      const value = this.config.dataSource?.params[p]
                      if (!isNaN(value)) {
                        return value || p
                      } else {
                        return `'${value}' || '${p}'`
                      }
                    })
                    // eslint-disable-next-line no-new-func
                    const scriptMethod = new Function(scriptAfterReplacement)
                    data.data = scriptMethod()
                  } catch (error) {
                    console.error('数据集脚本执行失败', error)
                  }
                }
              }
              config = this.dataFormatting(config, _res)
              // this.changeChartConfig(config)
              if (this.chart) {
                // 单指标组件和多指标组件的changeData传参不同
                if (['Liquid', 'Gauge', 'RingProgress'].includes(config.chartType)) {
                  this.chart.changeData(config.option.percent)
                } else {
                  this.chart.changeData(config.option.data)
                }
              }
            })
            .catch(err => {
              console.log(err)
            })
            .finally(() => {
              resolve(config)
            })
        }
      })
    },
    // http前台代理需要对返回的数据进行重新组装
    httpDataFormatting(chartRes, httpRes) {
      let result = {}
      result = {
        columnData: chartRes.columnData,
        data: httpRes,
        success: chartRes.success
      }
      return result
    },
    dataFormatting(config, data) {
      // 覆盖
    },
    newChart(option) {
      // 覆盖
    },
    changeStyle(config) {
      // this.changeChartConfig(config)
      // return config
    }
  }
}
