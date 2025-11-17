<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-26 16:17:46
-->
<template>
  <div class="container">
    <el-dialog title="文章借阅" :visible.sync="dialogVisible" width="50%" :before-close="handleClose">
      <tr-block-form
        ref="baseInfo"
        :label-width="'100px'"
        :span-size="1"
        :data="baseInfo"
        :rules="rules"
        :form-items="formItems"
        :list-types="listTypes"
      >
        <template #loanStyleSlot>
          <el-select v-model="baseInfo.borrowMethod" placeholder="请选择借阅方式">
            <el-option v-for="item in listTypes.loanList" :key="item.value" :label="item.label" :value="item.value">
              <div class="format-option">
                <span>{{ item.label }}</span>
              </div>
            </el-option>
          </el-select>
        </template>
        <template #loanDescriptionSlot>
          <el-input
            v-model="baseInfo.borrowRemark"
            type="textarea"
            :autosize="{ minRows: 3, maxRows: 6 }"
            placeholder="请输入借阅说明"
            minlength="1"
            maxlength="255"
          >
          </el-input>
        </template>
        <template #loanAuditorSlot>
          <span>{{ catalogyDetails && catalogyDetails.adminUserNameList ? catalogyDetails.adminUserNameList : '未获取到' }}</span>
          <!-- <base-mut-user-choice v-model="baseInfo.borrowApproveUserIds" :org-id="1" @selectData="setUser"></base-mut-user-choice> -->
        </template>
        <template #loanEndTimeSlot>
          <el-radio-group v-model="baseInfo.borrowPeriod" style="display: flex; flex-direction: column; gap: 10px">
            <el-radio label="permanent">永久借阅</el-radio>
            <el-radio label="one_month">一个月</el-radio>
            <el-radio label="one_year">一年</el-radio>
            <div style="display: flex; gap: 5px; align-items: center">
              <el-radio label="custom">自定义时间</el-radio>
              <el-date-picker
                v-if="baseInfo.borrowPeriod == 'custom'"
                v-model="borrowTime"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :picker-options="pickerOptions"
              >
              </el-date-picker>
            </div>
          </el-radio-group>
        </template>
      </tr-block-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          @click="
            dialogVisible = false
            clear()
          "
          >取 消</el-button
        >
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { formatDate } from '@/utils/filters'
export default {
  name: 'article-loan',
  props: {
    type: {
      default: 'first',
      type: String
    }
  },
  data() {
    return {
      borrowTime: '',
      id: null,
      dialogVisible: false,
      catalogyDetails: null,
      pickerOptions: {
        disabledDate(time) {
          // return time.getTime() < Date.now() - 8.64e7
          return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
        }
      },
      baseInfo: {
        borrowMethod: 'view_download',
        borrowRemark: '',
        borrowApproveUserIds: null,
        borrowApproveUserNames: null,
        borrowPeriod: 'permanent'
      },
      rules: {
        borrowMethod: [{ required: true, message: '请选择借阅类型' }],
        borrowRemark: [{ required: true, message: '请输入借阅说明' }]
      },
      formItems: [
        {
          label: '借阅方式',
          prop: 'borrowMethod',
          type: 'select',
          slotName: 'loanStyleSlot'
        },
        {
          label: '借阅说明',
          prop: 'borrowRemark',
          slotName: 'loanDescriptionSlot'
        },
        {
          label: '借阅审核人',
          prop: 'borrowApproveUserIds',
          slotName: 'loanAuditorSlot'
        },
        {
          label: '借阅期限',
          prop: 'borrowPeriod',
          slotName: 'loanEndTimeSlot'
        }
      ],
      listTypes: {
        loanList: [
          { label: '查看/下载', value: 'view_download' },
          { label: '仅查看', value: 'view' }
        ]
      }
    }
  },
  methods: {
    open(row) {
      this.dialogVisible = true
      this.id = this.type == 'first' ? row.id : row.knowledgeId
      console.log(row)
      this.$commonGet('knowledge', 'catalogyGetOneById', { id: Number(row.catalogyId) }).then(res => {
        if (res.code == 200) {
          this.catalogyDetails = res?.result ?? null
        }
      })
    },
    handleClose(done) {
      done()
      this.clear()
    },
    clear() {
      this.baseInfo = {
        borrowMethod: 'view_download',
        borrowRemark: '',
        borrowApproveUserIds: null,
        borrowApproveUserNames: null,
        borrowPeriod: 'permanent'
      }
    },
    submit() {
      this.dialogVisible = false
      const content = {
        ...this.baseInfo,
        knowledgeId: this.id
      }
      if (this.catalogyDetails && this.catalogyDetails.adminUserIdList && this.catalogyDetails.adminUserNameList) {
        content.borrowApproveUserIds = this.catalogyDetails.adminUserIdList
        content.borrowApproveUserNames = this.catalogyDetails.adminUserNameList
      } else {
        this.$message.warning('未获取到审批人，无法借阅')
        return
      }
      if (this.baseInfo.borrowPeriod == 'custom') {
        content.borrowStartTime = formatDate(this.borrowTime[0])
        content.borrowEndTime = formatDate(this.borrowTime[1])
      } else {
        content.borrowPeriod = this.baseInfo.borrowPeriod
      }
      console.log('content', content)
      this.$commonPost('knowledge', 'borrow', content).then(res => {
        if (res.code == 200) {
          this.$message.success('借阅成功')
          this.$emit('loanSuccess')
          this.clear()
        }
      })
    },
    setUser(val) {
      this.baseInfo.borrowApproveUserNames = val.name
      console.log('分享审批人', val)
    }
  }
}
</script>

<style lang="scss" scoped></style>
