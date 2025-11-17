<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 09:24:03
-->
<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">{{ title }}</span>
    </div>
    <div class="content">
      <el-form ref="baseInfo" :model="baseInfo" label-width="100px" class="baseInfo" :rules="baseRules" :disabled="type === 'detail'">
        <el-form-item label="受访单位" prop="unitId">
          <el-select v-model="baseInfo.unitId" placeholder="请选择单位" :disabled="$route.query.type === 'valet'" @change="changeDept">
            <el-option v-for="item in unitList" :key="item.unitId" :label="item.unitName" :value="item.unitId"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="访问区域" prop="areaId">
          <el-select v-model="baseInfo.areaId" placeholder="请选择区域" @change="changeArea">
            <el-option v-for="item in areaList" :key="item.id" :label="item.areaName" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="受访人" prop="userId">
          <base-mut-user-choice
            v-model="baseInfo.userId"
            :org-id="orgId"
            :disabled="$route.query.type === 'valet'"
            @selectData="getHost"
          ></base-mut-user-choice>
        </el-form-item>
        <el-form-item label="来访时间" prop="visitTime">
          <el-date-picker
            v-model="baseInfo.visitTime"
            type="daterange"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="来访人数" prop="visitNumber">
          <el-input v-model="baseInfo.visitNumber" placeholder="请输入来访人数"></el-input>
        </el-form-item>

        <el-form-item label="访客姓名" prop="visitUserName">
          <el-input v-model="baseInfo.visitUserName" placeholder="请输入访客姓名" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="visitPhone">
          <el-input v-model="baseInfo.visitPhone" placeholder="请输入访客电话" maxlength="16"></el-input>
        </el-form-item>
        <el-form-item label="来访事由" prop="visitCauseMatter">
          <el-input
            v-model="baseInfo.visitCauseMatter"
            placeholder="请输入来访事由"
            type="textarea"
            maxlength="100"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="访客人脸头像" prop="visitAvatar">
          <accessory-upload
            v-model="visitAvatarList"
            title=""
            :limit="1"
            :show-upload="type !== 'detail'"
            accept=".jpg,.jpeg,.png"
            @updateFileData="setFile"
          ></accessory-upload>
        </el-form-item>
        <el-form-item label="车牌号" prop="licensePlateNumbers">
          <el-button v-if="type !== 'detail'" type="primary" :disabled="licensePlateList.length >= 10" @click="addPlate"
            >添加车牌号</el-button
          >
          <span v-if="type !== 'detail'" style="margin-left: 30px; margin-bottom: 10px; color: #999999; font-size: 12px" class="tips"
            >最多输入10个</span
          >
          <div v-for="(plate, index) in licensePlateList" :key="index" class="license-plate-item">
            <el-input v-model="licensePlateList[index]" placeholder="请输入车牌号" style="width: 80%; margin-top: 10px">
              <template #append>
                <el-button :disabled="type === 'detail'" icon="el-icon-remove" circle @click="removePlate(index)"></el-button>
              </template>
            </el-input>
          </div>
        </el-form-item>
      </el-form>
    </div>
    <div v-if="type !== 'detail'" class="btnList" style="text-align: center">
      <el-button @click="cancel()">返回</el-button>
      <el-button v-if="type !== 'detail'" type="primary" @click="submit()">提交</el-button>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
import { desDecrypt } from '@/utils/security'
export default {
  name: 'base-visit',
  components: { CardTitle, AccessoryUpload },
  props: {
    type: {
      type: String,
      default: 'add'
    },
    id: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      title: '申请信息',
      orgId: '1',
      baseInfo: {
        id: null,
        state: '',
        type: '',
        unitId: null,
        unitName: '',
        areaId: null,
        areaName: '',
        userId: null,
        userName: '',
        visitTime: [],
        visitStartTime: '',
        visitEndTime: '',
        visitNumber: null,
        visitCauseMatter: '',
        visitUserName: '',
        visitPhone: '',
        visitAvatar: '',
        visitVehicleNumber: ''
      },
      visitAvatarList: [],
      licensePlateList: [],
      unitList: [],
      areaList: [],
      baseRules: {
        unitId: [{ required: true, message: '请选择单位' }],
        areaId: [{ required: true, message: '请输入来访区域' }],
        userId: [{ required: true, message: '请输入被访人' }],
        visitTime: [{ required: true, message: '请选择来访时间' }],
        visitNumber: [{ required: true, message: '请输入来访人数' }],
        visitUserName: [{ required: true, message: '请输入访客姓名' }],
        visitPhone: [{ required: true, message: '请输入访客电话' }]
      }
    }
  },
  watch: {
    type: {
      handler(val) {
        if (val === 'add') {
          this.baseInfo.visitUserName = this.$store.state.user.sysuser.name
          this.baseInfo.type = 'VISIT_APPLY'
          this.$commonGet('base', 'nameList', { userId: this.$store.getters.userId })
            .then(res => {
              if (res.code === 200) {
                this.baseInfo.visitPhone = desDecrypt(this.thirdSecretKey, res.result.phone)
              }
            })
            .catch(console.log)
        } else if (val === 'valet') {
          this.baseInfo.userId = this.$store.state.user.sysuser.id
          this.baseInfo.userName = this.$store.state.user.sysuser.name
          this.baseInfo.type = 'PROXY_REGISTRATION'
        }
      },
      immediate: true,
      deep: true
    },
    'baseInfo.visitTime': {
      handler(val) {
        if (val && val.length === 2) {
          this.baseInfo.visitStartTime = dayjs(val[0]).format('YYYY-MM-DD')
          this.baseInfo.visitEndTime = dayjs(val[1]).format('YYYY-MM-DD')
        }
      },
      immediate: true,
      deep: true
    },
    'baseInfo.unitId': {
      handler(val) {
        if (val) {
          this.changeDept(val)
        }
      },
      immediate: true,
      deep: true
    },
    licensePlateList: {
      handler(val) {
        if (val.length > 0) {
          this.baseInfo.visitVehicleNumber = val.join(',')
        } else {
          this.baseInfo.visitVehicleNumber = ''
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    if (this.id) {
      this.fetchDetailById(this.id)
    }
    this.getUnitList()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    // 获取单位列表
    async getUnitList() {
      const params = {
        pageNum: 1,
        pageSize: 100
      }
      const resp = await this.$commonGet('visitManage', 'unitListPage', params).catch(console.log)
      if (resp.code === 200) {
        this.unitList = resp.result?.rows
        if (this.type === 'valet') {
          const _orgId = this.$store.state.user.sysuser.allDeptId[0].orgPathIds.split('_')
          this.unitList.map((item, index) => {
            const _orgId = this.$store.state.user.sysuser.allDeptId[0].orgPathIds.split('_')
            if (Number(item.unitId) === Number(_orgId[2])) {
              this.baseInfo.unitId = item.unitId
              this.orgId = item.unitId
            }
          })
        }
      }
    },
    // 获取详情
    async fetchDetailById(id) {
      const resp = await this.$commonGet('visitManage', 'getOneByIdApply', { id }).catch(console.log)
      if (resp.code === 200) {
        this.baseInfo = {
          ...resp.result,
          visitTime: [resp.result.visitStartTime, resp.result.visitEndTime]
        }
        if (this.baseInfo.visitAvatar) {
          this.visitAvatarList.push(JSON.parse(this.baseInfo.visitAvatar))
        }

        this.licensePlateList = resp.result.visitVehicleNumber.split(',')
      }
    },
    // 切换单位
    changeDept(value) {
      this.unitList.map((item, index) => {
        if (Number(item.unitId) === Number(value)) {
          this.baseInfo.unitName = item.unitName
        }
      })
      this.orgId = value
      const params = {
        pageNum: 1,
        pageSize: 100,
        unitId: value
      }
      this.$commonGet('visitManage', 'areaListPage', params).then(res => {
        if (res.code === 200) {
          this.areaList = res.result?.rows
          if (this.areaList.length === 1) {
            this.baseInfo.areaId = this.areaList[0].id
            this.baseInfo.areaName = this.areaList[0].areaName
          }
        }
      })
    },
    // 切换区域
    changeArea(value) {
      this.areaList.map((item, index) => {
        if (Number(item.id) === Number(value)) {
          this.baseInfo.areaName = item.areaName
        }
      })
    },
    // 选择被访人
    getHost(value) {
      this.baseInfo.userName = value.name
    },
    // 获取头像
    setFile(value) {
      this.visitAvatarList = value
      this.baseInfo.visitAvatar = value[0] ? JSON.stringify(value[0]) : ''
    },
    // 添加车牌
    addPlate() {
      if (this.licensePlateList.length >= 10) {
        this.$message.warning('最多只能添加10个车牌号')
        return
      }
      this.licensePlateList.push('')
    },
    // 删除车牌
    removePlate(index) {
      this.licensePlateList.splice(index, 1)
    },
    // 校验车牌数量
    validatePlates(rule, value, callback) {
      // 验证至少填写一个车牌号
      const validPlates = value.some(plate => plate.trim() !== '')

      if (!validPlates) {
        callback(new Error('至少需要输入一个车牌号'))
      } else if (value.length > 10) {
        callback(new Error('车牌号数量超出限制'))
      } else {
        callback()
      }
    },
    // 提交
    submit() {
      this.$refs.baseInfo.validate(valid => {
        if (valid) {
          const apiName = this.type === 'edit' ? 'updateByIdApply' : 'saveApply'
          const params = this.baseInfo
          delete params.visitTime
          this.$commonPost('visitManage', apiName, params).then(res => {
            if (res.code === 200) {
              this.$message.success('提交成功')
              this.$router.push({
                path: '/visitManage/visitApplication'
              })
            }
          })
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
}
::v-deep .el-form-item {
  display: inline-block;
  width: 45%;
}
::v-deep .el-form-item:nth-last-child(3) {
  width: 90%;
}
::v-deep .el-form-item:nth-last-child(2) {
  width: 90%;
}
::v-deep .el-select {
  width: 100%;
}
.content {
  margin: 30px;
}
</style>
