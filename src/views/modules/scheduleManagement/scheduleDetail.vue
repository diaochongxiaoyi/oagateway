<template>
  <div>
    <el-dialog :append-to-body="true" title="日程详情" :visible.sync="dialogVisible" width="50%">
      <tr-block-view
        ref="baseInfoForm"
        :label-position="'right'"
        style="padding-top: 0"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :items="formItems"
      >
        <template #topic>
          <div class="topic">
            <h2>{{ baseInfo.topic }}</h2>
            <div v-if="editFlag" class="btns">
              <div class="btn" @click="edit">编辑</div>
              <div class="btn" @click="del">删除</div>
            </div>
          </div>
        </template>
      </tr-block-view>
      <!-- <tr-block-form
        ref="baseInfoForm"
        label-width="80px"
        style="padding: 0; font-weight: 200"
        :span-size="1"
        :form-items="formItems1"
        :data="baseInfo"
      >
      </tr-block-form> -->
      <div class="footer">
        <el-button @click="selectCancle">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
export default {
  name: 'add-dialog',
  components: {
    AccessoryUpload,
    GatewayUserChoice
  },
  props: {
    editFlag: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      rules: {
        topic: [{ required: true, message: '请输入主题', trigger: 'blur' }],
        departTime: [{ required: true, message: '请选择时间', trigger: 'change' }]
      },
      firstTime: '',
      secondTime: '',
      dialogVisible: false,
      formItems1: [
        {
          label: '附件',
          component: AccessoryUpload,
          prop: 'fileAttachList',
          bind: {
            title: '',
            showUpload: false,
            limit: 10
          },
          span: 3
        }
      ],
      formItems: [
        {
          label: '',
          prop: 'topic',
          slotName: 'topic',
          span: 2.5
        },

        {
          label: '时间',
          prop: 'departTime',

          span: 2.5
        },
        {
          label: '地点',
          prop: 'address',

          span: 2.5
        },
        {
          label: '参与人员',
          prop: 'attendeesUserNameList',
          span: 2.5
        },
        {
          label: '日程创建人',
          prop: 'createByName',
          span: 2.5
        },
        {
          label: '日程说明',
          prop: 'description',

          span: 2.5
        },
        // { label: '附件', slotName: 'fileAttachList' }
        {
          label: '附件',
          component: AccessoryUpload,
          prop: 'fileAttachList',
          bind: {
            title: '',
            showUpload: false,
            limit: 10
          },

          span: 3
        }
      ],
      baseInfo: {
        title: '',
        startTime: '',
        endTime: '',
        address: '',
        description: ''
      }
    }
  },
  methods: {
    selectCancle() {
      this.dialogVisible = false
    },
    showDialog(val) {
      console.log(val, 999)
      this.dialogVisible = true
      this.baseInfo = val
      this.baseInfo.departTime = this.baseInfo.startTime + '~' + this.baseInfo.endTime
    },
    showDialogById(id) {
      this.$commonGet('scheduleInfo', 'getOneById', { id: id }).then(res => {
        if (res.code === 200) {
          this.showDialog(res.result)
        }
      })
    },
    del() {
      this.$confirm('确定删除吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$emit('del', this.baseInfo.scheduleId)
        this.dialogVisible = false
      })
    },
    edit() {
      this.dialogVisible = false
      this.$emit('edit', this.baseInfo.scheduleId)
    }
  }
}
</script>
<style lang="scss" scoped>
.footer {
  text-align: center;
}
.topic {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  .btns {
    display: flex;
  }
  .btn {
    padding: 5px 10px;
    border-radius: 5px;
    cursor: pointer;
    color: #4285f4;
  }
}
</style>
