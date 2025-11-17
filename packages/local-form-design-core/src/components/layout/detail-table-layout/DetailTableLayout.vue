<!--
 * @Descripttion: 明细表
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-20 11:06:13
-->
<template>
  <div v-if="isDesignerMode">
    <draggable-component
      v-if="platform == 'PC'"
      :list="schema.children"
      item-key="id"
      tag="div"
      handle=".fd-handle"
      v-bind="{
        animation: 200,
        handle: '.fd-handle',
        ghostClass: 'moveing-horizontal',
        direction: 'horizontal'
      }"
      :group="{ name: 'edit-draggable' }"
      :class="['draggable-range-detail-tabel']"
      @add="handleAdd"
    >
      <div v-for="(schema1, index) in schema.children" :key="index" style="margin-right: 1px">
        <drag-selection :schema="schema1">
          <div class="fd-table-column">
            <div class="fd-table-column__header">
              {{ schema1.fieldName }}
            </div>
            <div class="fd-table-column__content">
              <el-form-item label-width="0px" :prop="schema1.fieldCode" :rules="schema1.rules">
                <component
                  :is="findComponent(schema1, platform)"
                  ref="componentInstance"
                  v-bind="schema1.componentProps"
                  :schema="schema1"
                ></component>
              </el-form-item>
            </div>
          </div>
        </drag-selection>
      </div>
    </draggable-component>
    <div v-else class="draggable-range-detail-tabel tip">请在桌面端设计明细表（移动端不支持）</div>
  </div>
  <div v-else>
    <detail-table-layout-render ref="componentInstance" :key="schema.id" :schema="schema" @hook:mounted="handleAddComponentInstance" />
  </div>
</template>

<script>
import dragSelection from '../../..//designer/components/DragSelection.vue'
import { pluginManager } from '../../../utils/plugin-manager'
import { pageManager } from '../../../utils/page-manager'
import DraggableComponent from '../../extensions/draggable/DraggableComponent'
import DetailTableLayoutRender from './DetailTableLayoutRender.vue'
export default {
  name: 'DetailTableLayout',
  components: { DraggableComponent, dragSelection, DetailTableLayoutRender },
  inject: ['designer', 'pageSchema'],
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  computed: {
    isDesignerMode() {
      return this.designer.state.mode == 'designer'
    },
    platform() {
      return this.designer.state.platform
    }
  },
  methods: {
    handleAdd(evt) {
      this.$nextTick(() => {
        const newIndex = evt.newIndex
        const element = this.schema.children[newIndex]
        // 检查是否能添加到明细表中
        if (
          element.category == 'CONTAINER' ||
          element.category == 'SYSTEM' ||
          ['rich-editor', 'calculate', 'iframe', 'link', 'detail-table-layout'].includes(element.type)
        ) {
          this.schema.children.splice(newIndex, 1)
          this.$message.warning('该组件不能嵌套在明细表中')
        }
      })
    },
    findComponent({ type }, platform) {
      return pluginManager.getComponent(type, platform)
    },
    handleAddComponentInstance() {
      if (this.designer.state.mode == 'builder') {
        const instance = this.$refs['componentInstance']
        pageManager.addComponentInstance(this.schema.fieldCode, instance)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.draggable-range-horizontal {
  min-height: 100px;
  height: calc(100%);
  border: 1px #d9d9d9 dashed;
  width: calc(100%);
  overflow-x: auto;
}
.draggable-range-detail-tabel {
  min-height: 100px;
  height: calc(100%);
  border: 1px #d9d9d9 dashed;
  width: calc(100%);
  width: 100%;
  padding: 10px;
  overflow-x: auto;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;

  &.tip {
    font-size: 14px;
    color: #00000073;
    text-align: center;
  }

  .fd-table-column {
    display: flex;
    flex-direction: column;
    width: 200px;
    border: 1px solid #ebeef5;
    .fd-table-column__header {
      height: 36px;
      padding-left: 10px;
      line-height: 36px;
      background-color: rgb(222, 226, 237);
      color: rgb(51, 51, 51);
      font-weight: 600;
      width: 100%;
      font-size: 14px;
    }
    .fd-table-column__content {
      min-height: 36px;
      padding: 0;
      width: 100%;
      padding: 10px;
    }
  }
}
.moveing-horizontal {
  content: '';
  font-size: 0;
  width: 1px;
  box-sizing: border-box;
  background: #4285f4;
  border: 1px solid #4285f4;
  outline-width: 0;
  padding: 0;
  overflow: hidden;
}
</style>
