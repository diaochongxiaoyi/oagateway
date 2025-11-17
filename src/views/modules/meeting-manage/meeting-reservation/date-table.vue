<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-18 15:53:44
-->
<template>
  <div class="date-table">
    <card-title-meeting :meetingroom-name="meetingroomName" :number="number" :introduce="introduce" :org-name="orgName">
      <div id="app" class="container">
        <!-- 选择的 -->

        <div v-if="isOverlayVisible" class="overlaySelect" :style="overlayStyle" @dblclick="handleSelect()">
          <el-tooltip class="item" effect="dark" placement="bottom">
            <div slot="content">双击进行下一步</div>
            <span style="color: rgba(0, 0, 0, 0); width: 100%">新建会议</span>
          </el-tooltip>
        </div>

        <!-- 展示的 -->
        <div
          v-for="event in occupancyList"
          :key="event.id"
          class="overlayShow"
          :style="getOverlayStyle(event)"
          @dblclick="handleDoubleClick(event)"
        >
          <el-tooltip class="item" effect="dark" placement="bottom">
            <div slot="content">
              {{
                event.meetingName
                  ? event.meetingInfoVo
                    ? event.meetingInfoVo.reserveUserName + '预定的' + event.meetingName
                    : '已占用'
                  : '已占用'
              }}<br />{{ event.startTime }} 至 {{ event.endTime }}
            </div>
            <span style="color: rgba(0, 0, 0, 0); width: 100%">{{ event.meetingName ? event.meetingName : '已占用' }}</span>
          </el-tooltip>
        </div>
        <!-- 时间 -->
        <div class="time-labels">
          <div v-for="(time, index) in times" :key="index" class="time-label">{{ time.value }}</div>
        </div>
        <!-- 表格 -->
        <div v-for="(item, index) in dateList" :key="index" class="time-selector">
          <div class="date-label">{{ item.title }}</div>
          <div
            v-for="(time, timeIndex) in times"
            v-if="time.id !== times.length - 1"
            :key="timeIndex"
            class="time-slot"
            @click="handleClick(item.id, time.id, $event)"
          ></div>
        </div>
      </div>
    </card-title-meeting>
    <!-- <div class="description">
      <span class="description-item">会议室: {{ meetingroomName }}</span>
      <span class="description-item">建议人数: {{ number }}</span>
      <span class="description-item">介绍: {{ introduce }}</span>
    </div> -->
  </div>
</template>
<config>
</config>
<script>
import dayjs from 'dayjs'
import CardTitleMeeting from '@/components/CardTitleMeeting.vue'
export default {
  name: 'date-table',
  components: {
    CardTitleMeeting
  },
  props: {
    date: {
      type: String,
      default: ''
    },
    meetingroomName: {
      type: String,
      default: ''
    },
    orgName: {
      type: String,
      default: ''
    },
    roomId: {
      type: Number,
      default: null
    },
    number: {
      type: Number,
      default: null
    },
    introduce: {
      type: String,
      default: ''
    },
    occupancyList: {
      type: Array,
      default: () => null
    },
    adminFlag: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isOverlayVisible: false,
      overlayStyle: {
        position: 'absolute',
        backgroundColor: '#409eff',
        zIndex: 2,
        top: '0',
        left: '0',
        width: '0',
        height: '22px'
      },
      dateList: [],
      times: [
        { value: '8:00', id: 0 },
        { value: '', id: 1 },
        { value: '9:00', id: 2 },
        { value: '', id: 3 },
        { value: '10:00', id: 4 },
        { value: '', id: 5 },
        { value: '11:00', id: 6 },
        { value: '', id: 7 },
        { value: '12:00', id: 8 },
        { value: '', id: 9 },
        { value: '13:00', id: 10 },
        { value: '', id: 11 },
        { value: '14:00', id: 12 },
        { value: '', id: 13 },
        { value: '15:00', id: 14 },
        { value: '', id: 15 },
        { value: '16:00', id: 16 },
        { value: '', id: 17 },
        { value: '17:00', id: 18 },
        { value: '', id: 19 },
        { value: '18:00', id: 20 }
      ],
      coordinates: [],
      startTime: '',
      endTime: '',
      //0:无状态   1：选中状态   2：我预定的   3：占用
      selections: Array.from({ length: 3 }, () => Array(20).fill(0)) // 用于记录每行的选中状态
    }
  },
  computed: {},
  watch: {
    date: {
      handler(val) {
        this.dateList = []
        for (let i = 0; i < 7; i++) {
          this.dateList.push({
            id: i,
            title: dayjs(dayjs(val).add(i, 'day')).format('MM月DD日')
          })
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  methods: {
    //时间
    timeToMinutes(timeString) {
      // 使用正则表达式提取时间部分
      const timeOnly = timeString.match(/\d{2}:\d{2}/)[0]
      const [hours, minutes] = timeOnly.split(':').map(Number)
      // 将小时转换为分钟并加上原有的分钟
      return hours * 60 + minutes
    },
    //单击事件
    handleClick(index, colIndex, event) {
      this.isOverlayVisible = true
      const rect = event.target.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (this.coordinates.length === 2 || (this.coordinates.length === 1 && this.coordinates[0].index !== index)) {
        this.coordinates = []
      }
      this.coordinates.push({ index: index, x: x + colIndex * 50, y: y + index * 22 })
      const left = this.coordinates.length === 1 ? this.coordinates[0].x : Math.min(this.coordinates[0].x, this.coordinates[1].x)
      const right = this.coordinates.length === 1 ? this.coordinates[0].x : Math.max(this.coordinates[0].x, this.coordinates[1].x)
      this.overlayStyle.top = index * 54 + 38 + 'px'
      this.overlayStyle.left = Math.floor(left / 50) * 50 + 80 + 'px'
      this.overlayStyle.width = this.coordinates.length === 1 ? '50px' : (Math.ceil(right / 50) - Math.floor(left / 50)) * 50 + 'px'
      const beginTime = dayjs(dayjs(this.date).add(index, 'day')).format('YYYY-MM-DD') + ' 08:00'
      this.startTime = dayjs(dayjs(beginTime).add(Math.floor(left / 50) * 0.5, 'hour')).format('YYYY-MM-DD HH:mm')
      this.endTime = dayjs(dayjs(beginTime).add(Math.ceil(right / 50) * 0.5, 'hour')).format('YYYY-MM-DD HH:mm')
    },
    //双击事件
    handleSelect() {
      if (!this.adminFlag) {
        this.$router.push({
          path: '/meetingManage/addMeeting',
          query: {
            type: 'add',
            timeList: [this.startTime, this.endTime],
            roomId: this.roomId
          }
        })
      } else {
        this.$router.push({
          path: '/meetingManage/occupancyDetail',
          query: {
            timeList: [this.startTime, this.endTime],
            roomId: this.roomId
          }
        })
      }
    },
    handleDoubleClick(event) {
      if (!this.adminFlag) {
        this.$router.push({
          path: '/meetingManage/meetingroomDetail',
          query: {
            type: 'detail',
            id: event.meetingId,
            meetingType: '1',
            personal: event.selfFlag === 0 ? false : true,
            thirdMeetingNumber: event.meetingInfoVo.thirdMeetingNumber,
            intoMeeting: event.state
          }
        })
      } else {
        this.$router.push({
          path: event.type === 0 ? '/meetingManage/meetingManageDetail' : '/meetingManage/occupancyDetail',
          query: {
            type: 'detail',
            id: event.type === 0 ? event.meetingId : event.id,
            meetingType: '1'
          }
        })
      }
    },
    // 计算覆盖层的样式
    getOverlayStyle(event) {
      const startHour = this.timeToMinutes(event.startTime)
      const endHour = this.timeToMinutes(event.endTime)
      // const nowDay = parseInt(this.date.split('-')[2], 10)
      // const eventDay = parseInt(event.belongDate.split('-')[2], 10)
      const nowDay = dayjs(this.date)
      const eventDay = dayjs(event.belongDate)
      const daysDiff = eventDay.diff(nowDay, 'day')
      return {
        position: 'absolute',
        // top: `${(eventDay - nowDay) * 54 + 38}px`,
        top: `${daysDiff * 54 + 38}px`,
        left: `${((startHour - 480) / 30) * 50 + 80}px`, // 根据位置计算 left
        width: `${((endHour - startHour) / 30) * 50}px`, // 根据长度计算 width
        height: '22px', // 高度填满时间槽
        backgroundColor: event.selfFlag === 1 && !this.adminFlag && event.type === 0 ? ' #e6a23c' : '#828282',
        zIndex: 1
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-top: 30px;
  margin-left: 30px;
  position: relative;
}
.time-selector {
  display: grid;
  grid-template-columns: 80px repeat(22, 50px);
  position: relative;
  margin-bottom: 32px;
}
.time-slot {
  width: 50px;
  height: 22px;
  text-align: center;
  line-height: 22px;
  background-color: #409eff;
  opacity: 0.1;
  cursor: pointer;
}

.date-label {
  // font-weight: bold;
  font-size: 14px;
  // text-align: center;
  margin-top: 4px;
}
.time-labels {
  display: grid;
  grid-template-columns: repeat(22, 50px);
  margin-left: 60px;
}
.time-label {
  text-align: center;
  font-size: 14px;
  position: relative;
  color: #aaa4a4;
  margin-bottom: 24px;
}
.overlaySelect {
  border-radius: 15px;
  position: absolute;
  // background-color: #409eff; /* 半透明橙色 */
  cursor: pointer;
  // z-index: 2; /* 确保在上面 */
}
.overlayShow {
  border-radius: 15px;
  // border: 1px solid #0d0d0d;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  justify-content: center;
  align-items: center;
  // position: absolute;
  z-index: 1; /* 确保在上面 */
  cursor: pointer;
  // background-color: #e6a23c;
}
</style>
