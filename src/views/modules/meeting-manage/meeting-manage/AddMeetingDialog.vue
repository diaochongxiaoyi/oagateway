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
              v-model="meetingTime"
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
  name: 'add-meeting-dialog',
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
      meetingTime: ['', ''],
      pickerOptions: {
        // 不禁用任何日期
        disabledDate(time) {
          // 禁止选择今天之前的日期
          return time.getTime() < Date.now() - 8.64e7
        }
      },
      formData: {
        date: this.date,
        startTime: null,
        endTime: null
      },
      infoOption: {
        title: '会议占用',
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
  // watch: {
  //   date(newVal) {
  //     if (newVal) {
  //       const [datePart] = newVal.split(' ') // 提取日期部分
  //       const startTime = `${datePart} 00:00`
  //       const endTime = `${datePart} 23:59`
  //       this.meetingTime = [startTime, endTime]
  //     }
  //   }
  // },
  created() {},
  methods: {
    show() {
      this.infoOption.visible = true
    },
    handleClose() {
      this.infoOption.visible = false
    },
    submit() {
      const [start, end] = this.meetingTime
      if (start < '08:00' || end > '18:00' || start > end) {
        this.$message.warning('请选择08:00-18:00之间的时间段')
        return
      }
      this.formData.startTime = this.date.substring(0, 10) + ' ' + this.meetingTime[0]
      this.formData.endTime = this.date.substring(0, 10) + ' ' + this.meetingTime[1]
      // const organidList = Array.from(new Set(JSON.parse(window.sessionStorage.getItem('userRole')).map(item => item.organid)))
      if (this.formData.startTime === '' || this.formData.endTime === '') {
        this.$message.error('请输入会议时间')
      } else {
        const formData = {
          ...JSON.parse(JSON.stringify(this.formData)),
          roomId: this.roomId
        }
        this.$commonPost('my-meeting', 'saveMRO', formData)
          .then(res => {
            if (res.code === 200) {
              this.infoOption.visible = false
              this.$emit('reloadData')
              this.meetingTime = ['', '']
            }
          })
          .catch(console.log)
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
