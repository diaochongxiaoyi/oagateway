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
      </tr-block-form>
    </div>
    <div slot="footer" class="footer">
      <el-button icon="el-icon-close" @click="handleClose">取消</el-button>
      <el-button type="primary" icon="el-icon-check" @click="submit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'MeetingReminder',
  props: {
    firstTime: {
      type: String,
      default: ''
    },
    secondTime: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formData: {
        firstTime: this.firstTime,
        secondTime: this.secondTime
      },
      infoOption: {
        title: '会议提醒',
        visible: false,
        width: '800px',
        formItems: [
          {
            label: '第一次提醒:',
            prop: 'firstTime',
            type: 'datetime',
            bind: {
              format: 'yyyy-MM-dd HH:mm',
              valueFormat: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '第二次提醒:',
            prop: 'secondTime',
            type: 'datetime',
            bind: {
              format: 'yyyy-MM-dd HH:mm',
              valueFormat: 'yyyy-MM-dd HH:mm'
            }
          }
        ]
      },
      saveModel: {}
    }
  },
  watch: {},
  created() {},
  methods: {
    show() {
      this.infoOption.visible = true
    },
    handleClose() {
      // this.formData = {
      //   firstTime: '',
      //   secondTime: ''
      // }
      // this.$emit('getTime', this.formData)
      this.infoOption.visible = false
    },
    submit() {
      this.$emit('getTime', this.formData)
      this.infoOption.visible = false
    }
  }
}
</script>

<style lang="scss" scoped></style>
