<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-18 10:36:40
-->
<template>
  <div>
    <draggable
      v-model="rules"
      :disabled="disabled"
      chosen-class="chosen"
      force-fallback="true"
      group="draggable"
      animation="1000"
      @start="onStart"
      @end="onEnd"
    >
      <div v-for="rule in rules" :key="rule.id">
        <drag-selection :rules="rules" style="display: flex">
          <img v-if="!disabled" src="../../../../assets/拖拽.png" style="width: 20px; height: 20px; margin-right: 10px" />
          <component :is="getComponentName(rule.type)" v-model="rule.value" :disabled="disabled"></component>
          <i
            v-if="(rule.type === 'fixed' || rule.type === 'sysdate') && !disabled"
            class="el-icon-delete"
            style="cursor: pointer; color: #1890ff; font-size: 20px; margin-left: 10px"
            @click="deleteRule(rule.id)"
          ></i>
        </drag-selection>
      </div>
    </draggable>
    <div>
      <i class="el-icon-plus" style="cursor: pointer; color: #1890ff; font-size: 16px; margin-bottom: 12px" @click="showAdd = !showAdd"
        >添加</i
      >
      <div
        v-if="showAdd"
        style="background-color: white; display: grid; padding: 20px; border: 1px solid black; width: 178px; margin-left: 10px"
      >
        <span style="cursor: pointer; padding-bottom: 17px; font-size: 14px" @click="addRule('fixed')">固定字符</span>
        <span style="cursor: pointer; font-size: 14px" @click="addRule('sysdate')">系统日期</span>
      </div>
    </div>
  </div>
</template>

<script>
import FixedCharacter from './FixedCharacter.vue'
import SysDate from './SysDate.vue'
import CodeCharacter from './CodeCharacter.vue'
import draggable from 'vuedraggable'
export default {
  name: 'CodeRuleForm',
  components: { FixedCharacter, SysDate, CodeCharacter, draggable },
  props: {
    value: {
      type: Array,
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showAdd: false,
      rules: {}
    }
  },
  watch: {
    value: {
      handler(nVal) {
        if (nVal) {
          this.rules = nVal
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    onStart() {
      console.log(111)
      this.drag = true
    },
    onEnd() {
      this.drag = false
      this.outPut()
    },
    outPut() {
      this.$emit('input', this.rules)
      this.$emit('change', this.rules)
    },
    getComponentName(type) {
      switch (type) {
        case 'fixed':
          return 'FixedCharacter'
        case 'sysdate':
          return 'SysDate'
        case 'code':
          return 'CodeCharacter'
        default:
          return null
      }
    },
    addRule(type) {
      this.showAdd = false
      if (this.rules.length < 10) {
        const newRule = {
          id: this.rules.length + 1,
          draggable: true,
          label: type === 'fixed' ? '固定字符' : '系统日期',
          type: type,
          value: ''
        }
        this.rules.push(newRule)
      } else {
        this.$message.error('最多添加十条规则')
      }
    },
    deleteRule(id) {
      this.$confirm('请确认是否删除!', '操作确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      })
        .then(() => {
          this.rules = this.rules.filter(item => item.id != id)
          this.outPut()
        })
        .catch(() => {
          this.$message.info('用户取消操作！')
        })
    }
  }
}
</script>
