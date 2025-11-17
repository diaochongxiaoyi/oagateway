<!--
 * @Descripttion:  drag 元素选择高亮
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-09 09:41:15
-->
<template>
  <component
    :is="tag"
    ref="drag-selection"
    :class="['drag-selection', isHover ? 'isHover' : '', isChecked ? 'isChecked' : '', isError ? 'isError' : '']"
    @click.stop="handleClick"
  >
    <slot></slot>

    <div v-if="isChecked" class="top-left">
      <!-- 拖拽标识 -->
      <i class="el-icon-rank drag-icon fd-handle"></i>
    </div>
    <div v-if="isChecked" class="bottom-right">
      <!-- 删除 -->
      <i class="el-icon-delete item drag-icon" title="删除" @click.stop="handleDelSchema"></i>
      <!-- 复制 -->
      <i class="el-icon-document-copy item drag-icon" title="复制" @click.stop="handleCopySchema"></i>
    </div>
  </component>
</template>

<script>
import { findSchemaInfoById } from '../../utils/common'
import { cloneDeep, uuid, treeFind } from '../../../../tr-utils'
export default {
  name: 'DragSelection',
  inject: ['designer', 'pageSchema'],
  props: {
    tag: {
      type: String,
      default: 'div'
    },
    schema: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      isHover: false
    }
  },
  computed: {
    isChecked() {
      return this.designer.state.checkedNode?.id == this.schema?.id
    },
    isError() {
      return this.designer.state.errorNodeIds.includes(this.schema?.id)
    }
  },
  mounted() {
    const hoverEl = this.$refs['drag-selection']

    hoverEl.addEventListener('mouseover', e => {
      this.isHover = true
      e.stopPropagation()
    })
    hoverEl.addEventListener('mouseout', e => {
      // 不存在setCheckedNode方法为预览
      this.isHover = false
      e.stopPropagation()
    })
  },
  methods: {
    // 选中点击
    handleClick() {
      // 不存在setCheckedNode方法为预览
      this.designer.setCheckedNode(this.schema)
    },
    // 删除当前组件
    handleDelSchema() {
      const checkedId = this.designer.state.checkedNode?.id ?? 'root'
      let currentSchema
      let currentParentSchema
      let currentIndex
      treeFind(this.pageSchema.schemas, (node, index, data, parent) => {
        if (node.id == checkedId) {
          currentSchema = node
          currentParentSchema = parent
          currentIndex = index
          return true
        } else {
          return false
        }
      })
      if (currentSchema && currentParentSchema) {
        currentParentSchema.children.splice(currentIndex, 1)
        if (currentParentSchema.children.length) {
          if (currentIndex === currentParentSchema.children.length) {
            this.designer.setCheckedNode(currentParentSchema.children[currentIndex - 1])
          } else {
            this.designer.setCheckedNode(currentParentSchema.children[currentIndex])
          }
        } else {
          // TODO 直接选中 currentParentSchema 有待考虑  表格布局会有问题
          this.designer.setCheckedNode(currentParentSchema)
        }
      }
    },
    // 复制当前组件
    handleCopySchema() {
      const data = findSchemaInfoById(this.pageSchema.schemas, this.designer.state.checkedNode?.id ?? 'root')
      if (!data) {
        return
      }
      const { list, schema, index } = data
      const node = cloneDeep({
        ...schema,
        id: `f${uuid(8, '0123456789abcdefghijklmnopqrstuvwxyz')}`
      })
      if (Object.prototype.hasOwnProperty.call(node, 'fieldCode') && node.category != 'SYSTEM') {
        node.fieldCode = `${node.id}`
      }
      list.splice(index + 1, 0, node)
      const nodeArray = node.children ? [...node.children] : []
      // 存在子节点时，需要遍历修改子节点id
      while (nodeArray.length > 0) {
        const item = nodeArray.pop()
        item.id = `f${uuid(8, '0123456789abcdefghijklmnopqrstuvwxyz')}`

        if (Object.prototype.hasOwnProperty.call(item, 'fieldCode') && item.category != 'SYSTEM') {
          item.fieldCode = `${item.id}`
        }
        if (item.children?.length > 0) {
          nodeArray.push(...item.children)
        }
      }
      this.designer.setCheckedNode(node)
    }
  }
}
</script>

<style lang="scss" scoped>
.drag-selection {
  position: relative;
  box-sizing: border-box;
  margin: 6px;

  .top-left {
    position: absolute;
    z-index: 10;
    left: 0px;
    top: 0px;
    height: 20px;
    width: 20px;
    text-align: center;
    background: #4285f4;
    line-height: 20px;
    font-size: 14px;
    color: #ffffff;
  }
  .bottom-right {
    position: absolute;
    z-index: 2;
    right: 4px;
    bottom: -12px;
    height: 24px;
    display: flex;

    .item {
      margin-left: 4px;
      height: 24px;
      width: 24px;
      text-align: center;
      background: #4285f4;
      line-height: 24px;
      font-size: 14px;
      color: #ffffff;
    }
  }

  .drag-icon {
    padding: 0;
    font-size: 20px;
    margin: 0;
  }
  &.isHover {
    background: rgba($color: #4285f4, $alpha: 0.1);
  }
  &.isChecked {
    outline: 1px solid #4285f4;
  }
  &.isError {
    outline: 1px solid #ff0000;
  }
}
</style>
