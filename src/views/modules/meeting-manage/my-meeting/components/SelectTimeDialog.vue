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
      <el-tabs v-model="activeName">
        <el-tab-pane label="选择会议日期" name="first">
          <el-date-picker
            v-model="date"
            value-format="yyyy-MM-dd"
            format="yyyy-MM-dd"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            :picker-options="{
              disabledDate(time) {
                return time.getTime() < Date.now() - 8.64e7
              }
            }"
          >
          </el-date-picker>
        </el-tab-pane>
        <el-tab-pane label="选择会议时间" name="second">
          <div style="display: flex">
            <el-time-picker
              v-model="startTime"
              value-format="HH:mm"
              format="HH:mm"
              style="width: 40%"
              :picker-options="{
                selectableRange: '08:00:00 - 18:00:00'
              }"
            >
            </el-time-picker>
            <span style="padding: 6px 15px"> 至 </span>
            <el-time-picker
              v-model="endTime"
              value-format="HH:mm"
              format="HH:mm"
              style="width: 40%"
              :picker-options="{
                selectableRange: `${startTime}:00 - 18:00:00`
              }"
            >
            </el-time-picker>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div slot="footer" class="footer">
      <el-button type="primary" icon="el-icon-check" @click="submit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import dayjs from 'dayjs'
export default {
  name: 'SelectTimeDialog',
  props: {
    meetingTime: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      activeName: 'first',
      date: dayjs(new Date()).format('YYYY-MM-DD'),
      startTime: '08:00',
      endTime: '08:30',
      infoOption: {
        title: '选择会议时间',
        visible: false,
        width: '400px'
      }
    }
  },
  watch: {
    meetingTime: {
      handler(val) {
        if (val.length > 0) {
          this.date = dayjs(val[0]).format('YYYY-MM-DD')
          this.startTime = dayjs(val[0]).format('HH:mm')
          this.endTime = dayjs(val[1]).format('HH:mm')
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {},
  methods: {
    show() {
      this.infoOption.visible = true
    },
    handleClose() {
      this.infoOption.visible = false
    },
    submit() {
      if (this.date && this.startTime && this.endTime) {
        const startTime = this.date + ' ' + this.startTime
        const endTime = this.date + ' ' + this.endTime
        this.$emit('getMeetingTime', { startTime, endTime })
        this.infoOption.visible = false
      } else if (!this.date && !this.startTime && !this.endTime) {
        this.$emit('getMeetingTime', null)
        this.infoOption.visible = false
      } else {
        this.$message.error('请正确输入会议日期和时间')
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
