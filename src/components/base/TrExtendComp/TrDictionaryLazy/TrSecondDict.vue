<template>
  <el-select v-model="selectedOption" :disabled="disabled" v-on="$listeners">
    <el-option v-for="item in secondDict" :key="item.code" :label="item.name" :value="item.code" />
  </el-select>
</template>
<script>
export default {
  name: 'TrSecondDict',
  props: {
    //双向绑定
    value: {
      type: [Number, String],
      default: ''
    },
    //主字典类型
    type: {
      type: String,
      default: ''
    },
    //启用、停用
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      //当前被选中的值
      selectedOption: this.value,
      //二级字典数组
      secondDict: []
    }
  },
  watch: {
    //双向绑定
    selectedOption(newVale) {
      this.$emit('input', newVale)
    }
  },
  created() {
    this.getSecondDictName()
  },
  methods: {
    getSecondDictName(type = this.type) {
      this.$getSecondDict('common', 'getDetailByMain', type)
        .then(result => {
          console.log('result', result)
          this.secondDict = result || []
        })
        .catch(err => {
          console.log('err===>', err)
          return []
        })
    }
  }
}
</script>
<style scoped></style>
