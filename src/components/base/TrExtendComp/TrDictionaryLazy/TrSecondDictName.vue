<template>
  <span>{{ name }}</span>
</template>
<script>
export default {
  name: 'TrSecondDictName',
  props: {
    type: {
      type: String,
      default: ''
    },
    code: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      name: ''
    }
  },
  created() {
    this.getSecondDictName(this.type, this.code)
  },
  methods: {
    getSecondDictName(type, code) {
      this.$getSecondDict('common', 'getDetailByMain', type)
        .then(result => {
          const secondDict = result && result.find(item => item.code === code)
          this.name = secondDict ? secondDict.name : code
          // 乐少预留方法，便于父组件监听到子组件name更新成功与失败
          this.$emit('result', this.name)
          secondDict ? (this.name = secondDict.name) : this.$emit('fail', '未找到相应字典项：' + code)
        })
        .catch(err => {
          console.log('err====>', err)
          return code
        })
    }
  }
}
</script>
<style scoped></style>
