<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 16:47:30
-->
<template>
  <div class="codeCharacter">
    <el-form label-width="80px" label-position="right">
      <el-form-item label="编号字符:">
        <div class="content">
          <div class="bitNum" style="display: flex; padding-bottom: 10px">
            <span style="width: 80px; font-size: 14px"><span style="color: red">* </span>编号位数: </span>
            <el-input-number
              v-model="bitNum"
              style="max-width: 100px"
              :disabled="disabled"
              controls-position="right"
              :min="1"
              :max="5"
              size="small"
              @change="outPut"
            ></el-input-number>
            <el-checkbox v-model="checked" :disabled="disabled" style="padding-left: 5px" @change="outPut">补齐位数</el-checkbox>
          </div>
          <div class="startIndex" style="display: flex; padding-bottom: 10px">
            <span style="width: 80px; font-size: 14px"><span style="color: red">* </span>起始号: </span>
            <el-input v-model="startIndex" :disabled="disabled" placeholder="请输入内容" style="flex: 0 0 50%" @input="outPut"></el-input>
          </div>
          <div class="rules" style="display: flex">
            <span style="width: 80px; font-size: 14px"><span style="color: red">* </span>取号规则: </span>
            <div class="dic">
              <el-radio-group v-model="radio" style="display: grid" :disabled="disabled" @input="outPut">
                <el-radio :label="1">手工取号</el-radio>
                <el-radio :label="2">拟稿时自动生成</el-radio>
                <el-radio :label="3">拟稿提交时自动生成</el-radio>
                <el-radio :label="4">流程结束时自动生成</el-radio>
              </el-radio-group>
            </div>
          </div>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'CodeCharacter',
  props: {
    value: {
      type: Object,
      default: null
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      bitNum: 0,
      startIndex: null,
      radio: null,
      checked: false
    }
  },
  watch: {
    value: {
      handler(nVal) {
        this.bitNum = nVal.bitNum
        this.startIndex = nVal.startIndex
        this.radio = nVal.radio
        this.checked = nVal.checked
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    outPut() {
      const rule = {
        bitNum: this.bitNum,
        checked: this.checked,
        startIndex: Number(this.startIndex),
        radio: this.radio
      }
      this.$emit('input', rule)
      this.$emit('change', rule)
    }
  }
}
</script>

<style lang="scss">
.codeCharacter {
  .el-form-item--mini.el-form-item {
    display: grid;
    .content {
      margin-left: -70px;
    }
  }
}
</style>
