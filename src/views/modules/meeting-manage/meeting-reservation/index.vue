<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-16 19:24:27
-->
<template>
  <div style="width: 100%">
    <div class="top-title">
      <span class="span-title">会议预定</span>
      <div class="tab-container">
        <div class="tab-item" :class="{ active: activeTab === 'timeline' }" @click="switchTab('timeline')">时间轴视图</div>
        <div class="tab-item" :class="{ active: activeTab === 'table' }" @click="switchTab('table')">表格视图</div>
      </div>
    </div>
    <div v-if="activeTab === 'timeline'" class="time-view">
      <div class="search-bar">
        <span class="search-item">
          会议室：<el-select v-model="searchData.roomId" clearable style="width: 240px; margin-left: 10px" @change="loadData()">
            <el-option-group v-for="group in meetingroomList" :key="group.label" :label="group.label">
              <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-option-group>
          </el-select>
        </span>
        <span class="date-item"
          >日期:
          <el-button type="primary" plain style="margin-right: 9px; margin-left: 10px" @click="doPreOrNextMonthDay('pre', 'day')"
            >前一日</el-button
          >
          <el-date-picker
            v-model="searchData.startTime"
            type="date"
            placeholder="选择日期"
            style="width: 140px; margin-right: 10px"
            value-format="yyyy-MM-dd HH:mm"
            :clearable="false"
            @change="getData"
          >
          </el-date-picker>
          <el-button type="primary" plain @click="doPreOrNextMonthDay('next', 'day')">后一日</el-button>
        </span>
        <div class="block-item">
          <span class="block-span">
            <div style="border-radius: 15px; width: 40px; height: 24px; background-color: #409eff; margin-right: 8px"></div>
            已选择</span
          >
          <span class="block-span">
            <div style="border-radius: 15px; width: 40px; height: 24px; background-color: #e6a23c; margin-right: 8px"></div>
            我预定</span
          >
          <span class="block-span">
            <div style="border-radius: 15px; width: 40px; height: 24px; background-color: #409eff; opacity: 0.1; margin-right: 8px"></div>
            可选择</span
          >
          <span class="block-span">
            <div style="border-radius: 15px; width: 40px; height: 24px; background-color: #909399; margin-right: 8px"></div>
            已预定</span
          >
        </div>
      </div>
      <div class="date-table">
        <div v-for="item in occupancyList" :key="item.id">
          <date-table
            :date="searchData.startTime"
            :meetingroom-name="item.name"
            :number="item.supportNum"
            :org-name="item.orgName"
            :introduce="item.description"
            :occupancy-list="item.roomOccupyList"
            :room-id="item.id"
            :admin-flag="false"
          ></date-table>
        </div>
      </div>
    </div>
    <div v-else class="table-view">
      <div class="search-bar">
        <span class="search-item">
          会议室：
          <el-tooltip :content="selectedRoomNames || '请选择'" placement="top"
            ><el-select
              v-model="searchData1.roomIdList"
              multiple
              clearable
              collapse-tags-tooltip
              collapse-tags
              style="width: 240px; margin-left: 10px"
              @change="loadData()"
            >
              <el-option-group v-for="group in meetingroomList" :key="group.label" :label="group.label">
                <el-option v-for="item in group.options" :key="item.value" :label="item.label" :value="item.value" />
              </el-option-group>
            </el-select>
          </el-tooltip>
        </span>
        <span class="date-item"
          >日期:
          <el-radio-group v-model="tabPosition" style="margin-right: 20px">
            <el-radio-button label="today">今天</el-radio-button>
            <el-radio-button label="thisWeek">本周</el-radio-button>
            <el-radio-button label="twoWeek">双周</el-radio-button>
          </el-radio-group>
          <el-date-picker
            v-model="timeRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm"
            @change="getData1"
          >
          </el-date-picker>
        </span>
      </div>
      <el-button type="primary" style="margin-left: 30px" @click="exportData">导出</el-button>
      <div class="custom-table">
        <!-- 表格头部 -->
        <div class="table-header">
          <div class="header-cell1"></div>
          <!-- 左上角空白单元格 -->
          <div v-for="room in uniqueRoomNames" :key="room.id" class="header-cell">
            <el-tooltip class="item" effect="dark" :content="room.name" placement="top-start">
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block">{{ room.name }}</span>
            </el-tooltip>
          </div>
        </div>
        <!-- 表格主体 -->
        <div class="table-body">
          <div v-for="(row, index) in groupedData" :key="index" class="table-row">
            <div class="row-header">{{ row.date }}</div>
            <div
              v-for="(room, roomIndex) in uniqueRoomNames"
              :key="roomIndex"
              class="table-cell meeting-cell"
              @click="addMeeting(room, row)"
            >
              <!-- 遍历展示所有 meetingName -->
              <div
                v-for="(meeting, meetingIndex) in getMeetingList(row.data, room.id)"
                :key="meetingIndex"
                class="meeting-item"
                @click="gotoDetail(meeting, $event)"
              >
                <div class="blue-bar"></div>
                <div class="meeting-info">
                  <span
                    >{{ meeting.startTime.split(' ')[1] }}--{{ meeting.endTime.split(' ')[1] }} {{ meeting.reserveDeptName }}
                    <i
                      class="el-icon-user-solid online"
                      style="color: #409eff; margin-left: 5px; margin-right: 3px; cursor: pointer"
                      @click.stop="sendUserMsg(meeting, $event)"
                    ></i
                    >{{ meeting.reserveUserName }}</span
                  >
                  <span class="meeting-name"> 会议名称: {{ meeting.meetingName }} </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <add-meeting-dialog ref="addMeetingDialog" :room-id="roomId" :date="date" :meetingroom-name="meetingroomName"></add-meeting-dialog>
      <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
    </div>
  </div>
</template>
<config>
  {
      "title": "会议预定",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { downloadFn } from '@/utils/filters'
import dayjs from 'dayjs'
import DateTable from './date-table.vue'
import UserMsgDialog from '../../innerEmail/opreate/userMsgDialog.vue'
import AddMeetingDialog from './components/AddMeetingDialog.vue'
export default {
  name: 'index',
  components: {
    CardTitle,
    DateTable,
    UserMsgDialog,
    AddMeetingDialog
  },
  data() {
    return {
      searchData: {
        pageNum: 1,
        pageSize: 100,
        roomId: null,
        startTime: dayjs(new Date()).format('YYYY-MM-DD') + ' 00:00',
        endTime: dayjs(dayjs(new Date()).add(7, 'day')).format('YYYY-MM-DD') + ' 00:00'
      },
      timeRange: [
        dayjs().startOf('week').add(1, 'day').format('YYYY-MM-DD 00:00'),
        dayjs().endOf('week').add(1, 'day').format('YYYY-MM-DD 00:00')
      ],
      searchData1: {
        roomIdList: [],
        startTime: dayjs().startOf('week').add(1, 'day').format('YYYY-MM-DD 00:00'),
        endTime: dayjs().endOf('week').add(1, 'day').format('YYYY-MM-DD 00:00')
      },
      meetingroomList: [],
      occupancyList: [],
      tableData: [],
      activeTab: 'timeline',
      tabPosition: 'thisWeek',
      userid: null,
      roomId: null,
      meetingroomName: '',
      date: ''
    }
  },
  computed: {
    selectedRoomNames() {
      return this.searchData1.roomIdList
        .map(id => {
          const room = this.meetingroomList.find(item => item.id === id)
          return room ? room.name : id
        })
        .join(', ')
    },
    // 对 tableData 数据进行分组处理
    groupedData() {
      const grouped = {}
      // 假设 tableData 是一个对象，键为类似 2025-04-28/3 的字符串，值为会议信息数组
      for (const key in this.tableData) {
        const [date, roomId] = key.split('/')
        if (!grouped[date]) {
          // 使用 dayjs 获取周几信息
          const dayOfWeek = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dayjs(date).day()]
          grouped[date] = { date: `${date} (${dayOfWeek})`, data: {} }
        }
        grouped[date].data[roomId] = this.tableData[key]
      }
      // 将分组后的数据按日期升序排序
      return Object.values(grouped).sort((a, b) => {
        // 提取原始日期进行排序
        const dateA = a.date.split(' (')[0]
        const dateB = b.date.split(' (')[0]
        return new Date(dateA) - new Date(dateB)
      })
    },
    // 获取唯一的会议室名称并按 id 排序
    uniqueRoomNames() {
      const roomIds = new Set()
      for (const key in this.tableData) {
        const [date, roomId] = key.split('/')
        roomIds.add(roomId)
      }
      // 扁平化 meetingroomList 的所有 options
      const allRooms = (this.meetingroomList || []).reduce((arr, group) => {
        return arr.concat(group.options || [])
      }, [])
      return Array.from(roomIds)
        .sort((a, b) => a - b)
        .map(roomId => {
          const room = allRooms.find(item => String(item.value) === String(roomId))
          return room ? { id: room.value, name: room.label } : { id: roomId, name: roomId }
        })
    }
  },
  watch: {
    tabPosition: {
      handler(val) {
        if (val) {
          this.timeRange = ''
          if (val === 'today') {
            this.searchData1.startTime = dayjs(new Date()).format('YYYY-MM-DD 00:00')
            this.searchData1.endTime = dayjs(new Date()).format('YYYY-MM-DD 00:00')
          } else if (val === 'thisWeek') {
            this.searchData1.startTime = dayjs().startOf('week').add(1, 'day').format('YYYY-MM-DD 00:00')
            this.searchData1.endTime = dayjs().endOf('week').add(1, 'day').format('YYYY-MM-DD 00:00')
          } else if (val === 'twoWeek') {
            this.searchData1.startTime = dayjs().startOf('week').add(1, 'day').format('YYYY-MM-DD 00:00')
            this.searchData1.endTime = dayjs().endOf('week').add(8, 'day').format('YYYY-MM-DD 00:00')
          }
          this.timeRange = [this.searchData1.startTime, this.searchData1.endTime]
          this.loadData()
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.getAllRoom()
    this.loadData()
  },
  methods: {
    // 跳转到会议室详情页
    gotoDetail(room, event) {
      event.stopPropagation()

      if (room.meetingName === '已占用') {
        this.$message.warning('会议室已被占用')
        return
      }
      this.$router.push({
        path: '/meetingManage/meetingroomDetail',
        query: {
          type: 'detail',
          id: room.meetingId,
          meetingType: '1',
          personal: room.selfFlag === 0 ? false : true,
          thirdMeetingNumber: room.meetingInfoVo.thirdMeetingNumber,
          intoMeeting: room.state
        }
      })
    },
    async exportData() {
      const params = this.activeTab === 'timeline' ? this.searchData : JSON.parse(JSON.stringify(this.searchData1))

      const param = {
        ...this.searchData1
      }
      this.$commonPost('my-meeting', 'reserveNewPageExport', param, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          downloadFn(res.data, '会议列表.xlsx')
        }
      })
    },
    // 跳转到添加会议页
    addMeeting(room, row) {
      console.log(111, room, row)
      this.roomId = room.id
      this.meetingroomName = room.name
      this.date = row.date
      this.$refs.addMeetingDialog.show()
    },
    // 跳转到用户消息页
    sendUserMsg(val, event) {
      event.stopPropagation()
      this.userid = val.userId
      this.$refs.userMsgDialog.showDialog()
    },
    // 获取指定会议室的会议列表
    getMeetingList(data, roomId) {
      console.log(data, roomId, 999)
      if (data[roomId] && data[roomId].length > 0) {
        return data[roomId]
      }
      return []
    },
    // 获取指定会议室的会议信息
    getMeetingInfo(data, roomId) {
      if (data[roomId] && data[roomId].length > 0) {
        return data[roomId].map(meeting => meeting.meetingName).join(', ')
      }
      return ''
    },
    // 切换标签页
    switchTab(tab) {
      this.activeTab = tab
      this.loadData()
    },
    // 切换日期
    handleCurrentChange(val) {
      this.searchData.pageNum = val
      this.loadData()
    },
    //获取所有会议室
    async getAllRoom() {
      try {
        this.$commonPost('my-meeting', 'all')
          .then(res => {
            if (res.code === 200) {
              // 按 orgName 分组
              const groupMap = {}
              ;(res.result ?? []).forEach(item => {
                if (!groupMap[item.orgName]) {
                  groupMap[item.orgName] = {
                    label: item.orgName,
                    options: []
                  }
                }
                groupMap[item.orgName].options.push({
                  value: item.id,
                  label: item.name
                })
              })
              // 转为数组
              const groupedOptions = Object.values(groupMap)
              // 如果需要“全部”选项
              this.meetingroomList = [...groupedOptions]
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },

    //加载数据
    async loadData() {
      try {
        const params =
          this.activeTab === 'timeline'
            ? this.searchData
            : {
                ...this.searchData1,
                roomIdList: (this.searchData1.roomIdList || []).filter(id => id)
              }

        const apiName = this.activeTab === 'timeline' ? 'reservePageQuery' : 'reserveNewPageQuery'
        this.$commonPost('my-meeting', apiName, params)
          .then(res => {
            if (res.code === 200) {
              if (this.activeTab === 'table') {
                this.tableData = res.result
              } else {
                this.occupancyList = (res.result.rows || []).slice().reverse()
                console.log('occupancyList', this.occupancyList)
              }
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },
    //切换日期
    doPreOrNextMonthDay(type, unit) {
      const startTime = this.searchData.startTime
      const endTime = this.searchData.endTime
      if (startTime === '') {
        return
      }
      this.searchData.startTime =
        type === 'pre'
          ? dayjs(dayjs(startTime).subtract(1, unit)).format('YYYY-MM-DD') + ' 00:00'
          : dayjs(dayjs(startTime).add(1, unit)).format('YYYY-MM-DD') + ' 00:00'
      this.searchData.endTime =
        type === 'pre'
          ? dayjs(dayjs(endTime).subtract(1, unit)).format('YYYY-MM-DD') + ' 00:00'
          : dayjs(dayjs(endTime).add(1, unit)).format('YYYY-MM-DD') + ' 00:00'
      this.loadData()
    },
    //获取起始日期和结束日期
    getData(value) {
      this.searchData.endTime = dayjs(dayjs(value).add(7, 'day')).format('YYYY-MM-DD') + ' 00:00'
      this.occupancyList = []
      this.loadData()
    },
    //获取起始日期和结束日期
    getData1(value) {
      this.tabPosition = ''
      this.searchData1.startTime = value[0]
      this.searchData1.endTime = value[1]
      this.loadData()
    }
  }
}
</script>

<style lang="scss" scoped>
.top-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tab-container {
  display: flex;
  background-color: #f1f1f1;
  border-radius: 4px;
  margin-right: 30px;
  font-size: 12px;
  font-weight: normal;
}

.tab-item {
  color: #666;
  margin: 5px;
  padding: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.tab-item.active {
  color: #000;
  background-color: white;
  border-radius: 4px;
}
.custom-table {
  border-left: 1px solid #ddd;
  margin: 15px 30px 30px 30px;
  overflow: auto;
  // width: 100%;
}

.table-header {
  display: flex;
  // justify-content: center;
  align-items: center;
  background-color: rgb(222, 226, 237);
  border-bottom: 1px solid #ddd;
  height: 36px;
  width: fit-content;
}

.header-cell {
  // flex: 1;
  padding: 5px;
  text-align: center;
  border-right: 1px solid #ddd;
  color: rgb(51, 51, 51);
  font-weight: 600;
  font-size: 14px;
  overflow: hidden;
  min-width: 280px;
}
.header-cell1 {
  width: 150px;
  padding: 10px;
  text-align: center;
  border-right: 1px solid #ddd;
  color: rgb(51, 51, 51);
  font-weight: 600;
}

.table-body {
  display: flex;
  flex-direction: column;
  width: fit-content;
}

.table-row {
  display: flex;
  border-bottom: 1px solid #ddd;
}

.row-header {
  width: 150px;
  padding: 10px;
  text-align: center;
  border-right: 1px solid #ddd;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  // background-color: #f1f1f1;
}

.table-cell {
  // flex: 1;
  width: 280px;
  padding: 10px;
  text-align: center;
  border-right: 1px solid #ddd;
}
.table-cell.meeting-cell {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  padding: 10px;
  min-width: 280px;
  cursor: pointer;
}
.meeting-cell:hover {
  background-color: #f9f9f9;
}
.meeting-item {
  display: flex;
  background-color: #ffffff;
  border-radius: 4px;
  padding: 5px;
  text-align: center;
  width: 100%;
  transition: background-color 0.3s;
}

.meeting-item:hover {
  background-color: #e0dada;
}

.meeting-item span {
  display: block;
}
.blue-bar {
  width: 3px;
  height: 100%;
  background-color: #409eff;
  margin-right: 10px;
}

.meeting-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  font-size: 14px;
  color: #333;
  gap: 5px;
}

.meeting-info span {
  display: line-block;
  line-height: 17px;
}
.meeting-name {
  color: #666;
  margin-top: 5px;
  display: inline-block;
}
.search-bar {
  margin-bottom: 15px !important;
}
</style>
