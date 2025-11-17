<!--
 * @Descripttion: 组件配置标签配置
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-02 13:31:24
-->
<template>
  <div>
    <!-- <el-form-item label="唯一标识">
      <el-input v-model="schema.id" disabled></el-input>
    </el-form-item> -->
    <!-- <el-divider>标签配置</el-divider> -->
    <!-- 有数据源的配置 -->
    <table-field v-if="hasDataSource && insertDB" :schema="schema"></table-field>
    <el-form-item label="标签名" required>
      <!-- 系统字段不能修改fieldName http://10.99.186.3/zentao/bug-view-15657.html 当前BUG说可以修改标签名-->
      <el-input v-model="schema.fieldName" placeholder="标签名必填,不能为空"></el-input>
    </el-form-item>
    <el-form-item label="说明">
      <el-input
        v-model="schema.fieldDesc"
        show-word-limit
        maxlength="256"
        type="textarea"
        :autosize="{
          minRows: 4,
          maxRows: 4
        }"
        resize="none"
        placeholder="请输入字段说明"
      ></el-input>
    </el-form-item>
    <!-- <el-form-item label="字体颜色">
      <el-color-picker v-model="schema.labelColor"></el-color-picker>
    </el-form-item>
    <el-form-item label="字体大小">
      <input-size v-model="schema.labelFontSize" :min="1" :max="40" />
    </el-form-item>
    <el-form-item label="字体粗细">
      <el-slider v-model="schema.labelFontWeight" :min="100" :max="1000" :step="100"></el-slider>
    </el-form-item>
    <el-form-item label="隐藏标签名">
      <el-switch v-model="schema.labelHidden"></el-switch>
    </el-form-item> -->
  </div>
</template>

<script>
import InputSize from '../input-size/InputSize.vue'
import TableField from './components/TableField.vue'

export default {
  name: 'LabelEditor',
  components: { InputSize, TableField },
  inject: ['designer', 'pageSchema'],
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  computed: {
    hasDataSource() {
      return this.designer.state.hasDataSource
    },
    // 是否需要插入数据库
    insertDB() {
      return this.schema.insertDB
    }
  }
}
</script>

<style></style>
