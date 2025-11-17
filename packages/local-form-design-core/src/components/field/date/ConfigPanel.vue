<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 11:01:57
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px" label-position="left">
      <label-editor :schema="currentSchema" />
      <!-- <el-divider>组件配置</el-divider>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item> -->
      <el-form-item label="日期格式">
        <el-select v-model="currentSchema.componentProps.format" @change="handleFormatChange">
          <el-option v-for="(item, index) in formatList" :key="index" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="默认值">
        <el-checkbox v-model="currentSchema.componentProps.defaultNow">当前日期</el-checkbox>
      </el-form-item> -->
      <!-- <el-form-item label="是否只读">
        <el-switch v-model="currentSchema.componentProps.readonly"></el-switch>
      </el-form-item> -->
      <!-- <el-divider>表单校验</el-divider> -->
      <rules-editor :schema="currentSchema" />
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, RulesEditor },
  inject: ['designer'],
  data() {
    return {
      formatList: [
        {
          label: '年',
          value: 'yyyy',
          type: 'year'
        },
        {
          label: '年-月',
          value: 'yyyy-MM',
          type: 'month'
        },
        {
          label: '年-月-日',
          value: 'yyyy-MM-dd',
          type: 'date'
        },
        {
          label: '年-月-日 时',
          value: 'yyyy-MM-dd HH',
          type: 'datetime'
        },
        {
          label: '年-月-日 时:分',
          value: 'yyyy-MM-dd HH:mm',
          type: 'datetime'
        },
        // 由于vant-ui 不支持到秒 暂时先去除，有需要再扩展实现
        {
          label: '年-月-日 时:分:秒',
          value: 'yyyy-MM-dd HH:mm:ss',
          type: 'datetime'
        }
      ]
    }
  },
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {
    handleFormatChange(value) {
      console.log('handleFormatChange', value)
      const select = this.formatList.filter(it => it.value == value)[0]
      this.currentSchema.componentProps.type = select.type
      // this.currentSchema.componentProps.valueFormat = select.value
    }
  }
}
</script>

<style></style>
