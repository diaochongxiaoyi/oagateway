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
        <el-button type="primary" @click="saveColumn">确 定</el-button>
      </span>
    </el-drawer>
  </div>
</template>

<script>
import draggable from 'vuedraggable'
// import { cloneDeep } from '@/utils'
export default {
  name: 'ColumnConfig',
  components: {
    draggable
  },
  props: {
    columns: {
      type: Array,
      default: () => []
    },
    tableName: {
      type: String,
      default: 'default'
    },
    remoteColumnIdCurrent: {
      type: Number,
      default: -9999
    },
    columnSetCurrent: {
      type: Array,
      default: null
    }
  },
  data() {
    return {
      showConfigDrawer: false,
      columnSet: { ...this.columnSetCurrent },
      // update to Id
      remoteColumnId: this.remoteColumnIdCurrent === -9999 ? '' : this.remoteColumnIdCurrent
    }
  },
  watch: {
    remoteColumnIdCurrent(nv, ov) {
      this.remoteColumnId = nv
    },
    columnSetCurrent: {
      handler(nv, ov) {
        // this.columnSet = cloneDeep(nv)
      },
      deep: true
    }
  },
  mounted() {
    this.loadColumn().then(res => {
      this.columnSet = res
      this.$emit('column-setting', JSON.parse(JSON.stringify(this.columnSet)))
    })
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
      this.columnSet = this.initColumnSet()
      this.saveColumn()
    },
    // 获取表格列的配置信息
    async loadColumn() {
      const obj = {
        userId: this.$store.state.user.sysuser.id,
        tableName: this.getColumnKey()
      }
      const response = await this.$https({ url: this.$TR.getColumnSettingUrl || '/common/commonTableSet/getOneByTableName', params: obj })

      if (response && response.code === 200 && response.result && response.result.tableCol) {
        const remoteColumn = JSON.parse(response.result.tableCol)
        this.remoteColumnId = response.result.id
        return remoteColumn
      } else {
        // 不存在 返回默认的
        return this.initColumnSet()
      }
    },
    // 保存配置后的表格列信息
    async saveColumn() {
      const obj = {
        id: this.remoteColumnId,
        userId: this.$store.state.user.sysuser.id,
        tableCol: JSON.stringify(this.columnSet),
        tableName: this.getColumnKey()
      }
      const response = await this.$https({ method: 'POST', url: this.$TR.saveColumnSettingUrl || '/common/commonTableSet/save', data: obj })
      if (response && response.code === 200) {
        this.$message.success('操作成功！')
        this.showConfigDrawer = false
        this.remoteColumnId = response.result
        this.$emit('column-setting', JSON.parse(JSON.stringify(this.columnSet)))
      } else {
        this.$message.info('未做任何调整！')
      }
    },
    // 初始化默认的column配置
    initColumnSet() {
      const columnSet = this.columns.map((col, index) => ({
        label: col.label,
        prop: col.prop,
        // 是否显示
        show: true,
        // 是否固定
        fixed: false
      }))
      return columnSet
    },
    getColumnKey() {
      const hash = window.location.hash
      // 本地 和 线上部署 不一致处理
      let pathKey
      if (hash) {
        pathKey = hash
      } else {
        pathKey = '#' + window.location.pathname
      }
      // 表格查询/保存的唯一key
      const columnKey = `${pathKey}-${this.tableName}`
      return columnKey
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
  background-color: #40a9ff;
}
::v-deep .el-drawer__body {
  overflow-y: auto !important;
  overflow-x: hidden !important;
}
</style>
