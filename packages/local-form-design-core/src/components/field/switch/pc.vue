<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 15:10:40
-->
<template>
  <el-switch
    v-if="schema.componentProps.displayType == 'switch'"
    v-model="modelValue"
    v-bind="componentProps"
    :disabled="fieldDisabled"
  ></el-switch>
  <el-checkbox v-else v-model="modelValue" v-bind="componentProps" :disabled="fieldDisabled"></el-checkbox>
</template>

<script>
import globalMixins from '../field-global-mixins'
import fieldRelationMixins from '../field-relation-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins, fieldRelationMixins],
  props: {
    value: {
      type: [String, Number, Boolean],
      default: '',
      require: true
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
  // watch: {
  //   modelValue: {
  //     handler(nVal, oVal) {
  //       // ===字段联动===
  //       console.log('字段联动', nVal, oVal)
  //       if (this.designer.state.mode == 'builder') {
  //         // 联动配置集合
  //         const relationList = this.schema.componentProps.relation
  //         // 隐藏 hide
  //         // 只读 readonly
  //         // 必填 require
  //         // 编辑 editable
  //         if (relationList.length) {
  //           // 循环配置条件
  //           Array.from(relationList).forEach(item => {
  //             // 只读
  //             if (item.status == 'readonly') {
  //               Array.from(item.fields).forEach(it => {
  //                 if (nVal == item.option) {
  //                   // 正向操作
  //                   pageManager.getComponentInstance(it).setDisabled()
  //                 } else {
  //                   // 反向操作
  //                   pageManager.getComponentInstance(it).setEnabled()
  //                 }
  //               })
  //             }
  //             // 编辑
  //             if (item.status == 'editable') {
  //               Array.from(item.fields).forEach(it => {
  //                 if (nVal == item.option) {
  //                   pageManager.getComponentInstance(it).setEnabled()
  //                 } else {
  //                   pageManager.getComponentInstance(it).setDisabled()
  //                 }
  //               })
  //             }
  //             // 必填
  //             if (item.status == 'require') {
  //               if (nVal == item.option) {
  //                 this.designer.setInternalFieldRequireIds(item.fields)
  //               } else {
  //                 this.designer.removeInternalFieldRequireIds(item.fields)
  //               }
  //             }

  //             // 隐藏
  //             if (item.status == 'hide') {
  //               if (nVal == item.option) {
  //                 this.designer.setInternalFieldHideIds(item.fields)
  //               } else {
  //                 this.designer.removeInternalFieldHideIds(item.fields)
  //               }
  //             }
  //           })
  //         }
  //       }
  //     }
  //   }
  // },
  mounted() {
    if (Object.hasOwnProperty.call(this.schema.componentProps, 'readonly') && this.schema.componentProps.readonly) {
      this.fieldDisabled = true
    }
  }
}
</script>

<style></style>
