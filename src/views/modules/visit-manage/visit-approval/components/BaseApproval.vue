<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 08:53:00
-->
<template>
  <div>
    <div class="top-title" style="border-top: 10px solid #f1f1f1">
      <span style="padding-left: 30px">{{ title }}</span>
    </div>

    <el-form v-if="type === 'edit'" label-position="left" :model="auditData" style="margin: 30px">
      <el-form-item label="审批决策" prop="approveOption" :rules="[{ required: true, message: '请输入审批决策' }]">
        <el-radio-group v-model="auditData.approveOption">
          <el-radio :label="'AGREE'">同意</el-radio>
          <el-radio :label="'DISAGREE'">不同意</el-radio>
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
        <div style="text-align: right">
          快捷意见：
          <el-radio v-for="item in opinion.radio" :key="item" v-model="auditData.approveContent" :label="item">{{ item }}</el-radio>
          <el-dropdown v-show="opinion.dropDown.length > 0" trigger="click" @command="setOption">
            <span class="el-dropdown-link"> 常用意见<i class="el-icon-arrow-down el-icon--right"></i> </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="item in opinion.dropDown" :key="item" :command="item">{{ item }}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-form-item>
      <!-- <el-form-item label="附件" label-width="40px">
        <accessory-upload v-model="auditData.fileAttachList" :show-upload="true" title="" :limit="5"></accessory-upload>
      </el-form-item> -->
    </el-form>

    <tr-table
      v-else
      class="all"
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
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload'
export default {
  name: 'BaseApproval',
  components: { AccessoryUpload },
  props: {
    type: {
      type: String,
      default: 'edit'
    },
    id: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      title: '审批',
      auditData: {
        approveOption: 'AGREE',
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
            label: '审批时间',
            minWidth: 200,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '审批人',
            minWidth: 150,
            align: 'center',
            prop: 'createByName'
          },
          // {
          //   label: '员工号',
          //   align: 'center',
          //   minWidth: 150,
          //   prop: 'approverNo'
          // },
          // {
          //   label: '部门',
          //   align: 'center',
          //   minWidth: 150,
          //   prop: 'approverDeptName'
          // },
          {
            label: '审批结果',
            align: 'center',
            minWidth: 150,
            prop: 'result',
            render: (text, row) => {
              return <span>{text == 'AGREE' ? '同意' : '不同意'}</span>
            }
          },
          {
            label: '审批意见',
            align: 'center',
            minWidth: 150,
            prop: 'opinion'
          }
          // {
          //   label: '附件',
          //   prop: 'filesId',
          //   minWidth: 200,
          //   render: (number, item) => {
          //     if (item.fileAttachList) {
          //       return item.fileAttachList.map(i => {
          //         return (
          //           <div>
          //             <el-link
          //               onClick={() => {
          //                 this.viewsDetail(i)
          //               }}
          //               type="primary"
          //             >
          //               {i.fileName}
          //             </el-link>
          //           </div>
          //         )
          //       })
          //     } else {
          //       return <span>--</span>
          //     }
          //   }
          // }
        ]
      }
    }
  },
  watch: {},

  mounted() {
    this.getOptionDate()
    this.loadData()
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
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        applyId: this.id
      }
      this.$commonGet('visitManage', 'APPageQuery', params)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    //获取审批意见
    getOptionDate() {
      this.$commonGet('personal', 'pageQuery', {
        pageNum: 1,
        pageSize: 100
      }).then(res => {
        if (res.code === 200) {
          this.opinion.dropDown =
            res.result &&
            res.result.records.map(item => {
              return item.remarkContent
            })
        }
      })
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
