<!--
 * @Descripttion: 多级表头  没有编辑模式(只展示)
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-07-25 09:08:07
-->
<template>
  <el-table-column
    :label="item.label"
    :prop="item.prop"
    :type="item.type"
    :align="item.align || 'center'"
    :fixed="item.fixed"
    :min-width="item['min-width'] || item.minWidth || item.width"
    :render-header="item.renderHeader || (item.headerRequired && renderHeaderRequired)"
    v-bind="{ ...item.bind }"
  >
    <template v-for="(c, index) of item.children">
      <multi-header v-if="c.children" :key="index" :item="c"></multi-header>
      <el-table-column
        v-else
        :key="c.prop"
        :label="c.label"
        :prop="c.prop"
        :fixed="c.fixed"
        :min-width="c['min-width'] || c.minWidth || c.width"
        :sortable="item.sort"
        :render-header="c.renderHeader || (c.headerRequired && renderHeaderRequired)"
        :align="c.align || 'center'"
        :show-overflow-tooltip="c.showTip || true"
        v-bind="{ ...c.bind }"
        v-on="{ ...c.event }"
      >
        <template slot-scope="scope">
          <!-- 非编辑模式 -->
          <!-- 自定义component -->
          <template v-if="c.component">
            <component :is="c.component" :value="scope.row[item.prop]" v-bind="item.bind"></component>
          </template>
          <!-- render渲染 -->
          <template v-else-if="c.render">
            <render-component :column="c" :row="scope.row" :render="c.render" :index="scope.$index" />
          </template>
          <!-- 自定义插槽 -->
          <template v-else-if="item.slotName">
            <slot :name="c.slotName" :param="scope"></slot>
          </template>
          <!-- 默认展示  -->
          <span v-else :style="{ color: typeof c.color === 'function' ? c.color(scope.row) : c.color }">
            {{ getCellValue(c, scope.row, scope.row[c.prop]) }}
          </span>
        </template>
      </el-table-column>
    </template>
  </el-table-column>
</template>

<script>
import RenderComponent from './RenderComponent'
// import TrExtendComp from '../TrExtendComp'
export default {
  name: 'MultiHeader',
  components: {
    RenderComponent
    // ...TrExtendComp
  },
  props: {
    // 每列的数据
    item: {
      type: Object,
      default: () => {
        return {}
      },
      required: true
    }
  },
  methods: {
    // TODO 方法抽离
    renderHeaderRequired(h, { column }) {
      const style = {
        color: '#F56C6C',
        fontSize: '16px',
        marginRight: '3px'
      }
      return h('div', { style: { display: 'inline' } }, [h('span', { style }, '*'), h('span', {}, column.label)])
    },
    // TODO 方法抽离
    getCellValue(config, row, val) {
      if (typeof config.value === 'function') {
        return config.value(row)
      } else if (typeof config.value === 'undefined') {
        return val || '-'
      } else return config.value
    }
  }
}
</script>

<style></style>
