<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs v-model="activeTab" stretch type="border-card" style="width: 250px" @tab-click="handleClick">
        <el-tab-pane label="全部目录" name="all">
          <el-input v-model="filterTextAll" placeholder="输入关键字进行过滤"
            ><i slot="suffix" class="el-input__icon el-icon-search"></i>
          </el-input>
          <el-tree
            ref="allTree"
            class="filter-tree"
            node-key="id"
            highlight-current
            :data="treeData"
            :props="defaultProps"
            default-expand-all
            :filter-node-method="filterNode"
          >
            <template slot-scope="{ node, data }">
              <!-- 使用el-tooltip组件包裹节点内容 -->
              <el-tooltip v-if="node.label.length > 10" effect="dark" placement="top" :content="node.label">
                <span
                  class="custom-tree-node"
                  @click.stop="
                    $refs.allTree.setCurrentKey(data.id)
                    publishFlag = data.publishFlag ? true : false
                    loadData(Number(data.id), data.rootFlag)
                  "
                >
                  <span class="labelSpan">{{ node.label }}</span>
                  <span class="buttonSpan">
                    <el-button v-if="!data.favorFlag && !data.rootFlag" type="text" @click.native.stop="() => attention(data)">
                      关注
                    </el-button>
                    <el-button v-else-if="!data.rootFlag" type="text" @click.native.stop="() => removeAttention(data)">
                      取消关注
                    </el-button>
                  </span>
                </span>
              </el-tooltip>
              <span
                v-else
                class="custom-tree-node"
                @click.stop="
                  $refs.allTree.setCurrentKey(data.id)
                  publishFlag = data.publishFlag ? true : false
                  loadData(Number(data.id), data.rootFlag)
                "
              >
                <span class="labelSpan">{{ node.label }}</span>
                <span class="buttonSpan">
                  <el-button v-if="!data.favorFlag && !data.rootFlag" type="text" @click.native.stop="() => attention(data)">
                    关注
                  </el-button>
                  <el-button v-else-if="!data.rootFlag" type="text" @click.native.stop="() => removeAttention(data)"> 取消关注 </el-button>
                </span>
              </span>
            </template>
          </el-tree>
        </el-tab-pane>
        <el-tab-pane label="关注的目录" name="ation">
          <div
            v-for="(item, index) in favorList"
            :key="index"
            class="actionItem"
            :class="{ selected: selectedMenuIndex === index }"
            @click="selectItem(index)"
          >
            <el-tooltip v-if="item.name.length > 10" effect="dark" placement="top" :content="item.name">
              <span class="actionItemLabel" @click="loadData(Number(item.id))">{{ item.name }}</span>
            </el-tooltip>
            <span v-else class="actionItemLabel" @click="loadData(Number(item.id))">{{ item.name }}</span>
            <span class="actionItemRemove" @click="removeInAttention(item)">取消关注</span>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div class="right">
      <div class="top-title">
        <span class="span-title">知识列表</span>
      </div>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      >
        <template #labelListSlot>
          <new-label v-model="formOption.formData.labelIdList" style="flex: 1" dialog-width="350px" :clearable="true" multiple></new-label>
        </template>
      </tr-search-form>

      <tr-table
        :class="$parent.isCollapse ? 'all' : 'half'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :top-buttons="tableOption.topButtons"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #titleSlot="{ scope: scope }">
          <div
            class="item-title"
            @click="scope.row.operateRole == 'view_download' || scope.row.operateRole == 'view' ? toDetail(scope.row, 'view') : () => {}"
          >
            <span>{{ scope.row.name }} </span>
          </div>
        </template>
        <template #operationAuthoritySlot="{ scope: scope }">
          <span>
            {{
              formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole)
                ? formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole).label
                : '未获取状态'
            }}
          </span>
        </template>
      </tr-table>
    </div>
    <article-loan ref="articleLoanRef" type="first" @loanSuccess="loadData()"></article-loan>
  </div>
</template>

<script>
import articleLoan from './compoent/articleLoan.vue'
import newLabel from '@/components/newLabel.vue'
export default {
  name: 'knowledge-list',
  components: {
    articleLoan,
    newLabel
  },
  data() {
    return {
      activeTab: this.$route.query.tab ? this.$route.query.tab : 'all',
      orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
      filterTextAll: '',
      selectId: null,
      publishFlag: false,
      rootFlag: true,
      treeData: [],
      favorList: [],
      selectedMenuIndex: null,
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        // 顶部操作按钮
        topButtons: [
          {
            name: '新建知识',
            title: '新建知识',
            type: 'primary', // 按钮类型
            show: () => {
              return this.publishFlag
            },
            func: () => {
              const query = {}
              if (!this.rootFlag) {
                query.catalogyId = String(this.selectId)
              }
              this.$router.push({
                path: '/knowledgeCenter/newKnowledge',
                query: query
              })
            }
          }
        ],
        rowButtons: [
          {
            name: '借阅',
            title: '借阅',
            show: row => {
              return row.operateRole == 'borrow'
            },
            func: (row, index, tableData) => {
              // this.toDetail(row)
              this.$refs.articleLoanRef.open(row)
            }
          },
          {
            name: '查看',
            title: '查看',
            show: row => {
              return row.operateRole == 'view_download' || row.operateRole == 'view'
            },
            func: (row, index, tableData) => {
              this.toDetail(row, 'view')
            }
          }
        ],
        columns: [
          {
            label: '知识标题',
            minWidth: 250,
            align: 'center',
            prop: 'name',
            slotName: 'titleSlot'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布人',
            minWidth: 100,
            align: 'center',
            prop: 'publishByName'
          },
          {
            label: '知识标签',
            minWidth: 150,
            align: 'center',
            prop: 'labelNameList',
            render: (column, row, index) => {
              return <span>{row.labelNameList && Array.isArray(row.labelNameList) ? row.labelNameList.join(',') : '-'}</span>
            }
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          },
          {
            label: '操作权限',
            align: 'center',
            minWidth: 150,
            prop: 'operateRole',
            slotName: 'operationAuthoritySlot'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          },
          {
            label: '知识标签',
            prop: 'labelIdList',
            slotName: 'labelListSlot'
          },
          {
            label: '发布人',
            prop: 'publishByName',
            type: 'input'
          },

          {
            label: '发布时间',
            prop: 'publishTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          operationAuthorityList: [
            { type: 'borrow', label: '可借阅' },
            { type: 'view_download', label: '可查看|可下载' },
            { type: 'view', label: '可查看' },
            { type: 'no_role', label: '无权限' }
          ]
        }
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    },
    activeTab: {
      handler(val) {
        if (val == 'all') {
          this.loadTree()
        } else {
          this.loadFavorList()
        }
      },
      immediate: true
    }
  },
  created() {},
  methods: {
    loadTree() {
      this.$commonPost('knowledge', 'catalogyTree', { orgParentIds: this.orgParentIds }).then(res => {
        if (res.code == 200) {
          this.treeData = res?.result ?? []
          if (this.treeData && Array.isArray(this.treeData) && this.treeData.length) {
            this.selectId = this.treeData[0].id
            this.rootFlag = this.treeData[0].rootFlag
            this.$nextTick(() => {
              this.$refs.allTree.setCurrentKey(this.selectId)
              this.loadData(this.selectId, true)
            })
          } else {
            this.selectId = null
          }
        }
      })
    },
    loadFavorList() {
      this.$commonGet('knowledge', 'favorCatalogyList').then(res => {
        if (res.code == 200) {
          this.favorList = res?.result ?? []
          this.$nextTick(() => {
            if (this.favorList && Array.isArray(this.favorList) && this.favorList.length) {
              this.selectedMenuIndex = 0
              this.loadData(Number(this.favorList[0].id))
            }
          })
        }
      })
    },
    loadData(id, rootFlag) {
      if (id) {
        this.selectId = id
        this.tableOption.table.pageNum = 1
        if (rootFlag) this.rootFlag = true
        else this.rootFlag = false
      }
      const formData = this.getParam()
      // if (rootFlag) formData.catalogyIdList = this.getAllChildNodeIds(this.treeData)
      // else formData.catalogyIdList = [id]
      formData.orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonPost('knowledge', 'knowledgeList', formData).then(res => {
        if (res.code == 200) {
          if (!id || (id && this.selectId === id)) {
            this.tableOption.table.data = res?.result?.rows ?? []
            this.tableOption.table.total = res?.result?.total ?? 0
          }
        }
      })
    },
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
    getParam() {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      if (this.selectId) {
        if (this.rootFlag) formData.catalogyIdList = this.getAllChildNodeIds(this.treeData)
        else formData.catalogyIdList = [this.selectId]
      }
      if (formData.publishTime) {
        formData.publishStartTime = formData.publishTime ? formData.publishTime[0] : null
        formData.publishEndTime = formData.publishTime ? formData.publishTime[1] : null
        delete formData.publishTime
        delete formData.publishTimeBegin
        delete formData.publishTimeEnd
      }
      return formData
    },
    handleClick(tab, event) {
      console.log(tab, event)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
      this.countMaxHeight()
    },
    selectItem(index) {
      this.selectedMenuIndex = index
    },
    attention(data) {
      // this.$set(data, 'favorFlag', true)
      // this.favorList.push(data)
      // this.$forceUpdate()
      // const param = {
      //   idList: [data.id]
      // }
      if (!data.rootFlag) {
        this.$commonPost('knowledge', 'catalogyFavor', [data.id]).then(res => {
          if (res.code == 200) {
            this.$message.success('关注成功')
            this.loadTree()
          }
        })
      }
    },
    removeAttention(data) {
      // this.$set(data, 'favorFlag', false)
      // this.favorList = this.favorList.filter(item => item.id !== data.id)
      // this.$forceUpdate()
      // const param = {
      //   idList:
      // }
      this.$commonPost('knowledge', 'cancelCatalogyFavor', [data.id]).then(res => {
        if (res.code == 200) {
          this.$message.success('已取消关注目录：' + data.name)
          this.loadTree()
        }
      })
    },
    removeInAttention(data) {
      // this.favorList = this.favorList.filter(item => item.id !== data.id)
      // this.findAndModifyNode(this.treeData, data.id)
      // this.$forceUpdate()
      this.$commonPost('knowledge', 'cancelCatalogyFavor', [data.id]).then(res => {
        if (res.code == 200) {
          this.$message.success('已取消关注目录：' + data.name)
          this.loadFavorList()
        }
      })
    },
    findAndModifyNode(treeData, id) {
      for (let i = 0; i < treeData.length; i++) {
        if (treeData[i].id === id) {
          // 找到目标节点，修改其属性
          treeData[i].favorFlag = false
          // 如果需要，这里可以结束递归
          return
        } else if (treeData[i].children && treeData[i].children.length > 0) {
          // 如果当前节点有子节点，则递归查找子节点
          this.findAndModifyNode(treeData[i].children, id)
        }
      }
    },
    //跳转事项详情
    toDetail(val, type) {
      const query = {
        id: val.id,
        type: type
      }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  display: flex;
  .actionItem {
    display: flex;
    gap: 5px;
    justify-content: space-between;
    align-items: center;
    padding: 6px 5px;
    &:hover {
      background-color: #f5f7fa;
      cursor: pointer;
      .actionItemRemove {
        display: inline;
      }
    }
    .actionItemRemove {
      font-size: 12px;
      min-width: 60px;
      color: #409eff;
      display: none;
    }
    .actionItemLabel {
      flex: 1;
      font-size: 14px;
      color: #606266;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
  }
  .selected {
    background-color: #f0f7ff;
  }
  .left {
    width: 250px;
    // font-size: 14px;
    ::v-deep.el-tabs__content {
      overflow: auto;
      height: calc(100vh - 180px - 60px);
    }
  }
  .right {
    flex: 1;
    height: calc(100vh - 180px - 20px);
    border-top: none;
    border-bottom: none;
    border-right: none;
  }
  .half {
    width: calc(100vw - 400px - 120px);
  }
  .all {
    width: calc(100vw - 380px);
  }
  .item-title {
    color: #3ba8f9;
    cursor: pointer;
  }
  .custom-tree-node {
    flex: 1;
    // display: flex;
    display: grid;
    grid-template-columns: 1fr 0px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    gap: 5px;
    align-items: center;
    justify-content: space-between;
    position: relative;
    width: calc(100% - 30px);
    &:hover {
      grid-template-columns: 1fr 50px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    }
    .labelSpan {
      // flex: 1;
      // max-width: calc(100% - 70px);
      font-size: 14px;
      line-height: 20px;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
    .buttonSpan {
      display: none;
      width: 50px;
      text-align: end;
    }
    &:hover {
      .buttonSpan {
        display: inline;
      }
    }
  }
}
.border-card {
  min-height: calc(100vh - 180px);
}
</style>
