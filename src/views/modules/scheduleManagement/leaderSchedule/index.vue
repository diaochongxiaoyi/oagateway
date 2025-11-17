<template>
  <div class="db-design-wrap">
    <div class="leaderList">
      <!-- <div v-for="item in leaderList" :key="item.leaderUserId" class="leader-item">
        <div class="leader-name" @click="changeList(item.leaderUserId)">{{ item.leaderUserName || '--' }}</div>
      </div> -->
      <el-tree :data="leaderList" highlight-current :props="defaultProps" @node-click="changeList"></el-tree>
    </div>
    <div class="calendar-container">
      <div class="schedule-tit">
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
        <div class="nav-container">
          <div v-for="item in scheduleType" :key="item.value" class="nav-item">
            <i class="icon" :class="item.value"></i>
            <span>{{ item.label }}</span>
          </div>
        </div>
        <el-button style="height: 30px; margin: 20px" type="primary" @click="handleClick">创建日程</el-button>
      </div>
      <div class="weekdays">
        <div v-for="(item, index) in weekdays" :key="index" class="item">{{ item }}</div>
      </div>
      <div class="days">
        <div
          v-for="(item, index) in days"
          :key="index"
          class="days-item"
          :class="{ 'is-prev': !item.isCurrentMonth }"
          @click="item.isCurrentMonth && daySelect(item)"
        >
          <div
            class="days-con"
            :class="{
              now: item.isCurrentMonth && item.year === yyyy && item.month === mm && item.day === dd,
              select: item.isCurrentMonth && item.day === currentDay
            }"
          >
            <div>{{ item.day }}</div>

            <!-- ✅ 显示日程 -->
            <div v-if="item.content && item.content.length" class="schedule-list">
              <div v-for="(m, i) in item.content" :key="i" class="schedule-item" @click.stop="pushHY(m, $event)">
                <div class="title">
                  <div class="type-dot" :class="m.type"></div>

                  {{ m.topic }}
                </div>
                <div class="time">{{ m.time }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <add-dialog ref="addDialog" :lead-name="leadInfo.leaderUserName" @submitForm="submitForm" />
    <schedule-detail ref="scheduleDetail" @del="delSchedule" @edit="editSchedule" />
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import addDialog from '../addDialog.vue'
import scheduleDetail from '../scheduleDetail.vue'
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
      leaderList: [],
      userId: '',
      leadInfo: {},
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
      tableDate: [],
      defaultProps: {
        children: 'children',
        label: 'leaderUserName',
        value: 'leaderUserId'
      }
    }
  },
  async mounted() {
    const date = new Date()
    this.yyyy = date.getFullYear()
    this.mm = date.getMonth() + 1
    this.dd = date.getDate()
    await this.loadData(this.yyyy, this.mm)
    this.initDate()
    this.selfLeaderList()
  },
  methods: {
    selfLeaderList() {
      this.$commonGet('scheduleInfo', 'selfLeaderList', {}).then(res => {
        if (res.code === 200 && res.result && Array.isArray(res.result)) {
          this.leaderList = res.result
        }
      })
    },
    async loadData(year, mon) {
      const m = String(mon).padStart(2, '0')
      if (!this.userId) return
      const param = {
        pageNum: 1,
        pageSize: 1000,
        userId: this.userId,
        startTime: `${year}-${m}-01 00:00`,
        endTime: `${year}-${m}-${new Date(year, m, 0).getDate()} 23:59`
      }
      const res = await this.$commonGet('scheduleInfo', 'pageQuery', param)
      if (res.code === 200 && res.result && Array.isArray(res.result.rows)) {
        // ✅ 转换接口数据为 {year, month, day, content}
        this.tableDate = this.transformData(res.result.rows)
      } else {
        this.tableDate = []
      }
    },
    transformData(data) {
      const result = []
      data.forEach(item => {
        const start = new Date(item.startTime)
        const end = new Date(item.endTime)

        // 确保开始时间在结束时间之前
        const sTime = start.getTime()
        const eTime = end.getTime()
        if (eTime < sTime) return

        // 生成每一天的日期对象
        const oneDay = 24 * 60 * 60 * 1000
        for (let t = sTime; t <= eTime; t += oneDay) {
          const d = new Date(t)
          const year = d.getFullYear()
          const month = d.getMonth() + 1
          const day = d.getDate()

          const content = {
            id: item.id,
            scheduleId: item.scheduleId,
            topic: item.topic,
            address: item.address,
            startTime: item.startTime,
            createByName: item.createByName,
            endTime: item.endTime,
            time: `${item.startTime.split(' ')[1]} - ${item.endTime.split(' ')[1]}`,
            userName: item.userName,
            type: item.type,
            description: item.description,
            fileAttachList: item.fileAttachList || [],
            attendeesUserNameList: item.attendeesUserNameList
          }
          // 查找是否已有该天
          const existingDate = result.find(e => e.year === year && e.month === month && e.day === day)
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
        }
      })

      return result
    },
    handleClick() {
      if (!this.leadInfo.leaderUserId) {
        this.$message({
          message: '请选择领导',
          type: 'warning'
        })
        return
      }
      this.$refs.addDialog.showDialog()
    },
    editSchedule(item) {
      this.$refs.addDialog.editDialog(item)
    },
    delSchedule(item) {
      this.$commonPost('scheduleInfo', 'delFlagById', { id: item }).then(res => {
        if (res.code === 200) {
          this.$message({
            message: '删除成功',
            type: 'success'
          })
          this.getList()
        }
      })
    },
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

      // ✅ 当前月的天数
      for (let i = 1; i <= day; i++) {
        this.days.push({ year, month, day: i, isCurrentMonth: true })
      }

      // ✅ 当前月第一天是星期几
      const firstDay = new Date(year, month - 1, 1).getDay()

      // ✅ 上个月数据补充
      const prevMonth = month === 1 ? 12 : month - 1
      const prevYear = month === 1 ? year - 1 : year
      const prevMonthLastDay = new Date(prevYear, prevMonth, 0).getDate()

      for (let j = 0; j < firstDay; j++) {
        this.days.unshift({
          year: prevYear,
          month: prevMonth,
          day: prevMonthLastDay - j,
          isCurrentMonth: false
        })
      }

      // ✅ 合并会议数据
      this.tableDate.forEach(item => {
        this.days.forEach((d, i) => {
          if (item.year == d.year && item.month == d.month && item.day == d.day) {
            this.days[i].content = item.content
          }
        })
      })
    },
    pushHY(val) {
      if (val.type === 'schedule') {
        this.$refs.scheduleDetail.showDialog(val)
      } else if (val.type === 'meeting') {
        this.$router.push({
          path: '/meetingManage/meetingDetail',
          query: { type: 'detail', id: val.id }
        })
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
    changeList(data) {
      this.leadInfo = data
      this.userId = data.leaderUserId
      this.getList()
    },
    // 选择月
    async monthChange() {
      this.days = []
      this.scheduleList = []
      await this.getList()
      this.currentDay = ''
      this.tableDate.forEach(item => {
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
    },
    async submitForm(data) {
      data.startTime = data.departTime[0]
      data.endTime = data.departTime[1]
      data.userId = this.userId
      const api = data.id ? 'updateItem' : 'leaderSave'
      await this.$commonPost('scheduleInfo', api, data).then(async res => {
        if (res.code === 200) {
          this.$message({
            message: '操作成功',
            type: 'success'
          })
          this.$refs.addDialog.resetForm()
          await this.loadData(this.yyyy, this.mm)
          this.initDate()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
$w: 1px;
:deep().el-timeline-item__tail {
  position: absolute;
  border-left: 1 * $w dashed rgba(242, 141, 73, 1);
}
.calendar-container {
  font-family: SourceHanFont;
  .schedule-tit {
    display: flex;
    justify-content: space-between;
  }
  .schedule-head {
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
      min-width: 150px;
    }
  }
  .days {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    width: 100%;
    .days-item {
      width: 14%;
      min-width: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14 * $w;
      font-weight: 400;
      color: #6484ab;
      position: relative;
      .days-con {
        width: 100%;
        padding: 5px;
        overflow: auto;
        height: 150px;
        border-right: 1px solid #ccc;
        border-bottom: 1px solid #ccc;
        cursor: pointer;
        &.now {
          background: rgba(71, 130, 202, 0.25);
        }
        &.select {
        }
      }
      // 第一行加上边框
      &:nth-child(-n + 7) .days-con {
        border-top: 1px solid #ccc;
      }

      // 第一列加上左边框
      &:nth-child(7n + 1) .days-con {
        border-left: 1px solid #ccc;
      }
      &.is-prev {
        .days-con {
          color: #bbb;
          background-color: #fafafa;
          cursor: default;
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
}
.db-design-wrap {
  height: 100%;
  overflow: auto;
  display: flex;
}
.leaderList {
  width: 150px;
  height: 100%;
  min-width: 150px;
  padding: 20px 10px;
  border-right: 10px solid #f1f1f1;
  .leader-name {
    line-height: 40px;
    cursor: pointer;
  }
}
.hy {
  margin-left: 10px;
}
.floating-button {
  position: absolute;
  bottom: 20px;
  right: 20px;
  width: 30px;
  height: 30px;
  background-color: #409eff;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 1000;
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
.nav-container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  background-color: #fff;
  padding: 10px 0;
}

.nav-item {
  display: flex;
  margin: 10px;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.icon {
  width: 20px;
  height: 20px;
  margin-bottom: 4px;
  border-radius: 50%;
}

.nav-item span {
  font-size: 12px;
  color: #333;
}
.schedule-list {
  margin-top: 6px;
  font-size: 12px;
  overflow-y: auto; /* ✅ 只滚动内部内容 */
  .schedule-item {
    margin-bottom: 4px;
    padding: 4px 6px;
    background: rgba(71, 130, 202, 0.15);
    border-radius: 4px;
    .type-dot {
      width: 8px;
      height: 8px;
      margin-top: 2px;
      margin-right: 10px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    cursor: pointer;
    transition: all 0.2s;
    .title {
      font-weight: 500;
      color: #3377ff;
      overflow: hidden;
      white-space: nowrap;
      display: flex;
      text-overflow: ellipsis;
    }
    .time {
      color: #888;
      font-size: 11px;
    }
    &:hover {
      background: rgba(71, 130, 202, 0.3);
    }
  }
}
.schedule {
  background-color: #4285f4;
}
.meeting {
  background-color: #fbbc05;
}
.filing {
  background-color: #ea4335;
}
.leave {
  background-color: #34a853;
}
.workflow {
  background-color: #2727e8;
}
</style>
