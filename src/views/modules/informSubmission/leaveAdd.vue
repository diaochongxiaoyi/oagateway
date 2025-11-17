<template>
  <card-title-new :title="title">
    <div class="page">
      <div class="title"></div>
      <div class="content">
        <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="150px" class="ruleForm">
          <el-form-item label="报备类型" prop="type">
            <el-select v-model="ruleForm.type" placeholder="请选择报备类型">
              <el-option v-for="item in tripDictList" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="出差/请假人" prop="approveUserList">
            <base-mut-user-choice
              v-model="ruleForm.approveUserList"
              multiple
              org-id="1"
              @selectData="setApproveUser"
            ></base-mut-user-choice>
          </el-form-item>
          <el-form-item label="请假/出差开始时间" prop="startDate">
            <el-date-picker
              v-model="ruleForm.startDate"
              type="date"
              format="yyyy-MM-dd"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              style="width: 100%"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="请假/出差结束时间" prop="endDate">
            <el-date-picker
              v-model="ruleForm.endDate"
              type="date"
              format="yyyy-MM-dd"
              value-format="yyyy-MM-dd"
              placeholder="选择日期"
              style="width: 100%"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="事由" prop="reason">
            <el-input v-model="ruleForm.reason" type="textarea"></el-input>
          </el-form-item>
          <el-form-item label="报送对象" prop="resolveUserList">
            <base-mut-user-choice
              v-model="ruleForm.resolveUserList"
              multiple
              org-id="1"
              @selectData="setResolveUser"
            ></base-mut-user-choice>
          </el-form-item>
          <el-button style="margin: 50px auto 0; display: block" type="primary" @click="submitForm('ruleForm')">提交</el-button>
        </el-form>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'trip-message',
  components: {
    CardTitleNew
  },
  props: {
    tripMessageId: {
      require: false,
      default: null,
      type: Number
    }
  },
  data() {
    return {
      mode: this.tripMessageId ? 'change' : 'new',
      tripDictList: getDictionaryListFromType('filing_type'),
      ruleForm: {
        type: null,
        approveUserList: [],
        startDate: null,
        endDate: null,
        reason: '',
        resolveUserList: []
      },
      title: '',
      approveUserList: [],
      resolveUserList: [],
      rules: {
        type: [{ required: true, message: '报备类型' }],
        approveUserList: [{ required: true, message: '出差/请假人' }],
        startDate: [{ required: true, message: '请假/出差开始时间' }],
        endDate: [{ required: true, message: '请假/出差结束时间' }],
        reason: [{ required: true, message: '事由' }],
        resolveUserList: [{ required: true, message: '报送对象' }]
      }
    }
  },
  created() {
    if (this.tripMessageId) {
      this.$commonGet('informSubmission', 'getTripById', { id: this.tripMessageId }).then(res => {
        if (res.code === 200) {
          this.ruleForm.type = res?.result?.type ?? ''
          this.ruleForm.startDate = res?.result?.startTime ?? null
          this.ruleForm.endDate = res?.result?.endTime ?? null
          this.ruleForm.reason = res?.result?.reason ?? ''
          this.ruleForm.approveUserList = res?.result?.fillingUserVos.map(i => i.userId).join(',') ?? ''
          this.approveUserList = res?.result?.fillingUserVos ?? []
          this.ruleForm.resolveUserList = res?.result?.receiverUserVos.map(i => i.userId).join(',') ?? ''
          this.resolveUserList = res?.result?.receiverUserVos ?? []
        }
      })
    } else {
      this.$commonGet('informSubmission', 'tripLastReceiver').then(res => {
        if (res.code === 200) {
          this.ruleForm.resolveUserList = res?.result.map(i => i.userId).join(',') ?? ''
          this.resolveUserList = res?.result ?? []
        }
      })
    }
    this.title = `出差请假报备${this.mode === 'new' ? '填写' : '修改'}`
  },
  methods: {
    linkToHome() {
      this.$router.push({
        path: `/informSubmission/leaveList`
      })
    },
    setApproveUser(val) {
      this.approveUserList = val.map(i => {
        return { userId: i.id, userName: i.name }
      })
    },
    setResolveUser(val) {
      this.resolveUserList = val.map(i => {
        return { userId: i.id, userName: i.name }
      })
    },
    submitForm(val) {
      // ruleForm: {
      //   type: null,
      //   approveUserList: [],
      //   resolveUserList: []
      // },
      const params = {
        endTime: this.ruleForm.endDate,
        filingUsers: this.approveUserList,
        reason: this.ruleForm.reason,
        receiverUsers: this.resolveUserList,
        startTime: this.ruleForm.startDate,
        type: this.ruleForm.type
      }
      if (this.tripMessageId) params.id = this.tripMessageId
      this.$refs[val].validate(valid => {
        if (valid) {
          this.$commonPost('informSubmission', this.tripMessageId ? 'tripUpdateById' : 'tripSave', params)
            .then(res => {
              if (res.code === 200) {
                this.$nextTick(() => {
                  this.$refs[val].resetFields()
                  this.$message.success('提交成功')
                  this.linkToHome()
                })
              }
            })
            .catch(err => {
              this.$message.warning('提交失败')
            })
        } else {
          console.log('校验失败')
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  width: calc(100% - 30px);
  height: 100%;
  margin: 10px;
  background-color: #fff;
  border-radius: 10px;
  .title {
    i {
      font-size: 30px;
      vertical-align: middle;
    }
    span {
      margin-left: 40px;
      vertical-align: middle;
    }
  }
  .content {
    width: 100%;
    margin: 20px auto;
  }
}
::v-deep .el-form-item {
  display: inline-block;
  width: 45%;
}
::v-deep .el-select {
  width: 100%;
}
</style>
