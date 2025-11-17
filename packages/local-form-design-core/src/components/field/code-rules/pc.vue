<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 11:06:49
-->
<template>
  <div class="code-rules">
    <el-button v-if="btn" :disabled="fieldDisabled" @click="showDialog()">点击取号</el-button>
    <el-input v-else v-model="modelValue" placeholder="自动生成" readonly></el-input>
    <computing-dialog ref="computingRef" v-model="schema" @success="handleSuccess" />
  </div>
</template>

<script>
import globalMixins from '../field-global-mixins'
import ComputingDialog from './components/ComputingDialog.vue'
export default {
  name: 'pc',
  components: { ComputingDialog },
  mixins: [globalMixins],
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    },
    value: {
      type: [String],
      default: '',
      require: true
    }
  },
  data() {
    return {
      btn: false
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(newVal) {
        this.$emit('input', newVal)
      }
    }
  },
  watch: {
    'schema.componentProps.rules': {
      handler(val) {
        console.log(1)
        for (let i = 0; i < this.schema.componentProps.rules.length; i++) {
          if (val[i].type === 'code') {
            this.btn = val[i].value.radio === 1 ? true : false
          }
        }
      },
      deep: true,
      immediate: true
    },
    value: {
      handler(nVal) {
        if (nVal) {
          this.modelValue = nVal
          this.btn = false
        }
      },
      immediate: true
    }
  },
  methods: {
    showDialog() {
      this.$refs.computingRef.show()
    },
    handleSuccess() {
      this.btn = false
      this.modelValue = this.schema.componentProps.preview
    }
  }
}
</script>

<style scoped lang="scss">
.code-rules {
}
</style>
