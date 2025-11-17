<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的收藏</span>
    </div>
    <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane label="我的发起" name="first"> </el-tab-pane>
      <el-tab-pane label="我的经办" name="second"></el-tab-pane>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="activeName === 'first' ? formOption.formItems : formOption.formItems1"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <opreate-btn-list
        ref="opreateBtnList"
        :btn-data="btnData"
        :btn-id="btnId"
        :docx-id="docxId"
        :is-add-to-class="true"
        @appendToClass="appendToClass"
        @delete="deletees"
      >
      </opreate-btn-list>
      <tr-table
        :class="$parent.leftMenuShow ? 'half' : 'all'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="activeName === 'first' ? tableOption.columns : tableOption.columns1"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        :selection-length="selectionList.length"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #sendTitle="{ scope: scope }">
          <div style="color: #1890ff" class="item-title" @click="toDetail(scope.row, 0, scope.row.status == 3 ? 1 : 0)">
            <span>{{ scope.row.title }} </span><span v-if="scope.row.status == 3" style="color: red">(发起人结束)</span>
          </div>
        </template>
        <template #sendTitle2="{ scope: scope }">
          <div
            :class="['item-title', { 'item-title2': scope.row.readState == 0 }]"
            @click="toDetail(scope.row, 1, scope.row.fileStatus == 3 ? 1 : 0)"
          >
            <span :class="[{ newLeft: scope.row.readState == 0 }]">{{ scope.row.title }} </span
            ><span v-if="scope.row.fileStatus == 3" style="color: red">(发起人结束)</span
            ><span v-if="scope.row.readState == 0" class="new">NEW</span>
          </div>
        </template>
        <template #sendUserSlot="{ scope: scope }">
          <div @click="userInfoVisible = true">
            <i class="el-icon-user-solid sendUserIcon"></i>
            {{ scope.row.senderName }}
          </div>
        </template>
      </tr-table>
    </el-tabs>
  </div>
</template>
<config>
  {
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import OpreateBtnList from './opreate/opreateBtnList.vue'
export default {
  name: 'favorites-list',
  components: {
    CardTitle,
    OpreateBtnList
  },
  data() {
    return {
      isMounted: true,
      docxId: null,
      fileList: [],
      selectionList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [],
        columns: [
          {
            label: '标题',
            minWidth: 350,
            align: 'center',
            prop: 'title',
            slotName: 'sendTitle'
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 150,
            prop: 'sendTime'
          },
          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '发送人数',
            align: 'center',
            minWidth: 100,
            prop: 'receiveNum'
          },
          {
            label: '已阅',
            align: 'center',
            prop: 'readNum'
          },
          {
            label: '已答复',
            align: 'center',
            prop: 'opinionNum'
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum'
          }
        ],
        columns1: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'title',
            slotName: 'sendTitle2'
          },
          {
            label: '单位',
            align: 'center',
            minWidth: 100,
            prop: 'senderCompanyName'
          },
          {
            label: '发件人',
            align: 'center',
            minWidth: 100,
            prop: 'senderName',
            slotName: 'sendUserSlot'
          },
          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '接收时间',
            align: 'center',
            minWidth: 150,
            prop: 'receiveTime'
          },
          {
            label: '阅读',
            align: 'center',
            prop: 'readState',
            render: (text, row) => {
              if (row.readState === 0) {
                return <span>{'未阅'}</span>
              } else {
                return <span>{'已阅'}</span>
              }
            }
          },
          {
            label: '答复',
            align: 'center',
            prop: 'opinionFlag',
            render: (text, row) => {
              if (row.opinionFlag === 0) {
                return <span>{'未答复'}</span>
              } else {
                return <span>{'已答复'}</span>
              }
            }
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum',
            render: (column, row, index) => {
              return <div>{row.attachFileNum}件</div>
            }
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '接收人',
            prop: 'receiveUsername',
            type: 'input'
          },

          {
            label: '发送时间',
            prop: 'sendTime',
            type: 'daterange',
            // begin: 'StartDate',
            // end: 'EndDate',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems1: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '发件人',
            prop: 'senderName',
            type: 'input'
          },
          {
            label: '发件部门',
            prop: 'senderDeptName',
            type: 'input'
          },

          {
            label: '接收时间',
            prop: 'receiveTime',
            type: 'daterange',
            // begin: 'StartDate',
            // end: 'EndDate',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      activeName: 'first',
      btnData: [
        { btnName: '转入流程', btnCode: 'to-flow' },
        { btnName: '转公告', btnCode: 'to-notice' },
        // { btnName: '存档', btnCode: 'to-save' },
        { btnName: '取消收藏', btnCode: 'to-delete' },
        { btnName: '结束', btnCode: 'to-end' }
      ],
      btnId: null
    }
  },
  watch: {
    activeName: {
      handler(val) {
        console.log('activeName')
        this.tableOption.table.pageNum = 1
        this.tableOption.table.pageSize = 10
        this.loadData()
      }
    }
  },
  // mounted() {
  //   this.isMounted = true
  //   console.log('mounted')
  //   this.loadData()
  // },
  activated() {
    console.log('activeLoad')
    this.loadData()
    // if (this.isMounted == false) {
    //   console.log('activeLoad')
    //   this.loadData()
    // }
  },
  methods: {
    handleClick() {
      if (this.activeName === 'first') {
        this.btnData = [
          { btnName: '转入流程', btnCode: 'to-flow' },
          { btnName: '转公告', btnCode: 'to-notice' },
          { btnName: '存档', btnCode: 'to-save' },
          { btnName: '批量删除', btnCode: 'to-delete' },
          { btnName: '结束', btnCode: 'to-end' }
        ]
      } else {
        this.btnData = [
          { btnName: '转入流程', btnCode: 'to-flow', isDone: false },
          { btnName: '转公告', btnCode: 'to-notice' },
          { btnName: '存档', btnCode: 'to-save' },
          { btnName: '批量删除', btnCode: 'to-delete' }
        ]
      }
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      let url = ''
      if (this.activeName == 'first') {
        url = 'pageMyStartFavor'
        params = {
          ...params,
          title: this.formOption.formData.title || this.formOption.formData.title == 0 ? this.formOption.formData.title : null,
          receiveUsername:
            this.formOption.formData.receiveUsername || this.formOption.formData.receiveUsername == 0
              ? this.formOption.formData.receiveUsername
              : null,
          sendTimeStart: this.formOption.formData.sendTime ? this.formOption.formData.sendTime[0] : null,
          sendTimeEnd: this.formOption.formData.sendTime ? this.formOption.formData.sendTime[1] : null
        }
      } else {
        url = 'pageMyAgentFavor'
        params = {
          ...params,
          title: this.formOption.formData.title || this.formOption.formData.title == 0 ? this.formOption.formData.title : null,
          senderName:
            this.formOption.formData.senderName || this.formOption.formData.senderName == 0 ? this.formOption.formData.senderName : null,
          senderDeptName:
            this.formOption.formData.senderDeptName || this.formOption.formData.senderDeptName == 0
              ? this.formOption.formData.senderDeptName
              : null,
          receiveTimeStart: this.formOption.formData.receiveTime ? this.formOption.formData.receiveTime[0] : null,
          receiveTimeEnd: this.formOption.formData.receiveTime ? this.formOption.formData.receiveTime[1] : null
        }
      }

      console.log(this.formOption.formData)
      console.log(params)
      const filteredParam = Object.fromEntries(
        Object.entries(params).filter(
          ([key, value]) => value !== null && value !== undefined && (!(value instanceof Object) || Object.keys(value).length !== 0)
        )
      )
      this.$commonGet('email', url, filteredParam)
        .then(res => {
          if (res.code == 200) {
            this.tableOption.table.data = res?.result?.rows ?? []
            this.tableOption.table.total = res?.result?.total ?? 0
          }
        })
        .finally(() => {
          this.isMounted = false
        })
    },
    //跳转事项详情
    toDetail(val, type, isEnd) {
      let query = {
        id: val.id,
        type: type,
        isEnd: isEnd
      }
      if (this.activeName == 'second') {
        query = {
          id: val.id,
          docexFileId: val.docexFileId,
          type: type,
          isEnd: isEnd
        }
      }
      this.$router.push({
        path: '/innerEmail/favoritesDetails',
        query: query
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row
      // this.btnId = row.map(i => i.id)
      if (this.activeName == 'first') {
        this.btnId = this.selectionList.map(i => i.id)
      } else {
        this.btnId = this.selectionList.map(i => i.docexFileId)
      }
      this.docxId = row.length == 1 ? row[0].docexFileId || row[0].id * 1 : null
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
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
    },
    appendToClass(val) {
      const params = {
        labelId: val,
        type: this.activeName == 'first' ? 'start' : 'agent'
      }
      if (this.activeName == 'second') {
        params.docexFileDetailIdList = this.selectionList.map(i => i.id)
      } else {
        params.docexFileIdList = this.selectionList.map(i => i.id)
      }
      this.$commonPost('email', 'appendMailsToLabel', params).then(res => {
        if (res.code == 200) {
          console.log(res)
          this.$message.success('添加分类成功')
          this.$nextTick(() => {
            this.$refs.opreateBtnList.addToClass = null
          })
        }
      })
    },
    deletees() {
      const params = {}
      if (this.activeName == 'second') {
        params.docexFileDetailIdList = this.selectionList.map(i => i.docexFileDetailId)
        params.type = 'agent'
      } else {
        params.docexFileIdList = this.selectionList.map(i => i.docexFileId)
        params.type = 'start'
      }
      this.$commonPost('email', 'batchCancelFavor', params).then(res => {
        if (res.code == 200) {
          this.$message.success('取消收藏成功')
          this.loadData()
        }
      })
    }
    // deletees() {
    //   let params = {}
    //   let url = ''
    //   if (this.activeName == 'second') {
    //     // params.docexFileDetailIds = this.selectionList.map(i => i.id)
    //     params = this.selectionList.map(i => i.docexFileId)
    //     url = 'detailRecycleUpdateBatch'
    //   } else {
    //     // params.docexFileIds = this.selectionList.map(i => i.id)
    //     params = this.selectionList.map(i => i.id)
    //     url = 'recycleUpdateBatch'
    //   }
    //   this.$commonPost('docexFile', url, params).then(res => {
    //     if (res.code == 200) {
    //       this.$message.success('事项已移至回收箱')
    //       this.loadData()
    //     }
    //   })
    // }
  }
}
</script>

<style lang="scss" scoped>
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.sendUserIcon {
  color: gray;
  &:hover {
    color: #409eff;
    cursor: pointer;
  }
}
.item-title {
  &:hover {
    cursor: pointer;
  }
}
.item-title2 {
  color: black;
  font-weight: 700;
  .newLeft {
    vertical-align: middle;
  }
  .new {
    color: red;
    font-size: 10px;
    font-weight: 400;
    vertical-align: top;
  }
  &:hover {
    cursor: pointer;
  }
}
::v-deep .tr-search-form {
  padding: 0 !important;
}
.half {
  padding-left: 0 !important;
}
</style>
