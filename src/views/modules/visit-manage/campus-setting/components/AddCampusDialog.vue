<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 10:17:00
-->
<template>
  <el-dialog width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" :title="title" @close="dialogVisible = false">
    <el-form ref="form" class="archive-form" size="mini" label-width="100px" :model="form" :rules="rules">
      <el-form-item label="园区名称" prop="areaName">
        <el-input v-model="form.areaName" clearable placeholder="请输入园区名称" maxlength="64"></el-input>
      </el-form-item>
      <el-form-item label="详细地址" prop="address">
        <el-input v-model="form.address" clearable placeholder="请输入详细地址" maxlength="255"></el-input>
      </el-form-item>
      <el-form-item label="单位" prop="units">
        <gateway-organ-choice
          v-model="form.units"
          title="选择园区单位"
          multiple
          :org-id="'1'"
          :init-data="organList"
          @selectData="setDept"
        ></gateway-organ-choice>
      </el-form-item>
      <el-form-item label="园区管理员" prop="managers">
        <base-mut-user-choice v-model="form.managers" multiple org-id="1" @selectData="getAdmin"></base-mut-user-choice>
      </el-form-item>
      <el-form-item label="核验人员" prop="checkUsers">
        <base-mut-user-choice v-model="form.checkUsers" multiple org-id="1" @selectData="getChecker"></base-mut-user-choice>
      </el-form-item>
      <!-- <el-form-item label="是否对接门禁系统" prop="accessControl">
        <el-radio-group v-model="form.accessControl">
          <el-radio :label="true">是</el-radio>
          <el-radio :label="false">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="门禁系统是否支持人脸识别" prop="faceRecognition">
        <el-radio-group v-model="form.faceRecognition">
          <el-radio :label="true">是</el-radio>
          <el-radio :label="false">否</el-radio>
        </el-radio-group>
      </el-form-item> -->
    </el-form>
    <div slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="hanldeConfirm">提交</el-button>
    </div>
  </el-dialog>
</template>
<script>
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
export default {
  name: 'AddCampusDialog',
  components: { GatewayOrganChoice },
  props: {},
  data() {
    return {
      title: '',
      type: 'add',
      dialogVisible: false,
      organList: [],
      form: {
        id: '',
        areaName: '',
        address: '',
        units: '',
        managers: '',
        checkUsers: ''
        // accessControl: false,
        // faceRecognition: false
      },
      selectUnits: [],
      selectManagers: [],
      selectCheckUsers: [],
      rules: {
        areaName: [{ required: true, message: '请输入园区名称', trigger: 'blur' }],
        address: [{ required: true, message: '请输入详细地址', trigger: 'blur' }],
        units: [{ required: true, message: '请选择单位', trigger: 'blur' }]
      }
    }
  },
  watch: {},

  created() {},
  methods: {
    // 显示
    show(type, id) {
      this.title = type === 'add' ? '新增园区' : '编辑园区'
      this.type = type
      if (type === 'add') {
        this.form = {
          id: '',
          areaName: '',
          address: '',
          units: '',
          managers: '',
          checkUsers: ''
          // accessControl: false,
          // faceRecognition: false
        }
        this.selectUnits = []
        this.selectManagers = []
        this.selectCheckUsers = []
      }
      if (id) {
        this.fetchDetailById(id)
      }
      this.dialogVisible = true
    },
    // 获取详情
    async fetchDetailById(id) {
      const res = await this.$commonGet('visitManage', 'getOneByIdArea', { id }).catch(console.log)
      if (res.code === 200) {
        this.form.id = res.result?.id
        this.form.areaName = res.result?.areaName
        this.form.address = res.result?.address
        this.selectUnits = res.result?.units
        this.selectManagers = res.result?.managers
        this.selectCheckUsers = res.result?.checkUsers
        this.form.units = res.result?.units.map(item => item.unitId).join(',')
        this.form.managers = res.result?.managers.map(item => item.userId).join(',')
        this.form.checkUsers = res.result?.checkUsers.map(item => item.userId).join(',')
      }
    },
    // 确认
    hanldeConfirm() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          const apiName = this.type === 'add' ? 'saveArea' : 'updateByIdArea'
          const tips = this.type === 'add' ? '保存成功' : '修改成功'
          const uniqueSelectUnits = this.selectUnits.filter((item, index, self) => index === self.findIndex(t => t.unitId === item.unitId))
          const uniqueSelectManagers = this.selectManagers.filter(
            (item, index, self) => index === self.findIndex(t => t.userId === item.userId)
          )
          const uniqueSelectCheckUsers = this.selectCheckUsers.filter(
            (item, index, self) => index === self.findIndex(t => t.userId === item.userId)
          )
          const params = {
            id: this.form.id,
            areaName: this.form.areaName,
            address: this.form.address,
            units: uniqueSelectUnits,
            managers: uniqueSelectManagers,
            checkUsers: uniqueSelectCheckUsers
          }
          this.$commonPost('visitManage', apiName, params).then(res => {
            if (res.code === 200) {
              this.$message.success(tips)
              this.$emit('success')
            }
          })
        }
      })
      this.dialogVisible = false
    },
    // 选择管理员
    getAdmin(val) {
      this.selectManagers = []
      val.forEach(item => {
        this.selectManagers.push({
          userId: item.id,
          userName: item.name
        })
      })
    },
    // 选择核验人员
    getChecker(val) {
      this.selectCheckUsers = []
      val.forEach(item => {
        this.selectCheckUsers.push({
          userId: item.id,
          userName: item.name
        })
      })
    },
    // 选择单位
    setDept(val) {
      this.selectUnits = []
      val.forEach(item => {
        this.selectUnits.push({
          unitId: item.id,
          unitName: item.orgname ? item.orgname : item.snameL2
        })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.del-icon {
  position: absolute;
  cursor: pointer;
  right: 23px;
  top: 16px;
  z-index: 10;
  font-size: 14px;
  &:hover {
    color: #409eff;
  }
}
</style>
