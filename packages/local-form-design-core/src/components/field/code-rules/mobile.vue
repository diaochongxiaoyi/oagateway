<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 11:06:58
-->
<template>
  <div class="mobile">
    <div v-if="btn" style="display: flex">
      <span style="font-size: 14px; padding-top: 13px">编号</span>
      <van-button type="primary" style="margin-left: 30px" @click="showDialog()">点击取号</van-button>
    </div>

    <van-field v-else v-model="preview" placeholder="自动生成" :label-width="_labelWidth" readonly>
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <computing-dialog ref="computingRef" v-model="schema.componentProps.rules" />
  </div>
</template>

<script>
import labelMixins from '../label-mixins'
import ComputingDialog from './components/ComputingDialog.vue'
import globalMixins from '../field-global-mixins'

export default {
  name: 'mobile',
  components: { ComputingDialog },
  mixins: [globalMixins, labelMixins],
  props: {
    value: {
      type: [String, Number],
      default: '',
      require: true
    }
  },
  data() {
    return {
      btn: false,
      preview: ''
    }
  },
  watch: {
    'schema.componentProps.rules': {
      handler(val) {
        console.log(val)
        for (let i = 0; i < this.schema.componentProps.rules.length; i++) {
          if (val[i].type === 'code') {
            this.btn = val[i].value.radio === 1 ? true : false
          }
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    showDialog() {
      this.$refs.computingRef.show()
    }
  }
}
</script>

<style></style>
