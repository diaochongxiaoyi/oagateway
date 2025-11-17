<template>
  <div>
    <div class="top-title">
      <span class="span-title">模板管理</span>
    </div>
    <tr-search-form
      :form-items="searchFormOps.formItems"
      :list-types="searchFormOps.listTypes"
      :data="searchFormOps.data"
      @reset="handleResetClick"
      @search="handleSearchClick"
    />
    <tr-table
      ref="netDesignTable"
      class="all"
      :table="noticeTempTableOps"
      :columns="noticeTempTableOps.columns"
      :data="noticeTempTableOps.data"
      :page-num="noticeTempTableOps.pageNum"
      :top-buttons="noticeTempTableOps.topButtons"
      :max-height="noticeTempTableOps.maxHeight"
      :page-size="noticeTempTableOps.pageSize"
      :total="noticeTempTableOps.total"
      :row-buttons="noticeTempTableOps.rowButtons"
      show-pagination
      @size-change="handlePageSizeChange"
      @current-change="handlePageNumChange"
      @selection-change="selectionItem"
    >
    </tr-table>
  </div>
</template>
<config>
{
"title": "公告管理"
}
</config>
<script>
import { getDictionaryListFromType, getDictName } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import CardTitle from '@/components/CardTitle.vue'

export default {
  name: 'index',
  components: { CardTitle, IconPicker, AccessoryUpload },
  data() {
    return {
      searchFormOps: {
        data: {},
        listTypes: {
          stateList: getDictionaryListFromType('NoticeStatus'),
          categoryList: []
        },
        formItems: [
          {
            label: '模板名称：',
            prop: 'templateName',
            bind: {
              placeholder: '请输入模板名称',
              clearable: true
            }
          },
          {
            label: '创建人：',
            prop: 'userName',
            bind: {
              placeholder: '请输入创建人',
              clearable: true
            }
          },
          {
            label: '创建时间',
            prop: 'createTime',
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
      noticeTempTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '模板名称',
            prop: 'templateName',
            align: 'center',
            minWidth: '140',
            render: (text, row) => {
              return (
                <span style="cursor:pointer;color: #00afff;" onClick={event => this.handleJumpView(row, 1)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '创建人',
            prop: 'createByName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '创建时间',
            prop: 'createTime',
            align: 'center',
            minWidth: '140'
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.$router.push({
                path: '/innerNotice/addNoticeTemplate',
                query: {
                  id: row.id,
                  type: 'edit'
                }
              })
            }
          },
          {
            name: '删除',
            func: row => {
              this.deleteCategoryItem(row)
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '新增',
            title: '新增',
            type: 'primary',
            func: row => {
              this.$router.push({
                path: '/innerNotice/addNoticeTemplate',
                query: {
                  type: 'add'
                }
              })
            }
          },
          {
            name: '删除',
            title: '删除',
            type: 'primary',
            func: row => {
              this.deleteCategoryItem()
            }
          }
        ],
        firstColumn: {
          type: 'selection',
          width: '80',
          label: '',
          fixed: true
        },
        rowButtonsConfig: {
          width: 180
        }
      },
      currentOrgId: this.$store.state.user.buss_organ_id,
      categoryVisible: false,
      selectItem: []
    }
  },
  mounted() {
    this.getList(true)
  },
  methods: {
    handleJumpView(row) {
      this.$router.push({
        path: '/innerNotice/addNoticeTemplate',
        query: {
          id: row.id,
          type: 'view'
        }
      })
    },
    deleteCategoryItem(row) {
      let param = []
      if (row) {
        param = [row.id]
      } else {
        if (this.selectItem.length === 0) {
          this.$message.error('请选择需要删除的模板')
          return
        }
        param = this.selectItem.map(item => item.id)
      }
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('innerNotice', 'deleteTempNoticeTemp', param).then(res => {
          this.$message.success('删除成功')
          this.getList(true)
        })
      })
    },
    closeDialog() {
      this.form = {
        groupCategoryFlag: 0,
        categoryIcon: null
      }
    },
    submitForm() {
      const param = {
        ownerOrgId: this.currentOrgId,
        ...this.form
      }
      this.$refs['formName'].validate(res => {
        if (res) {
          this.$commonPost('innerNotice', 'saveNoticeCategoryInfo', param).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.categoryVisible = false
              this.getList(true)
            }
          })
        }
      })
    },
    handleResetClick() {
      this.searchFormOps.data = {}
      this.getList(true)
    },
    handleSearchClick() {
      this.getList(true)
    },
    handlePageSizeChange(curPageSize) {
      this.noticeTempTableOps.pageSize = curPageSize
      this.getList()
    },
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params,
        ownerOrgId: this.currentOrgId
      }
      this.$commonGet('innerNotice', 'getNoticeTempList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.noticeTempTableOps.data = res.result.rows
            this.noticeTempTableOps.total = res.result.total
          } else {
            this.noticeTempTableOps.data = []
            this.noticeTempTableOps.total = 0
          }
        }
      })
    },
    handlePageNumChange(curPageNum) {
      this.noticeTempTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.noticeTempTableOps
      const { templateName, userName, createTimeStart, createTimeEnd } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        createTimeStart,
        createTimeEnd,
        templateName,
        userName
      }
    }
  }
}
</script>

<style scoped lang="scss"></style>
