<template>
  <div v-show="visible && workflowEnable">
    <!-- <div style="width:100px;height:100px;background:red" /> -->
    <el-dialog
      v-if="workflowEnable"
      :visible.sync="diaVisible"
      :show-close="false"
      :close-on-press-escape="false"
      :close-on-click-modal="false"
    >
      <div v-if="diaVisible" class="dialog">
        <common-approve
          ref="commonApprove"
          :business-key="businessKey"
          :process-key="processKey"
          :type="approve ? 'todo' : 'view'"
          :showbutton="false"
          @hideDialog="handleCancelDialog"
        />
        <div class="operate">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="submit">提交</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
// 这里可以导入其他文件（比如：组件，工具js，第三方插件js，json文件，图片文件等等）
// 例如：import 《组件名称》 from '《组件路径》';
import CommonApprove from './CommonApprove.vue'
import store from '@/store'

export default {
  name: 'ApproveDialog',
  // import引入的组件需要注入到对象中才能使用
  components: { CommonApprove },
  props: {
    businessKey: {
      type: String,
      default: ''
    },
    processKey: {
      type: String,
      default: ''
    },
    callBack: {
      type: Function,
      default: () => {}
    },
    visible: {
      type: Boolean,
      default: false
    },
    approve: {
      type: Boolean,
      default: true
    }
  },
  data() {
    // 这里存放数据
    return {
      diaVisible: this.visible
    }
  },
  // 监听属性 类似于data概念
  computed: {
    workflowEnable() {
      return store.state.user.workflowEnable
    }
  },
  // 监控data中的数据变化
  watch: {
    visible(value) {
      // this.callBack()
      console.log(value)
      this.diaVisible = value
    }
    // callBack(value) {
    //   this.callBack()
    //   //
    //   console.log(value)
    // }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // console.log(this.this.$refs.commonApprove.handleCancel(this.callBack))
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},

  // 方法集合
  methods: {
    submit() {
      this.$refs.commonApprove.handleSumitApprove(this.callBack)
    },
    handleCancel() {
      console.log('xxxxxx', this.callBack)
      this.$refs.commonApprove.handleCancel(this.callBack)
      this.handleCancelDialog()
    },
    handleCancelDialog() {
      this.diaVisible = false
    }
  }
}
</script>
<style lang="scss" scoped>
//@import url(); 引入公共css类
.dialog {
  padding-bottom: 1px;
}
.operate {
  margin: 20px 0;
  text-align: center;
}
</style>
