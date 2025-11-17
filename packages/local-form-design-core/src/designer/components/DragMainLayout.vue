<!--
 * @Descripttion: 表单设计器拖拽容器 对应schema树中的对象的集合
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-09 10:20:59
-->
<template>
  <draggable
    v-if="isDesignerMode"
    :list="schemas"
    item-key="id"
    :tag="tag"
    handle=".fd-handle"
    :move="handleMove"
    :animation="200"
    ghost-class="moveing"
    :group="{ name: 'edit-draggable' }"
    :parent="parent"
    class="draggable-main-range"
    v-on="$listeners"
  >
    <div v-for="(schema, index) in schemas" :key="index">
      <!--TODO: 别再设计器中展示关联信息组件 -->
      <drag-selection v-if="schema.type !== 'associated-info'" :schema="schema">
        <field-item-wapper :schema="schema"></field-item-wapper>
      </drag-selection>
    </div>
  </draggable>
  <div v-else>
    <template v-for="(schema, index) in schemas">
      <field-item-wapper :key="index" :schema="schema"></field-item-wapper>
    </template>
  </div>
</template>

<script>
import dragSelection from './DragSelection.vue'
import FieldItemWapper from '../../components/field-item-wapper/index.vue'
import draggable from 'vuedraggable'
import { pluginManager } from '../../utils/plugin-manager'
export default {
  name: 'DragMainLayout',
  components: { dragSelection, draggable, FieldItemWapper },
  inject: ['designer'],
  props: {
    schemas: {
      type: Array,
      default: () => [],
      require: true
    },
    parent: {
      type: Object,
      require: true,
      default: () => {}
    },
    isRoot: {
      type: Boolean,
      default: false
    },
    tag: {
      type: String,
      default: 'div'
    }
  },
  data() {
    return {
      //schemas: []
    }
  },
  computed: {
    isDesignerMode() {
      return this.designer.state.mode == 'designer'
    }
  },
  methods: {
    handleMove() {
      return true
    },
    findComponent({ type }) {
      return pluginManager.getComponent(type)
    },
    childMounted(e) {
      console.log('childMounted', this.schemas)
    }
  }
}
</script>

<style lang="scss">
.draggable-main-range {
  height: 100%;
}
.moveing {
  content: '';
  font-size: 0;
  height: 1px;
  box-sizing: border-box;
  background: #4285f4;
  border: 1px solid #4285f4;
  outline-width: 0;
  padding: 0;
  overflow: hidden;
}
</style>
