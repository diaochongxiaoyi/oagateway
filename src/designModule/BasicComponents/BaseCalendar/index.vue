<template>
  <div class="db-design-wrap">
    <div class="calendar-container">
      <div class="schedule-head">
        <div class="today" @click="toToday">今天</div>
        <div class="select one">
          <el-select v-model="yearModel" class="select" placeholder="" @change="yearChange">
            <el-option v-for="item in years" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>
        <div class="select two">
          <el-select v-model="monthModel" placeholder="" @change="monthChange">
            <el-option v-for="item in months" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>
      </div>
      <div class="weekdays">
        <div v-for="(item, index) in weekdays" :key="index" class="item">{{ item }}</div>
      </div>
      <div class="days">
        <div v-for="(item, index) in days" :key="index" class="days-item" @click="daySelect(item)">
          <div v-if="item.year == yyyy && item.month == mm && item.day == dd" class="days-con" :class="item.day == dd ? 'now' : ''">
            {{ item.day }}
            <div v-if="item.content" class="circle"></div>
          </div>
          <div v-else class="days-con" :class="item.day === currentDay ? 'select' : ''">
            {{ item.day }}
            <div v-if="item.content" class="circle"></div>
          </div>
        </div>
      </div>
      <div class="schedule-list">
        <div class="title">日程安排</div>
        <div v-if="scheduleList && scheduleList.length" class="schedule1">
          <div class="schedule-item">
            <el-timeline>
              <el-timeline-item v-for="(item, index) in scheduleList" :key="index" class="line-item" color="#ffffff" size="large">
                <div class="time">{{ item.time }}</div>
                <div class="circle" :class="item.type">
                  <div class="hy">
                    {{ getTypeName(item.type) }}
                  </div>
                </div>
                <div class="content">
                  <div class="name">{{ item.name }}</div>
                  <div class="site">
                    <i class="el-icon-location-information" />
                    <span class="roomName" @click="pushHY(item)">{{ item.topic }}</span>
                  </div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
        </div>

        <div v-else class="no-data">暂无安排！</div>
      </div>
    </div>

    <el-popover v-model="popoverVisible" placement="top" width="120" trigger="click" popper-class="add-popover">
      <div class="popover-content">
        <div class="popover-item" @click="handleAdd('schedule')"><i class="el-icon-date"></i> 新增日程</div>
        <div class="popover-item" @click="handleAdd('meeting')"><i class="el-icon-s-flag"></i> 新增会议</div>
      </div>

      <template #reference>
        <div class="floating-button">
          <i class="el-icon-plus"></i>
        </div>
      </template>
    </el-popover>
    <add-dialog ref="addDialog" @submitForm="submitForm" />
    <schedule-detail ref="scheduleDetail" :edit-flag="false" />
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import addDialog from '@/views/modules/scheduleManagement/addDialog.vue'
import scheduleDetail from '@/views/modules/scheduleManagement/scheduleDetail.vue'
export default {
  name: 'index',
  components: {
    addDialog,
    scheduleDetail
  },
  data() {
    return {
      scheduleType: getDictionaryListFromType('schedule_type'),
      yyyy: null,
      mm: null,
      dd: null,
      yearModel: null,
      monthModel: null,
      years: [],
      months: [],
      weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
      days: [],
      today: null, //今天
      currentDay: null, // 选中天
      scheduleList: [],
      tableDate: []
    }
  },
  async mounted() {
    const date = new Date()
    this.yyyy = date.getFullYear()
    this.mm = date.getMonth() + 1
    this.dd = date.getDate()
    await this.loadData(this.yyyy, this.mm)
    this.initDate()
  },
  methods: {
    async loadData(year, mon) {
      const m = String(mon).padStart(2, '0')

      const param = {
        pageNum: 1,
        pageSize: 1000,
        startTime: `${year}-${m}-01 00:00`,
        endTime: `${year}-${m}-${new Date(year, m, 0).getDate()} 23:59`
      }
      console.log(param, 'param')
      const res = await this.$commonGet('scheduleInfo', 'selfPageQuery', param)
      if (res.code === 200 && res.result) {
        this.tableDate = this.transformData(res.result.rows)
      }
    },
    transformData(data) {
      const result = []
      data.forEach(item => {
        const year = new Date(item.startTime).getFullYear()
        const month = new Date(item.startTime).getMonth() + 1
        const day = new Date(item.startTime).getDate()

        const content = {
          time: `${item.startTime.split(' ')[1]}-${item.endTime.split(' ')[1]}`,
          name: item.name,
          roomName: item.roomName,
          id: item.id,
          scheduleId: item.scheduleId,
          topic: item.topic,
          address: item.address,
          startTime: item.startTime,
          createByName: item.createByName,
          endTime: item.endTime,
          userName: item.userName,
          type: item.type,
          description: item.description,
          fileAttachList: item.fileAttachList || [],
          attendeesUserNameList: item.attendeesUserNameList
        }

        const existingDate = result.find(entry => entry.year === year && entry.month === month && entry.day === day)

        if (existingDate) {
          existingDate.content.push(content)
        } else {
          result.push({
            year,
            month,
            day,
            content: [content]
          })
        }
      })

      return result
    },
    handleClick(val) {
      if (val === 'meeting') {
        this.$router.push({ path: '/meetingManage/addMeeting', query: { type: 'add' } })
      } else if (val === 'schdule') {
        // this.
      }
    },
    // submitForm(formData) {
    //   this.getList()
    //   // this.$refs.addDialog.submitForm(formData)
    // },
    async getList() {
      // const params = {
      //   year: this.yearModel,
      //   month: this.monthModel
      // }
      await this.loadData(this.yearModel, this.monthModel)
      this.getMonthDayNum(this.yearModel, this.monthModel)
    },
    // 获取当前月的天数、当前月第一天是周几
    getMonthDayNum(year, month) {
      this.days = []
      const d = new Date(year, month, 0)
      const day = d.getDate()
      for (let i = 1; i <= day; i++) {
        this.days.push({ year: year, month: month, day: i })
      }
      d.setDate(1)
      const weekNum = d.getDay()
      for (let j = 0; j < weekNum; j++) {
        this.days.unshift('')
      }
      this.tableDate.forEach(item => {
        this.days.forEach((d, i) => {
          if (item.year == this.yearModel && item.month == this.monthModel) {
            if (item.day == d.day) {
              this.days[i].content = item.content
            }
          }
        })
      })
    },
    handleAdd(type) {
      if (type === 'meeting') {
        this.$router.push({ path: '/meetingManage/addMeeting', query: { type: 'add' } })
      } else if (type === 'schedule') {
        this.$refs.addDialog.showDialog(type)
      }
    },
    pushHY(val) {
      console.log(val, 1)
      if (val.type === 'meeting') {
        this.$router.push({
          path: '/meetingManage/meetingDetail',
          query: {
            type: 'detail',
            id: val.id
          }
        })
      } else if (val.type === 'schedule') {
        this.$refs.scheduleDetail.showDialog(val)
      } else {
        this.$message('等待数据接入')
      }
    },
    // 回到今天
    toToday() {
      this.days = []
      this.yearModel = this.yyyy
      this.monthModel = this.mm
      this.today = this.dd
      this.currentDay = null
      this.tableDate.forEach(item => {
        if (this.yearModel == item.year && this.monthModel == item.month && this.today == item.day) {
          this.scheduleList = item.content
        }
      })
      this.getMonthDayNum(this.yearModel, this.monthModel)
    },
    async submitForm(data) {
      data.startTime = data.departTime[0]
      data.endTime = data.departTime[1]
      data.userId = this.userId
      const api = data.id ? 'updateItem' : 'save'
      await this.$commonPost('scheduleInfo', api, data).then(async res => {
        if (res.code === 200) {
          this.$message({
            message: '操作成功',
            type: 'success'
          })
          this.$refs.addDialog.resetForm()
          this.getList()
        }
      })
    },
    getTypeName(type) {
      const item = this.scheduleType.find(d => d.value === type)
      return item ? item.label : ''
    },
    // 选中天
    daySelect(val) {
      this.currentDay = val.day
      this.scheduleList = val.content
    },
    initDate() {
      this.yearModel = this.yyyy
      this.monthModel = this.mm
      this.today = this.dd
      this.currentDay = null
      this.tableDate.forEach(item => {
        if (this.yearModel == item.year && this.monthModel == item.month && this.today == item.day) {
          this.scheduleList = item.content
        }
      })
      this.selectYear(this.yearModel)
      this.selectMonth(this.monthModel)
      this.getMonthDayNum(this.yearModel, this.monthModel)
    },
    // 选择年
    async yearChange() {
      this.days = []
      this.scheduleList = []
      await this.getList()
      this.tableDate.forEach(item => {
        console.log(this.yearModel, item.year, this.monthModel, item.month, this.dd, item.day)
        if (this.yearModel == item.year && this.monthModel == item.month && this.dd == item.day) {
          this.scheduleList = item.content
        }
      })
    },
    // 选择月
    async monthChange() {
      this.days = []
      this.scheduleList = []
      await this.getList()
      this.currentDay = ''

      console.log(this.currentDay, this.dd, 'days', this.yearModel, this.monthModel)
      this.tableDate.forEach(item => {
        console.log(this.yearModel, item.year, this.monthModel, item.month, this.dd, item.day)
        if (this.yearModel == item.year && this.monthModel == item.month && this.dd == item.day) {
          this.scheduleList = item.content
        }
      })
      const param = {
        day: this.currentDay,
        content: this.scheduleList
      }
      this.daySelect(param)
    },
    selectYear(year) {
      this.years = []
      for (let i = 0; i < 30; i++) {
        this.years.push({ value: year + 1 - i, label: year + 1 - i + '年' })
      }
    },
    selectMonth() {
      this.months = []
      for (let i = 1; i <= 12; i++) {
        this.months.push({ value: i, label: i + '月' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
$w: 100vw / 1920;
:deep().el-timeline-item__tail {
  position: absolute;
  margin-left: 10px;
  border-left: 1 * $w dashed rgba(242, 141, 73, 1);
}
::v-deep .el-timeline-item__tail {
  margin-left: 10px;
}
.calendar-container {
  font-family: SourceHanFont;
  .schedule-head {
    margin-top: 25 * $w;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    font-size: 14 * $w;
    font-weight: 400;
    .today {
      min-width: 30px;
      margin-right: 10 * $w;
      margin-left: 10 * $w;
      cursor: pointer;
      color: #3377ff;
      line-height: 20 * $w;
    }
    .select {
      :deep().el-select {
        line-height: 30 * $w;
      }
      &.one {
        margin-right: 5 * $w;
        :deep().el-input {
          width: 96 * $w;
        }
      }
      &.two {
        :deep().el-input {
          width: 80 * $w;
        }
      }
    }
  }
  .weekdays {
    display: flex;
    font-size: 14 * $w;
    font-weight: 400;
    width: 100%;
    color: #6484ab;
    line-height: 19 * $w;
    margin-top: 19 * $w;
    .item {
      width: 14%;
      text-align: center;
    }
  }
  .days {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    width: 100%;
    .days-item {
      width: 14%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14 * $w;
      font-weight: 400;
      color: #6484ab;
      position: relative;
      .days-con {
        width: 36 * $w;
        line-height: 36 * $w;
        text-align: center;
        cursor: pointer;
        &.now {
          text-align: center;
          width: 36 * $w;
          background: #538fff;
          border-radius: 30 * $w;
          color: #fff;
          box-sizing: border-box;
          line-height: 34 * $w;
        }
        &.select {
          line-height: 34 * $w;
          text-align: center;
          width: 36 * $w;
          border-radius: 30 * $w;
          background: rgba(83, 143, 255, 0.1);
          border: 1 * $w solid #538fff;
          box-sizing: border-box;
        }
      }
      .circle {
        position: absolute;
        bottom: 3 * $w;
        left: 46%;
        width: 5 * $w;
        height: 5 * $w;
        background: #f28d49;
        border-radius: 50%;
      }
    }
  }
  .schedule-list {
    position: relative;
    .title {
      margin: 20 * $w 0 20 * $w 10 * $w;
      font-size: 16 * $w;
      font-weight: 500;
      color: #3d4966;
      line-height: 14 * $w;
    }
    .schedule1 {
      padding: 10px 0;
      max-height: 480px;
      overflow-y: auto;
      &::-webkit-scrollbar {
        display: none;
      }
    }
    .schedule-item {
      margin: 0 8 * $w 0 139 * $w;
      font-size: 14 * $w;
      font-weight: 400;
      .line-item {
        .time {
          position: absolute;
          left: -120 * $w;
          top: 2 * $w;
          color: #3d4966;
          line-height: 14 * $w;
        }
        .circle {
          margin-left: 8px;
          position: absolute;
          left: -20 * $w;
          top: 2 * $w;
          text-align: center;
          background: #fff;
          // color: #f28d49;
          line-height: 20 * $w;
          z-index: 99;
          div {
            border-radius: 10 * $w;
            width: 40 * $w;
            background: rgba(242, 141, 73, 0.11);
          }
        }
        .content {
          margin-left: 20 * $w;
          .name {
            width: 345 * $w;
            padding-right: 5px;
            color: #3d4966;
            line-height: 18 * $w;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
            overflow: hidden;
          }
          .site {
            margin: 8 * $w 0 10 * $w;
            color: #6484ab;
            line-height: 14 * $w;
            .icon {
              width: 10 * $w;
              height: 14 * $w;
              margin-right: 6 * $w;
            }
          }
          .roomName {
            color: rgb(0, 122, 255);
            cursor: pointer;
          }
        }
      }
      .schedule {
        color: #4285f4;
      }
      .meeting {
        color: #fbbc05;
      }
      .filing {
        color: #ea4335;
      }
      .leave {
        color: #34a853;
      }
      .workflow {
        color: #2727e8;
      }
    }
    .no-data {
      margin: 22 * $w;
      text-align: center;
      height: 48 * $w;
      font-size: 22 * $w;

      font-weight: 400;
      color: #cddaea;
      line-height: 20 * $w;
    }
  }
}
.db-design-wrap {
  height: 100%;
  overflow: auto;
}
.hy {
  margin-left: 10px;
  font-size: 12px;
}
.floating-button {
  position: fixed; /* ✅ 改这里 */
  bottom: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  background-color: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3000; /* ✅ 确保浮在最上层 */
  user-select: none;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: background-color 0.3s, transform 0.3s;
}

.floating-button:hover {
  background-color: #66b1ff;
  transform: scale(1.1);
}

.floating-button:active {
  background-color: #3a8ee6;
  transform: scale(0.9);
}
.popover-item {
  cursor: pointer;
  margin: 10px 0;
}
</style>
