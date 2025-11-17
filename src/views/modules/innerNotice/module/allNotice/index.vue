<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ cardTitle }}</span>
    </div>
    <tr-search-form :form-items="formOption.formItems" :data="formOption.formData" @reset="formResetClick" @search="formSearchClick" />
    <tr-table
      ref="table"
      class="paddinglr30"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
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
    </tr-table>
    <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
  </div>
</template>
<config>
{
"title": "内部邮件"
}
</config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import UserMsgDialog from '@/views/modules/innerEmail/opreate/userMsgDialog.vue'
export default {
  name: 'matters2',
  components: {
    CardTitle,
    AccessoryUpload,
    UserMsgDialog
  },
  data() {
    return {
      cardTitle: '通知公告',
      fileList: [],
      selectionList: [],
      userid: null,
      docxId: null,
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [],
        columns: [
          {
            label: '公告名称',
            minWidth: 200,
            align: 'center',
            prop: 'noticeTitle',
            render: (text, row) => {
              if (row.readFlag === 0) {
                return (
                  <span onClick={event => this.toDetail(row, 1)} style="color:#000;font-weight:700;cursor:pointer">
                    <span class="new">NEW</span>
                    <span class="noticeTitleTop">{row.topFlag === 1 ? '[置顶]' : ''}</span>
                    {text}
                  </span>
                )
              } else {
                return (
                  <span style="cursor:pointer" onClick={event => this.toDetail(row, 1)}>
                    <span class="noticeTitleTop">{row.topFlag === 1 ? '[置顶]' : ''}</span> {text}
                  </span>
                )
              }
            }
          },
          {
            label: '发件人',
            align: 'center',
            minWidth: 150,
            prop: 'publisherName',
            render: (text, row) => {
              return (
                <div onClick={event => this.sendUserMsg(row)} class="arrow">
                  <i class="el-icon-user-solid online"></i>
                  <span>{text}</span>
                </div>
              )
            }
          },
          {
            label: '公告分类',
            prop: 'categoryName',
            type: 'select',
            listTypeName: 'categoryList',
            bind: {
              clearable: true
            }
          },
          {
            label: '创建时间',
            align: 'center',
            minWidth: 100,
            prop: 'createTime'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 100,
            prop: 'publishTime'
          },
          {
            label: '失效时间',
            align: 'center',
            minWidth: 100,
            prop: 'expireTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          categoryList: []
        },
        formItems: [
          {
            label: '公告标题：',
            prop: 'noticeTitle',
            type: 'input'
          },
          {
            label: '发件人：',
            prop: 'publisherName',
            type: 'input'
          },
          {
            label: '发布时间：',
            prop: 'publishTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      activeName: this.$route.query.type ? this.$route.query.type : 'all',
      currentOrgId: this.$store.state.user.buss_organ_id
    }
  },
  watch: {
    '$route.query.name'(val) {
      if (val) {
        this.cardTitle = '通知公告' + '>' + this.$route.query.name
      } else {
        this.cardTitle = '通知公告'
      }
      this.loadData(true)
    },
    '$route.query': {
      handler(val) {
        if (val) {
          const { noticeTitle, publisherName, publishTimeStart, publishTimeEnd } = val
          this.formOption.formData = {
            noticeTitle,
            publisherName,
            publishTime: publishTimeStart && [publishTimeStart, publishTimeEnd],
            publishTimeStart,
            publishTimeEnd
          }
          this.getClassListInfo()
        }
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    if (this.$route.query.name) {
      this.cardTitle = '通知公告' + '>' + this.$route.query.name
    }
    // if (this.$route.query) {
    //   const { noticeTitle, publisherName, publishTimeStart, publishTimeEnd } = this.$route.query
    //   this.formOption.formData = {
    //     noticeTitle,
    //     publisherName,
    //     publishTime: publishTimeStart && [publishTimeStart, publishTimeEnd],
    //     publishTimeStart,
    //     publishTimeEnd
    //   }
    // }
    this.getClassListInfo()
  },
  methods: {
    async getClassListInfo() {
      await this.$commonGet('innerNotice', 'getNoticeCategoryAllList').then(res => {
        if (res.code === 200 && res.result.length > 0) {
          const data = res.result
          const _list = []
          data.forEach(item => {
            const obj = {}
            obj.label = item.categoryName
            obj.value = item.id
            _list.push(obj)
          })
          this.formOption.listTypes.categoryList = _list
          this.loadData(true)
        }
      })
    },
    handleClick(val) {
      this.loadData(true)
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.tableOption.table
      const { noticeTitle, publisherName, publishTimeStart, publishTimeEnd } = this.formOption.formData
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        noticeTitle,
        publisherName,
        publishTimeStart,
        publishTimeEnd
      }
    },
    loadData(val) {
      const formData = this.getQueryParams(val)
      if (this.$route.query.id) {
        formData.categoryId = this.$route.query.id
      }
      this.$commonGet('innerNotice', 'allNoticeList', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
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
    toDetail(val, type) {
      this.$router.push({
        path: '/innerNotice/noticeDetail',
        query: {
          id: val.noticeId,
          read: true,
          type: 'view'
        }
      })
    },
    sendUserMsg(val) {
      this.userid = val.publisherId
      this.$refs.userMsgDialog.showDialog()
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
    }
  }
}
</script>

<style lang="scss" scoped>
.online {
  color: #1890ff;
}
.arrow {
  cursor: pointer;
}

.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
  margin-right: 2px;
}
.noticeTitleTop {
  color: #00afff;
}
</style>
