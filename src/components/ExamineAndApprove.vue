<template>
  <el-row>
    <el-col>
      <el-form-item :label="radioTitle[0]" prop="auditStatus">
        <el-radio-group v-if="!isRead" v-model.trim="selfActive" @change="changeRemark">
          <el-radio v-for="(item, index) in radioArray" :key="index" :label="item.value">{{ item.label }}</el-radio>
        </el-radio-group>
        <p v-else>{{ getLabel(radioArray, selfActive) }}</p>
      </el-form-item>
    </el-col>
    <el-col v-if="selfActive && radioArray2.length">
      <el-form-item :label="radioTitle[2]" prop="auditStatus">
        <el-radio-group v-if="!isRead" v-model.trim="selfActive2">
          <el-radio v-for="(item, index) in radioArray2" :key="index" :label="item.value">{{ item.label }}</el-radio>
        </el-radio-group>
        <p v-else>{{ getLabel(radioArray2, selfActive2) }}</p>
      </el-form-item>
    </el-col>
    <el-col v-if="needRemark">
      <el-form-item :label="radioTitle[1]" prop="auditEvaluation">
        <el-input v-if="!isRead" v-model="selfremark" type="textarea" style="width: 80%" maxlength="200" />
        <p v-else>{{ selfremark }}</p>
      </el-form-item>
    </el-col>
  </el-row>

  <!-- <div class="footer-button-area" style="text-align:center">
      <el-button @click="$router.go(-1)">取消</el-button>
      <el-button type="primary" @click="$emit('submit')">提交</el-button>
    </div>
    <div style="height:40px" /> -->
</template>
<script>
export default {
  name: 'ExamineAndApprove',
  components: {},
  props: {
    needRemark: {
      type: Boolean,
      default: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    // eslint-disable-next-line vue/require-prop-types
    active: {
      type: [Number, String, Boolean],
      default: 0
    },
    active2: {
      type: [Number, String],
      default: 0
    },
    remark: {
      type: String,
      default: ''
    },
    radioTitle: {
      type: Array,
      default() {
        return ['审批决策：', '申请例外审批说明：']
      }
    },
    radioArray: {
      type: Array,
      default() {
        return [
          {
            value: 0,
            label: '正常审批'
          },
          {
            value: 1,
            label: '特殊审批'
          }
        ]
      }
    },
    radioArray2: {
      type: Array,
      default() {
        return []
      }
    }
  },
  data() {
    return {}
  },
  computed: {
    selfActive: {
      get: function () {
        // console.log(this.active, '....')
        return this.active
      },
      set: function (newValue) {
        this.$emit('update:active', newValue)
      }
    },
    selfActive2: {
      get: function () {
        // console.log(this.active, '....')
        return this.active2
      },
      set: function (newValue) {
        this.$emit('update:active2', newValue)
      }
    },
    selfremark: {
      get: function () {
        return this.remark
      },
      set: function (newValue) {
        this.$emit('update:remark', newValue)
      }
    }
  },
  watch: {},
  created() {},
  mounted() {},
  methods: {
    changeRemark(e) {
      console.log(e)
      if (this.radioArray[0].label === '审批通过') {
        const msg = this.radioArray.filter(o => {
          return o.value === e
        })[0].label
        this.selfremark = msg.replace('审批', '')
        console.log(e)
      }
    },
    getLabel(arr, value) {
      let str = ''
      arr.forEach(o => {
        if (o.value === value) {
          str = o.label
        }
      })
      return str
    }
  }
}
</script>
<style lang="scss" scoped></style>
