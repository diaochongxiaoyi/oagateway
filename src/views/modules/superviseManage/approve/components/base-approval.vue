<template>
  <div>
    <el-tabs v-if="needApproval" v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="审批" name="0"> </el-tab-pane>
      <el-tab-pane label="审批记录" name="1"></el-tab-pane>
      <div v-if="activeName === '0'">
        <el-form label-position="left" :model="auditData">
          <el-form-item label="审批决策" prop="approveOption" :rules="[{ required: true, message: '请输入审批决策' }]">
            <el-radio-group v-model="auditData.approveOption">
              <el-radio :label="0">通过</el-radio>
              <el-radio :label="1">驳回</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="审批意见"
            prop="approveContent"
            :rules="[{ required: auditData.approveOption === 1, message: '请输入审批意见' }]"
          >
            <el-input
              v-model="auditData.approveContent"
              maxlength="240"
              type="textarea"
              :autosize="{ minRows: 4 }"
              placeholder="请输入审批意见"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div v-else>
        <tr-table
          :table="tableOption.table"
          :data="tableOption.table.data"
          :columns="tableOption.columns"
          :page-size="tableOption.table.pageSize"
          :page-num="tableOption.table.pageNum"
          show-pagination
          :total="tableOption.table.total"
          :max-height="tableOption.maxHeight"
          @current-change="logHandleCurrentChange"
          @size-change="logHandleSizeChange"
        />
      </div>
    </el-tabs>
    <el-tabs v-else v-model="activeName" style="margin: 0 30px">
      <el-tab-pane label="审批记录" name="0"> </el-tab-pane>
      <tr-table
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :max-height="tableOption.maxHeight"
        @current-change="logHandleCurrentChange"
        @size-change="logHandleSizeChange"
      />
    </el-tabs>
  </div>
</template>
<config>
  {
      "title": "会议详情",
      "keepAlive": true
  }
</config>
<script>
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'BaseApproval',
  props: {
    needApproval: {
      type: Boolean,
      default: true
    },
    meetingId: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'summary'
    }
  },
  data() {
    return {
      activeName: 0,
      auditData: {
        approveOption: 0,
        approveContent: '',
        fileAttachList: []
      },
      opinion: {
        radio: ['同意', '不同意', '已阅读'],
        dropDown: []
      },

      tableOption: {
        maxHeight: 500,
        table: {
          total: 10,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '操作时间',
            minWidth: 200,
            align: 'center',
            prop: 'approverTime'
          },
          {
            label: '操作者',
            minWidth: 150,
            align: 'center',
            prop: 'approverName'
          },
          {
            label: '员工号',
            align: 'center',
            minWidth: 150,
            prop: 'approverNo'
          },
          {
            label: '部门',
            align: 'center',
            minWidth: 150,
            prop: 'approverDeptName'
          },
          {
            label: '审批状态',
            align: 'center',
            minWidth: 150,
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_approve_state', text)}</span>
            }
          },
          {
            label: '审批说明',
            align: 'center',
            minWidth: 150,
            prop: 'approveContent'
          },
          {
            label: '附件',
            prop: 'filesId',
            minWidth: 200,
            render: (number, item) => {
              if (item.fileAttachList) {
                return item.fileAttachList.map(i => {
                  return (
                    <div>
                      <el-link
                        onClick={() => {
                          this.viewsDetail(i)
                        }}
                        type="primary"
                      >
                        {i.fileName}
                      </el-link>
                    </div>
                  )
                })
              } else {
                return <span>--</span>
              }
            }
          }
        ]
      }
    }
  },
  watch: {
    auditData: {
      handler(val) {
        console.log('val= ', val)
        this.$emit('approvedata', val)
      },
      immediate: true,
      deep: true
    }
  },

  mounted() {
    if (!this.needApproval) {
      this.loadData()
    }
  },
  methods: {
    viewsDetail(val) {
      window.open(val.filePath, '_blank')
    },
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    //加载数据
    loadData() {
      const params = { pageNum: this.tableOption.table.pageNum, pageSize: this.tableOption.table.pageSize, meetingId: this.meetingId }
      this.$commonGet('superviseManage', 'getInspectApproveRecode', params)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    setOption(val) {
      this.$emit('setOption', val)
      this.auditData.approveContent = val
    },
    handleRemove(file, fileAttachList) {
      console.log(file, fileAttachList)
      this.auditData.fileAttachList = [...fileAttachList]
    },
    handlePreview(file) {
      console.log(file)
    },
    handleExceed(files, fileAttachList) {
      this.$message.warning(
        `当前限制选择 5 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileAttachList.length} 个文件`
      )
    },
    beforeRemove(file, fileAttachList) {
      return this.$confirm(`确定移除 ${file.name}？`)
    },
    handleSuccess(response, file, fileAttachList) {
      this.auditData.fileAttachList = [...fileAttachList]
    },
    handleClick() {
      if (this.activeName === '1') {
        this.loadData()
      }
    },
    logHandleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
    },
    logHandleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
  margin-top: 20px;
}
</style>
