<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 10:43:32
-->
<template>
  <div class="tfd-calc-date-range">
    <el-date-picker
      ref="el-date-picker"
      v-model="modelValue"
      style="flex: 1"
      :start-placeholder="placeholder"
      :end-placeholder="placeholder"
      v-bind="componentProps"
      :disabled="fieldDisabled"
    ></el-date-picker>
    <span v-if="diffTime" class="tfd-calc-date-range__diff-day">{{ diffTime }}</span>
  </div>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins],
  props: {
    value: {
      type: [String],
      default: '',
      require: true
    }
  },
  data() {
    return { diffTime: null }
  },
  computed: {
    placeholder() {
      return this.schema.componentProps.placeholder
    },
    modelValue: {
      get() {
        return this.value ? this.value.split(',').map(it => new Date(Number(it))) : []
      },
      set(val) {
        const value = Array.from(val)
          .map(it => it.getTime())
          .join(',')
        this.$emit('input', value)
      }
    }
  },
  watch: {
    modelValue: {
      handler(nVal, oVal) {
        if (Array.isArray(nVal) && nVal.length) {
          this.handleCalcDiffTime(nVal)
        } else {
          this.diffTime = null
        }
      },
      immediate: true
    }
  },
  methods: {
    handleCalcDiffTime(val) {
      if (Array.isArray(val) && val.length) {
        const timeDiffInMilliseconds = Math.abs(val[0].getTime() - val[1].getTime())
        if (this.schema.componentProps.format == 'yyyy-MM-dd') {
          // 天数差
          this.diffTime = `${Math.floor(timeDiffInMilliseconds / (24 * 3600 * 1000)) + 1}天`
        } else {
          // 小时差
          const hour = Math.floor(timeDiffInMilliseconds / (3600 * 1000))
          const minute = Math.floor((timeDiffInMilliseconds % (3600 * 1000)) / (60 * 1000))
          if (minute > 0) {
            const mp = Number((minute / 60).toFixed(2))
            this.diffTime = `${hour + mp}小时`
          } else {
            this.diffTime = `${hour}小时`
          }
        }
      } else {
        this.diffTime = null
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tfd-calc-date-range {
  display: flex;
  &__diff-day {
    padding-left: 10px;
  }
}
</style>
