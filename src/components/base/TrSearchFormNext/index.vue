<template>
  <div ref="tr-search-form-next" class="tr-search-form-next" :class="[{ 'tr-search-form-next--bottom-line': bottomLine }]">
    <tr-form ref="tr-form" v-model="formValue" :models="realSearchModels" :label-width="labelWidth" :columns="innerColumns">
      <template #searchBthArea>
        <div class="btn-area">
          <!-- 查询 -->
          <el-button type="primary" @click="$emit('search')">查询</el-button>
          <!-- 重置 -->
          <el-button @click="$emit('reset')">重置</el-button>
          <!-- 其他相关操作 插槽 -->
          <slot name="operators" />
          <!-- 展开收起功能 -->
          <template v-if="hasOpen">
            <el-button v-if="!innerOpen" type="text" icon="el-icon-arrow-down" @click="handleOpen">展开</el-button>
            <el-button v-else type="text" icon="el-icon-arrow-up" @click="handleOpen">收起</el-button>
          </template>
        </div>
      </template>
      <template v-for="(index, name) in $slots" #[name]>
        <slot :name="name" />
      </template>

      <template v-for="(index, name) in $scopedSlots" #[name]="scope">
        <slot :name="name" v-bind="scope"></slot>
      </template>
    </tr-form>
  </div>
</template>

<script>
import { debounce } from '@jxcc/tr-utils'
const searchBthAreaModel = {
  id: 'searchBthArea',
  slotName: 'searchBthArea',
  column: 1
}
export default {
  name: 'TrSearchFormNext',
  props: {
    /**
     * 表单项配置
     */
    models: {
      type: Array,
      default: () => []
    },
    /**
     * 表单数据
     */
    value: {
      type: Object,
      default: () => ({})
    },
    /**
     * 表单整体标签宽度
     */
    labelWidth: {
      type: String,
      default: '100px'
    },
    /**
     * 标题对齐方式，可选值：left/center/right
     */
    labelPosition: {
      type: String,
      default: 'right'
    },
    /**
     * 是否展开
     */
    open: {
      type: Boolean,
      default: false
    },
    /**
     * 底部分割线
     */
    bottomLine: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      innerColumns: 4,
      innerOpen: this.open,
      debounceFun: null,
      innerModels: []
    }
  },
  computed: {
    realSearchModels() {
      const models = this.models.map(it => {
        return {
          ...it,
          // 强制占一列
          column: 1
        }
      })
      return [...models, searchBthAreaModel]
    },
    hasOpen() {
      const allColumns = this.realSearchModels.reduce((prev, curr) => {
        if (curr.id == 'searchBthArea') {
          return prev
        }
        const vaule = Number(curr.column || 1)
        return prev + vaule
      }, 0)
      return allColumns >= this.innerColumns
    },
    formValue: {
      get() {
        return this.value
      },
      set(newValue) {
        this.$emit('input', newValue)
      }
    }
  },
  activated() {
    if (!this.debounceFun) {
      this.calculateInnerColumns()
      this.initWindowResize()
    }
  },
  mounted() {
    if (!this.debounceFun) {
      this.calculateInnerColumns()
      this.initWindowResize()
    }
  },
  beforeDestroy() {
    this.removeWindowResize()
  },
  deactivated() {
    this.removeWindowResize()
  },
  methods: {
    handleOpen() {
      this.innerOpen = !this.innerOpen
      this.syncSearchLayout()
      this.$emit('open', this.innerOpen)
    },
    // 计算内部列数
    syncSearchLayout() {
      // 排除搜索区域的总格子数
      const allColumns = this.realSearchModels.reduce((prev, curr) => {
        if (curr.id == 'searchBthArea') {
          return prev
        }
        const vaule = Number(curr.column || 1)
        return prev + vaule
      }, 0)
      if (this.innerOpen) {
        for (let i = 0; i < this.realSearchModels.length; i++) {
          const model = this.realSearchModels[i]
          this.$refs['tr-form'].setDisplay(model.id, true)
        }
        const searchBthAreaColumn = this.innerColumns - (allColumns % this.innerColumns)
        this.$refs['tr-form'].updateModel('searchBthArea', { column: searchBthAreaColumn })
      } else {
        // 折叠 除去搜索区域 可展示的列
        let totalTemp = 0
        for (let i = 0; i < this.realSearchModels.length; i++) {
          const model = this.realSearchModels[i]

          totalTemp += Number(model.column)
          if (totalTemp < this.innerColumns) {
            this.$refs['tr-form'].setDisplay(model.id, true)
          } else {
            if (model.id != 'searchBthArea') {
              this.$refs['tr-form'].setDisplay(model.id, false)
            }
          }
        }
        if (allColumns + 1 > this.innerColumns) {
          this.$refs['tr-form'].updateModel('searchBthArea', { column: 1 })
        } else {
          this.$refs['tr-form'].updateModel('searchBthArea', { column: this.innerColumns - allColumns })
        }
      }
    },
    // 屏幕宽度
    calculateInnerColumns() {
      const innerWidth = this.$refs['tr-search-form-next'].clientWidth
      let innerColumns = 4
      if (innerWidth >= 1660) {
        innerColumns = 4
      } else if (innerWidth >= 948 && innerWidth < 1660) {
        innerColumns = 3
      } else if (innerWidth < 948 && innerWidth >= 740) {
        innerColumns = 2
      } else {
        innerColumns = 1
        this.innerOpen = true
      }
      this.innerColumns = innerColumns
      this.syncSearchLayout()
    },
    // 初始化监听屏幕变化
    initWindowResize() {
      this.debounceFun = debounce(this.calculateInnerColumns, 100, { leading: true, trailing: false })
      window.addEventListener('resize', this.debounceFun)
    },
    // 移除监听屏幕变化
    removeWindowResize() {
      window.removeEventListener('resize', this.debounceFun)
      if (this.debounceFun) {
        this.debounceFun.cancel()
        this.debounceFun = null
      }
    }
  }
}
</script>

<style lang="scss">
.tr-search-form-next {
  &--bottom-line {
    border-bottom: none;
  }
  .btn-area {
    width: 100%;
    text-align: right;
    padding-bottom: 20px;
  }
}
</style>
