<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 10:17:00
-->
<template>
  <el-dialog width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" :title="title" @close="dialogVisible = false">
    <div>
      <el-form label-position="left" :model="auditData" style="margin: 30px">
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
    </div>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="hanldeConfirm">提交</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload'
export default {
  name: 'ApprovalDialog',
  components: { AccessoryUpload },
  props: {
    selectItem: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      title: '来访申请审批',
      auditData: {
        approveOption: 'AGREE',
        approveContent: '',
        fileAttachList: []
      },
      opinion: {
        radio: ['同意', '不同意', '已阅读'],
        dropDown: []
      }
    }
  },
  watch: {},

  mounted() {
    this.getOptionDate()
  },
  methods: {
    show() {
      this.dialogVisible = true
    },
    hanldeConfirm() {
      const { approveOption, approveContent } = this.auditData
      const ids = this.selectItem.map(item => item.applyId)
      const params = {
        ids: ids,
        result: approveOption,
        opinion: approveContent
      }
      this.$commonPost('visitManage', 'processBatch', params).then(res => {
        if (res.code === 200) {
          this.$message.success('审批成功')
          this.$emit('refresh')
          this.dialogVisible = false
        }
      })
    },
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
<style lang="scss" scoped></style>
