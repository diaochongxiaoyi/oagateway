<!--
 * @Descripttion: 字典值转换显示
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-07-06 09:05:10
-->
<template>
  <div v-if="textMode">
    <span v-if="value || value == 0" :style="{ color: dicColor }">
      {{ dictValue }}
    </span>
    <span v-else>-</span>
  </div>
  <div v-else class="tr-dictionary-select">
    <el-select v-bind="$attrs" v-model="dictionaryValue" class="tr-dictionary-select" @change="selectChange">
      <el-option
        v-for="(item, index) in dics"
        v-show="deleteArr.indexOf(item.code) < 0"
        :key="index"
        :label="item.value"
        :value="item.code"
      />
    </el-select>
  </div>
</template>

<script>
export default {
  name: 'TrDictionary',
  props: {
    value: {
      type: [String, Number, Object, Array],
      default: ''
    },
    // 字典类型
    dicType: {
      type: String,
      required: true,
      default: ''
    },
    // 自定义颜色
    color: {
      type: [String, Function],
      default: ''
    },
    textMode: {
      type: Boolean,
      default: false
    },
    // 屏蔽的值
    deleteArr: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      dics: [],
      dictionaryValue: ''
    }
  },
  computed: {
    dictValue({ value }) {
      const dic = this.dics.find(it => it.code == value)
      if (dic) {
        return dic.value
      } else {
        return ''
      }
    },
    dicColor({ color }) {
      if (typeof color === 'function') {
        return color(this.value)
      } else {
        return color
      }
    }
  },
  watch: {
    value: {
      handler: function (val, oldVal) {
        this.dictionaryValue = val
      },
      immediate: true
    }
  },
  created() {
    // TDOD 自行替换接口
    this.$commonCacheGet('common', 'getDictDataByType', { type: this.dicType }).then(res => {
      const arr = res.result || []
      this.dics.push(...arr)
    })
  },
  methods: {
    blur() {
      this.$refs.select.blur()
    },
    selectChange(e) {
      const selectDic = this.dics.filter(it => it.code === e)[0]
      this.$emit('input', this.dictionaryValue)
      // change事件 结合外层组件的使用
      this.$emit('change', { value: this.dictionaryValue, obj: selectDic })
      // redundant事件 直接获取冗余数据
      this.$emit('redundant', { value: this.dictionaryValue, obj: selectDic })
    }
  }
}
</script>

<style lang="scss"></style>
