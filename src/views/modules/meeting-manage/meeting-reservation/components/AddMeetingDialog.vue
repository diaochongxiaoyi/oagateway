<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-16 11:44:49
-->
<template>
  <el-dialog
    v-if="infoOption.visible"
    :title="infoOption.title"
    :visible.sync="infoOption.visible"
    :width="infoOption.width"
    @close="handleClose"
  >
    <div>
      <tr-block-form ref="baseInfoForm" :data="formData" :span-size="1" label-width="auto" :form-items="infoOption.formItems">
        <template #meetingroomName>
          <el-input v-model="meetingroomName" readonly placeholder="请输入会议室名称" />
        </template>
        <template #meetingTime>
          <div style="display: flex">
            <el-input v-model="date" style="width: 38%; margin-right: 20px" readonly placeholder="请选择会议时间" />
            <el-time-picker
              v-model="formData.dataRange"
              is-range
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              placeholder="选择时间范围"
              value-format="HH:mm:ss"
              format="HH:mm"
            />
          </div>
        </template>
      </tr-block-form>
    </div>
    <div slot="footer" class="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="submit">预定</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  name: 'AddMeetingDialog',
  props: {
    meetingroomName: {
      type: String,
      default: ''
    },
    roomId: {
      type: Number,
      default: null
    },
    date: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formData: {
        meetingroomName: this.meetingroomName,
        date: this.date,
        dataRange: ['', '']
      },
      infoOption: {
        title: '会议预定',
        visible: false,
        width: '800px',
        formItems: [
          {
            label: '会议室:',
            prop: 'meetingroomName',
            slotName: 'meetingroomName'
          },
          {
            label: '会议时间:',
            prop: 'meetingTime',
            slotName: 'meetingTime'
          }
        ]
      }
    }
  },
  watch: {},
  created() {},
  methods: {
    show() {
      this.infoOption.visible = true
    },
    handleClose() {
      this.infoOption.visible = false
    },
    submit() {
      const [start, end] = this.formData.dataRange
      if (start < '08:00' || end > '18:00' || start > end) {
        this.$message.warning('请选择08:00-18:00之间的时间段')
        return
      }
      const datePrefix = this.date.substring(0, 10) // 获取前十个长度
      this.formData.dataRange = this.formData.dataRange.map(item => {
        return datePrefix + ' ' + item // 拼接日期前缀和时间
      })
      this.$router.push({
        path: '/meetingManage/addMeeting',
        query: {
          type: 'add',
          timeList: this.formData.dataRange,
          roomId: this.roomId
        }
      })
      this.infoOption.visible = false
    }
  }
}
</script>

<style lang="scss" scoped></style>
