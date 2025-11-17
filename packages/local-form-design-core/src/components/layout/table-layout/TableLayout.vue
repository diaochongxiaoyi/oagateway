<!--
 * @Descripttion: 表格布局
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-16 16:31:43
-->
<template>
  <div v-if="isDesignerMode">
    <div v-if="platform == 'PC'" class="fd-table-layout">
      <table :style="boderStyle.table">
        <tr>
          <th
            v-for="(th, thIndex) in schema.header"
            :key="thIndex"
            :style="{ ...boderStyle.td, width: th.componentProps.width }"
            valign="top"
            class="fd-table-layout__item fd-table-layout__header"
            :class="[selectedThIndex == thIndex ? 'active' : '']"
          >
            <div style="text-align: center; height: 10px; line-height: 10px; font-size: 12px" @click="handleHeaderColumn(thIndex)">
              {{ th.componentProps.width }}
            </div>
          </th>
        </tr>
        <tr v-for="(tr, trIndex) in schema.children" :key="trIndex">
          <template v-for="(td, tdIndex) in tr.children">
            <td
              v-if="!td.componentProps.isMerged"
              :key="tdIndex"
              :schema="td"
              v-bind="td.componentProps"
              class="fd-table-layout__item"
              :class="[selectedThIndex == tdIndex ? 'selected' : '']"
              :style="boderStyle.td"
              @contextmenu.prevent="handleShowRightMenu($event, schema, trIndex, tdIndex)"
            >
              <div style="height: 0px; color: transparent">-</div>
              <drag-box-layout :schemas="td.children" style="background: #ffffff" @add="handleAdd($event, td)"> </drag-box-layout>
            </td>
          </template>
        </tr>
      </table>
    </div>
    <div v-else class="fd-table-layout__mobile">请在桌面端设计表格布局（移动端不支持）</div>
    <col-width-setting-dialog ref="col-width-setting-dialog" />
  </div>
  <table-layout-render v-else :schema="schema" />
</template>

<script>
import DragBoxLayout from '../../..//designer/components/DragBoxLayout.vue'
import Contextmenu from 'vue-contextmenujs'
import TableLayoutRender from './TableLayoutRender.vue'
import ColWidthSettingDialog from './ColWidthSettingDialog.vue'
export default {
  name: 'TableLayout',
  components: {
    DragBoxLayout,
    TableLayoutRender,
    ColWidthSettingDialog
  },
  inject: ['designer', 'pageSchema'],
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  data() {
    return {
      selectedThIndex: null
    }
  },
  computed: {
    boderStyle() {
      // 开启表格边框
      const componentProps = this.schema.componentProps
      if (componentProps.border) {
        return {
          table: {
            borderTop: `${componentProps.borderHeight} ${componentProps.borderType} ${componentProps.borderColor}`,
            borderLeft: `${componentProps.borderHeight} ${componentProps.borderType} ${componentProps.borderColor}`
          },
          td: {
            borderBottom: `${componentProps.borderHeight} ${componentProps.borderType} ${componentProps.borderColor}`,
            borderRight: `${componentProps.borderHeight} ${componentProps.borderType} ${componentProps.borderColor}`
          }
        }
      } else {
        return {
          table: null,
          td: null
        }
      }
    },
    isDesignerMode() {
      return this.designer.state.mode == 'designer'
    },
    platform() {
      return this.designer.state.platform
    }
  },
  methods: {
    handleAdd(evt, td) {
      // 布局组件允许加入到表格中
      this.$nextTick(() => {
        const newIndex = evt.newIndex
        const element = td.children[newIndex]

        // 检查是否能添加到明细表中
        if (element.type.includes('layout') && element.type != 'title-layout') {
          td.children.splice(newIndex, 1)
          this.$message.warning('当前组件无法嵌套在表格中')
          return
        }

        // 默认隐藏标签
        element.labelHidden = true
      })
    },
    // 右键菜单操作
    handleShowRightMenu(event, schema, trIndex, tdIndex) {
      const trList = schema.children
      const currentTr = trList[trIndex]
      const currentTrTd = currentTr.children[tdIndex]
      const colspan = currentTrTd.componentProps.colspan
      const rowspan = currentTrTd.componentProps.rowspan

      // 向下合并需要检查
      let disabledMergeTableCol = true
      if (trIndex + rowspan >= trList.length) {
        disabledMergeTableCol = true
      } else {
        const nextTr = trList[trIndex + rowspan]
        const nextTrTd = nextTr.children[tdIndex]
        disabledMergeTableCol = currentTrTd.componentProps.colspan != nextTrTd.componentProps.colspan
      }

      // 向右合并检查
      let disabledMergeTableRow = false
      if (tdIndex + colspan >= currentTr.children.length) {
        disabledMergeTableRow = true
      } else {
        const currentTrNextTd = currentTr.children[tdIndex + colspan]
        disabledMergeTableRow = currentTrTd.componentProps.rowspan != currentTrNextTd.componentProps.rowspan
      }

      // 删除整行检查
      let disabledDelRow = false
      const diffRows = currentTr.children.filter(it => it.componentProps.rowspan != rowspan)
      if (diffRows.length > 0) {
        disabledDelRow = true
      }

      // 删除整列检查

      let disabledDelCol = false
      const diffCols = trList.map(tr => tr.children[tdIndex]).filter(it => it.componentProps.colspan != 1)
      if (diffCols.length > 0) {
        disabledDelCol = true
      }

      this.$contextmenu({
        items: [
          {
            label: '+列(在右侧)',
            onClick: () => this.handleInsertTableCol(schema, trIndex, tdIndex, 'right')
          },
          {
            label: '+列(在左侧)',
            onClick: () => this.handleInsertTableCol(schema, trIndex, tdIndex, 'left')
          },
          {
            label: '+行(在下侧)',
            onClick: () => this.handleInsertTableRow(schema, trIndex, tdIndex, 'bottom')
          },
          {
            label: '+行(在上侧)',
            onClick: () => this.handleInsertTableRow(schema, trIndex, tdIndex, 'top'),
            divided: true
          },

          {
            label: '向右合并',
            disabled: disabledMergeTableRow,
            onClick: () => this.handleMergeTableRow(schema, trIndex, tdIndex)
          },
          {
            label: '向下合并',
            disabled: disabledMergeTableCol,
            onClick: () => this.handleMergeTableCol(schema, trIndex, tdIndex)
          },
          {
            label: '拆分为多行',
            disabled: rowspan == 1,
            onClick: () => {
              for (let index = trIndex; index < trIndex + rowspan; index++) {
                const tr = trList[index]
                const td = tr.children[tdIndex]
                td.componentProps.rowspan = 1
                td.componentProps.colspan = colspan
                td.componentProps.isMerged = false
              }
            }
          },
          {
            label: '拆分为多列',
            disabled: colspan == 1,
            divided: true,
            onClick: () => {
              for (let index = tdIndex; index < tdIndex + colspan; index++) {
                const td = currentTr.children[index]
                td.componentProps.colspan = 1
                td.componentProps.rowspan = rowspan
                td.componentProps.isMerged = false
              }
            }
          },
          {
            label: '删除整行',
            disabled: disabledDelRow,
            onClick: () => {
              const trList = schema.children
              trList.splice(trIndex, 1)
            }
          },
          {
            label: '删除整列',
            disabled: disabledDelCol,
            onClick: () => {
              const trList = schema.children
              const thList = schema.header
              trList.forEach(tdArray => {
                tdArray.children.splice(tdIndex, 1)
              })
              thList.splice(tdIndex, 1)
            },
            divided: true
          },
          {
            label: '设置列宽',
            onClick: () => {
              const currentTh = schema.header[tdIndex]
              this.$refs['col-width-setting-dialog'].show(currentTh)
            }
          }
        ],
        event,

        zIndex: 2001,
        minWidth: 80
      })
      return false
    },
    // 插入列操作
    handleInsertTableCol(schema, trIndex, tdIndex, direction) {
      const thList = schema.header
      const trList = schema.children
      const currentTr = trList[trIndex]
      const currentTrTd = currentTr.children[tdIndex]
      const colspan = currentTrTd.componentProps.colspan
      const rowspan = currentTrTd.componentProps.rowspan
      if (direction == 'right') {
        // 插入右侧列
        trList.forEach(tdList => {
          tdList.children.splice(tdIndex + colspan, 0, {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          })
        })

        thList.splice(tdIndex + colspan, 0, {
          type: 'th',
          componentProps: {
            width: ''
          }
        })
      } else {
        // 插入左侧列
        trList.forEach(tdList => {
          tdList.children.splice(tdIndex, 0, {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          })
        })

        thList.splice(tdIndex, 0, {
          type: 'th',
          componentProps: {
            width: ''
          }
        })
      }
    },
    // 插入行操作
    handleInsertTableRow(schema, trIndex, tdIndex, direction) {
      const trList = schema.children
      const currentTr = trList[trIndex]
      const currentTrTd = currentTr.children[tdIndex]
      const colspan = currentTrTd.componentProps.colspan
      const rowspan = currentTrTd.componentProps.rowspan
      if (direction == 'top') {
        // 插入上方行
        const trTemp = {
          type: 'tr',
          children: Array.from(trList[0].children).map(it => {
            return {
              type: 'td',
              componentProps: {
                colspan: 1,
                rowspan: 1,
                isMerged: false
              },
              children: []
            }
          }),
          id: ''
        }
        trList.splice(trIndex, 0, trTemp)
      } else {
        // 插入下放行
        const trTemp = {
          type: 'tr',
          children: Array.from(trList[0].children).map(it => {
            return {
              type: 'td',
              componentProps: {
                colspan: 1,
                rowspan: 1,
                isMerged: false
              },
              children: []
            }
          }),
          id: ''
        }
        trList.splice(trIndex + rowspan, 0, trTemp)
      }
    },
    // 向右合并
    handleMergeTableRow(schema, trIndex, tdIndex) {
      const trList = schema.children
      const currentTr = trList[trIndex]
      const currentTd = currentTr.children[tdIndex]
      // 找到下一个未合并的td
      const nextTd = currentTr.children.find((td, index) => {
        return index > tdIndex && !td.componentProps.isMerged
      })
      if (nextTd) {
        currentTd.componentProps.colspan += nextTd.componentProps.colspan
        nextTd.componentProps.isMerged = true
        nextTd.componentProps.colspan = 0
      }
    },
    // 向下合并
    handleMergeTableCol(schema, trIndex, tdIndex) {
      const trList = schema.children
      const currentTr = trList[trIndex]
      const currentTdTd = currentTr.children[tdIndex]

      for (let index = trIndex + 1; index < trList.length; index++) {
        const nextTr = trList[index]
        const nextTrTd = nextTr.children[tdIndex]
        if (!nextTrTd.componentProps.isMerged) {
          currentTdTd.componentProps.rowspan += nextTrTd.componentProps.rowspan
          nextTrTd.componentProps.isMerged = true
          nextTrTd.componentProps.rowspan = 0
          break
        }
      }
    },
    handleHeaderColumn(thIndex) {
      if (this.selectedThIndex == thIndex) {
        this.selectedThIndex = null
        return
      }
      this.selectedThIndex = thIndex
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-table-layout {
  padding: 4px;
  border: 1px #d9d9d9 dashed;
  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }

  .fd-table-layout__item {
    padding: 5px;
    background-color: rgba(253, 246, 236, 0.3);
    min-height: 50px;
    min-width: 50px;
    position: relative;
    box-sizing: border-box;

    &.selected {
      background: #4285f4;
      opacity: 0.6;
    }
  }
  .fd-table-layout__header {
    border-bottom-style: solid;
    border-right-style: solid;
    padding: 0;
    background-color: #4285f4;
    border: 1px solid #4285f4;
    opacity: 0.5;
    cursor: pointer;

    &:hover {
      opacity: 1;
    }
    &.active {
      opacity: 1;
    }
  }
}
.fd-table-layout__mobile {
  height: 100px;
  border: 1px #d9d9d9 dashed;
  width: 100%;
  padding: 10px;
  font-size: 14px;
  color: #00000073;
  text-align: center;
}
</style>
