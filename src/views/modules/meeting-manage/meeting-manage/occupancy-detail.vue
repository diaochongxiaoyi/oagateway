<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 09:41:40
-->
<template>
  <div>
    <div class="btnList" style="text-align: left; padding: 15px 0 15px 30px; border-bottom: 10px solid #f1f1f1">
      <!-- <el-button @click="cancel()">取消</el-button> -->
      <el-button v-if="!isDetail" @click="save()">保存</el-button>
      <el-button v-if="isDetail && editFlag" @click="editFlag = false">调整</el-button>
      <el-button v-if="isDetail && !editFlag" @click="change()">确认调整</el-button>
      <el-button @click="returnToIndex()">返回</el-button>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="2"
      :form-items="baseInfoFormOption.formItems"
      :list-types="baseInfoFormOption.listTypes"
      :rules="baseRules"
    >
      <template #meetingTime>
        <div style="display: flex">
          <el-date-picker
            v-model="nowdate"
            :disabled="editFlag"
            style="margin-right: 10px"
            :picker-options="pickerOptions"
            type="date"
            value-format="yyyy-MM-dd"
            format="yyyy-MM-dd"
            placeholder="选择日期"
          >
          </el-date-picker>
          <el-time-picker
            v-model="meetingTime"
            is-range
            :disabled="editFlag"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            placeholder="选择时间范围"
            value-format="HH:mm"
            format="HH:mm"
          />
        </div>
      </template>
    </tr-block-form>
  </div>
</template>
<config>
  {
      "title": "占用详情",
      "keepAlive": true
  }
</config>
<script>
import { getOrganId } from '@/utils/index.js'
export default {
  name: 'occupancy-detail',
  components: {},
  data() {
    return {
      orgIdList: [],
      pickerOptions: {
        disabledDate(Begin) {
          return Begin.getTime() < Date.now() - 8.64e7
        }
      },
      nowdate: '',
      meetingTime: ['', ''],
      isDetail: false,
      editFlag: false,
      baseInfo: {
        startTime: '',
        endTime: '',
        roomId: ''
      },
      baseInfoFormOption: {
        formItems: [
          {
            label: '会议室：',
            prop: 'roomId',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'meetingroomList',
            disabled: () => {
              return this.editFlag
            },
            span: 1
          },
          {
            label: '会议时间：',
            prop: 'meetingTime',
            slotName: 'meetingTime',
            span: 1
          }
        ],
        listTypes: {
          meetingroomList: []
        }
      },
      baseRules: {}
    }
  },
  mounted() {
    this.getAllRoom()
    if (this.$route.query.id) {
      this.editFlag = true
      this.isDetail = true
      this.getDetail(this.$route.query.id)
    }
    if (this.$route.query.timeList) {
      this.meetingTime = this.$route.query.timeList.map(item => item.slice(-5))
      this.nowdate = this.$route.query.timeList[0].substring(0, 10)
      this.baseInfo.roomId = Number(this.$route.query.roomId)
      console.log(this.meetingTime, 999)
    }
  },
  methods: {
    //获取所有会议室
    async getAllRoom() {
      try {
        const orgIdList = await getOrganId('Button', '/meetingManage')
        const uniqueOrgIdList = Array.from(new Set(orgIdList))
        this.$commonPost('my-meeting', 'all', uniqueOrgIdList)
          .then(res => {
            if (res.code === 200) {
              this.baseInfoFormOption.listTypes.meetingroomList = res.result || {}
              this.orgIdList = uniqueOrgIdList
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },

    //获取详情
    getDetail(id) {
      this.$commonGet('my-meeting', 'getOneByIdMRO', { id: id })
        .then(res => {
          if (res.code === 200) {
            this.nowdate = res.result.startTime.substring(0, 10)
            this.meetingTime = [res.result.startTime.slice(-5), res.result.endTime.slice(-5)]
            this.baseInfo.roomId = res.result.roomId
          }
        })
        .catch(console.log)
    },

    change() {
      const [start, end] = this.meetingTime
      if (start < '08:00' || end > '18:00' || start > end) {
        this.$message.warning('请选择08:00-18:00之间的时间段')
        return
      }
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          this.baseInfo.startTime = this.nowdate + ' ' + this.meetingTime[0]
          this.baseInfo.endTime = this.nowdate + ' ' + this.meetingTime[1]
          // const organidList = Array.from(new Set(JSON.parse(window.sessionStorage.getItem('userRole')).map(item => item.organid)))
          if (this.baseInfo.startTime === '' || this.baseInfo.endTime === '') {
            this.$message.error('请输入会议时间')
          } else if (this.orgIdList.length > 1) {
            this.$message.error('用户不能绑定多个组织')
          } else {
            const formData = {
              ...JSON.parse(JSON.stringify(this.baseInfo)),
              orgId: this.orgIdList[0],
              id: this.$route.query.id
            }
            this.$commonPost('my-meeting', 'updateByIdMRO', formData)
              .then(res => {
                if (res.code === 200) {
                  this.returnToIndex()
                }
              })
              .catch(console.log)
          }
        }
      })
    },
    save() {
      const [start, end] = this.meetingTime
      if (start < '08:00' || end > '18:00' || start > end) {
        this.$message.warning('请选择08:00-18:00之间的时间段')
        return
      }
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          this.baseInfo.startTime = this.nowdate + ' ' + this.meetingTime[0]
          this.baseInfo.endTime = this.nowdate + ' ' + this.meetingTime[1]
          // const organidList = Array.from(new Set(JSON.parse(window.sessionStorage.getItem('userRole')).map(item => item.organid)))
          if (this.baseInfo.startTime === '' || this.baseInfo.endTime === '') {
            this.$message.error('请输入会议时间')
          } else if (this.orgIdList.length > 1) {
            this.$message.error('用户不能绑定多个组织')
          } else {
            const formData = {
              ...JSON.parse(JSON.stringify(this.baseInfo)),
              orgId: this.orgIdList[0]
            }
            this.$commonPost('my-meeting', 'saveMRO', formData)
              .then(res => {
                if (res.code === 200) {
                  this.returnToIndex()
                }
              })
              .catch(console.log)
          }
        }
      })
    },
    returnToIndex() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/meetingManage'
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
