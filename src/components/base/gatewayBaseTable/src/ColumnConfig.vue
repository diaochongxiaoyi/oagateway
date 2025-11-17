<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-08-29 13:35:37
-->
<template>
  <div>
    <el-drawer title="自定义列显示" size="400px" :before-close="cancel" :visible="showConfigDrawer">
      <el-row :gutter="20" class="titleClass">
        <el-col :span="9">列名</el-col>
        <el-col :span="5">是否显示</el-col>
        <el-col :span="5">是否固定</el-col>
        <el-col :span="5">拖动排序</el-col>
      </el-row>
      <draggable ref="draggable" v-model="columnSet" class="list-group" element="div">
        <div v-for="(item, index) in columnSet" :key="index" style="margin: 5px 0; width: 100%; font-size: 14px; float: left">
          <el-row :gutter="20" style="padding: 5px 0">
            <!-- 列名 -->
            <el-col :span="9">
              <div style="text-align: center">{{ item.label }}</div>
            </el-col>
            <!-- 是否显示 -->
            <el-col :span="5" style="text-align: center">
              <el-checkbox v-model.trim="item.show" />
            </el-col>
            <!-- 是否固定 -->
            <el-col :span="5" style="text-align: center">
              <el-checkbox v-model.trim="item.fixed" :list1="item" />
            </el-col>
            <el-col :span="5" style="text-align: center">
              <i class="el-icon-rank" style="font-weight: 600" />
            </el-col>
          </el-row>
        </div>
      </draggable>
      <span style="float: right; margin-right: 30px; margin-top: 20px">
        <el-button @click="reset">重 置</el-button>
        <el-button type="primary" plain @click="cancel">取 消</el-button>
        <el-button type="primary" @click="save">确 定</el-button>
      </span>
    </el-drawer>
  </div>
</template>

<script>
import draggable from 'vuedraggable'
export default {
  name: 'ColumnConfig',
  components: {
    draggable
  },
  props: {
    columns: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showConfigDrawer: false,
      columnSet: []
    }
  },
  watch: {
    columns: {
      handler(nVal, oVal) {
        // TODO 等待工具类
        this.columnSet = JSON.parse(JSON.stringify(nVal))
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    showColumnConfig() {
      this.showConfigDrawer = true
    },
    //取消
    cancel() {
      this.showConfigDrawer = false
    },
    // 重置
    reset() {
      this.$emit('reset')
      this.cancel()
    },
    save() {
      this.$emit('save', this.columnSet)
      this.cancel()
    }
  }
}
</script>

<style lang="scss" scoped>
.titleClass {
  width: 100%;
  float: left;
  font-size: 14px;
  font-weight: 600;
  line-height: 25px;
  text-align: center;
  color: #fff;
  background-color: var(--tr-color-primary);
}
::v-deep .el-drawer__body {
  overflow-y: auto !important;
  overflow-x: hidden !important;
}
</style>
