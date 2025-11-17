<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs style="width: 250px; height: 80vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
        <el-input v-model="filterTextAll" oninput="value=value.replace(/\s+/g, '')" placeholder="输入关键字进行过滤"
          ><i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <el-tree
          ref="allTree"
          node-key="id"
          class="filter-tree"
          :data="treeData"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
          @node-click="checkTree"
        >
        </el-tree>
      </el-tabs>
    </div>
    <div class="right">
      <div class="top-title">
        <span class="span-title">知识管理</span>
      </div>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        :list-types="formOption.listTypes"
        @reset="formResetClick"
        @search="formSearchClick"
      >
        <template #labelListSlot>
          <new-label v-model="formOption.formData.labelIdList" style="flex: 1" dialog-width="50%" multiple></new-label>
        </template>
      </tr-search-form>
      <tr-table
        class="paddinglr30"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :top-buttons="tableOption.topButtons"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :selection-length="selectionList.length"
        :is-show-select="true"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #titleSlot="{ scope: scope }">
          <div class="item-title" @click="toDetail(scope.row, 'details')">
            <span>{{ scope.row.name }} </span>
          </div>
        </template>
      </tr-table>
    </div>
    <el-dialog title="目录选择" :visible.sync="visibleDialog" width="40%" :before-close="handleClose">
      <!-- <span>请选择目录</span> -->
      <div class="tree">
        <el-tree
          ref="allTree1"
          node-key="id"
          class="filter-tree"
          :data="treeData"
          show-checkbox
          :check-strictly="true"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          @check-change="moveTree"
        >
        </el-tree>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="moveSubmit">确 定</el-button>
      </span>
    </el-dialog>
    <!-- <article-loan ref="articleLoanRef"></article-loan> -->
    <change-history ref="changeHistoryRef"></change-history>
  </div>
</template>

<script>
import newLabel from '@/components/newLabel.vue'
import changeHistory from '../compoent/changeHistory.vue'
export default {
  name: 'knowledge-list',
  components: {
    newLabel,
    changeHistory
  },
  data() {
    return {
      orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
      filterTextAll: '',
      visibleDialog: false,
      orgList: [],
      selectionList: [],
      treeData: [],
      parentId: 1,
      favorList: [],
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      tableOption: {
        maxHeight: 500,
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作',
            minWidth: 180 // minWidth/width
          }
        },
        // 顶部操作按钮
        topButtons: [
          {
            name: '批量转移',
            title: '批量转移',
            type: 'primary', // 按钮类型
            func: () => {
              this.move()
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.updateById(row)
            }
          },
          {
            name: '下架',
            title: '下架',
            show: row => {
              return row.state == 'published'
            },
            func: (row, index, tableData) => {
              this.offById(row)
            }
          },
          {
            name: '修改历史',
            title: '修改历史',

            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.$refs.changeHistoryRef.open(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.delFlagById(row)
            }
          }
        ],
        columns: [
          {
            label: '知识标题',
            align: 'center',
            minWidth: 200,

            prop: 'name',
            slotName: 'titleSlot'
          },
          {
            label: '知识编码',
            align: 'center',
            prop: 'code'
          },
          {
            label: '所属目录',
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布人',
            align: 'center',
            prop: 'publishByName'
          },
          {
            label: '发布时间',
            align: 'center',
            prop: 'publishTime'
          },
          {
            label: '知识状态',
            align: 'center',
            prop: 'state',
            render: (text, row, index) => {
              return <span>{text === 'published' ? '已发布' : '已下架'}</span>
            }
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
          },
          {
            label: '知识状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'stateList'
          }
        ],
        listTypes: {
          stateList: [
            { value: 'published', label: '已发布' },
            { value: 'delisted', label: '已下架' }
          ]
        }
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    }
  },
  created() {},
  mounted() {
    this.getSysManager()
  },
  methods: {
    moveTree(val) {
      this.targetCatalogyId = val.id
    },
    move() {
      if (!this.selectionList.length) {
        this.$message.warning('至少选择一条数据')
        return
      }
      this.visibleDialog = true
      this.disableTreeNodeById(this.treeData, this.parentId)
      this.$forceUpdate()
    },
    disableTreeNodeById(nodes, targetId) {
      nodes.forEach(node => {
        if (node.id === targetId) {
          this.$set(node, 'disabled', true)
          node.disabled = true
          return
        }
        if (node.children && node.children.length) {
          this.disableTreeNodeById(node.children, targetId) // 递归搜索子节点
        }
      })
    },
    moveSubmit() {
      if (this.targetCatalogyId === null) {
        this.$message.warning('至少选择一条数据')
        return
      }
      const param = {
        targetCatalogyId: this.targetCatalogyId,
        knowledgeIdList: this.selectionList
      }
      this.$commonPost('knowledge', 'transfer', param).then(res => {
        if (res.code === 200) {
          this.$message.success('知识转移成功')
          this.visibleDialog = false
          this.loadTree(this.orgList)
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
    },
    getSysManager() {
      this.$commonGet('base', 'getSysManager', { sysCode: 'oaGateway' }).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.orgList =
            resp.result &&
            resp.result.map(item => {
              return item.orgId
            })

          this.loadTree(this.orgList)
        } else {
          this.$message.error('获取系统管理员失败')
        }
      })
    },
    lookForAllId(data = [], arr = []) {
      for (const item of data) {
        arr.push(item.id)
        if (item.children && item.children.length) this.lookForAllId(item.children, arr)
      }
      return arr
    },
    loadTree(val) {
      const param = {
        orgId: this.$store.state.user.buss_organ_id,
        orgIdList: val
      }
      this.$commonPost('knowledge', 'adminTreeList', param).then(res => {
        if (res.code == 200) {
          res.result.map(item => {
            if (item.rootFlag) {
              item.disabled = true
            }
          })
          this.treeData = res?.result ?? []
          this.loadData(this.parentId)
          this.$nextTick(() => {
            this.$refs.allTree.setCurrentKey(this.parentId)
          })
        }
      })
    },
    handleClose() {
      this.visibleDialog = false
    },
    loadFavorList() {
      this.$commonGet('knowledge', 'favorCatalogyList').then(res => {
        if (res.code == 200) {
          this.favorList = res?.result ?? []
        }
      })
    },
    checkTree(val) {
      this.parentId = val.id
      this.loadData(val.id)
    },
    loadData(id = this.parentId) {
      const formData = this.getParam()
      if (id) {
        formData.catalogyIdList = id == 1 ? this.lookForAllId(this.treeData) : [id]
        this.tableOption.table.pageNum = 1
      } else {
        formData.catalogyIdList = this.parentId == 1 ? this.lookForAllId(this.treeData) : [id]
      }
      this.$commonPost('knowledge', 'knowledgeAdminPageQuery', formData).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    getParam() {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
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
    //修改
    updateById(row) {
      const query = {
        knowledgeId: row.id,
        type: 'change',
        route: 'manageList'
      }
      this.$router.push({
        path: '/knowledgeCenter/newKnowledge',
        query: query
      })
    },
    //下架
    offById(row) {
      this.$confirm('确认将此知识下架?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('knowledge', 'offById', { id: row.id }).then(res => {
          if (res.code == 200) {
            this.$message.success('下架成功')
            this.loadData(this.parentId)
          }
        })
      })
    },
    //删除
    delFlagById(row) {
      this.$confirm('是否确定删除该知识?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('knowledge', 'delFlagById', { id: row.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
              this.loadData(this.parentId)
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
::v-deep .tr-search-form {
  margin-right: 15px !important;
}
.container {
  height: 100%;
  overflow: hidden !important;
  display: flex;
  .right {
    border-top: none;
    border-bottom: none;
    width: 100%;
  }

  .actionItem {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 5px;
    .actionItemRemove {
      font-size: 10px;
      &:hover {
        color: #3ba8f9;
        cursor: pointer;
      }
    }
    .actionItemLabel {
      &:hover {
        color: #3ba8f9;
        cursor: pointer;
      }
    }
  }
  .left {
    width: 250px;
  }

  .item-title {
    color: #3ba8f9;
    cursor: pointer;
  }
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .buttonSpan {
      display: none;
    }
    &:hover {
      .buttonSpan {
        display: inline;
      }
    }
  }
}
.tree {
  height: 450px !important;
  overflow-y: auto;
}
</style>
