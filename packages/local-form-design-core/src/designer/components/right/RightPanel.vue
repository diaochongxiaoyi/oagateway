<!--
 * @Descripttion: 表单设计器 右侧容器
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 14:40:28
-->
<template>
  <div class="tr-design-right-panel">
    <ul class="actions-container">
      <li
        v-for="(item, index) in rightSidebars"
        :key="index"
        class="action-item"
        :title="item.name"
        :class="{ checked: actionBarCheckedIndex === index }"
        @click="handleClick(item, index)"
      >
        {{ item.name }}
      </li>
    </ul>
    <div class="panel-container">
      <template>
        <component :is="configComponent" v-if="configComponent" :key="designer.state.checkedNode.id"></component>
      </template>
    </div>
  </div>
</template>

<script>
import { pluginManager } from '../../../utils/plugin-manager'
import FormConfig from './components/FormConfig.vue'
export default {
  name: 'RightPanel',
  components: { FormConfig },
  inject: ['designer'],
  data() {
    return {
      actionBarCheckedIndex: 0,
      rightSidebars: [
        {
          type: '1',
          name: '组件设置'
        }
      ]
    }
  },
  computed: {
    configComponent() {
      const type = this.designer.state.checkedNode?.type
      return pluginManager.getComponentConfingByType(type)?.configComponent
    },
    formConfigPanel() {
      return pluginManager.getFormConfigPanel()
    }
  },
  methods: {
    handleClick(item, index) {
      if (this.actionBarCheckedIndex === index) {
        return false
      }
      this.actionBarCheckedIndex = index
    }
  }
}
</script>

<style lang="scss" scoped>
.tr-design-right-panel {
  width: 340px;
  background-color: #fff;
  overflow-x: hidden;
  overflow-y: auto;
  transition: all 0.3s;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-left: 1px solid #eaeaea;
  border-right: 1px solid #eaeaea;

  .actions-container {
    display: flex;
    // border : 1px solid #f89;

    .action-item {
      padding: 8px 8px;
      flex: 1;
      text-align: center;
      border-bottom: 1px solid #d9d9d9;
      cursor: pointer;
      &::after {
        content: '';
        width: 0%;
        left: 50%;
      }

      &.checked {
        color: #3e8bf2;
        position: relative;
        transition: 0.3s all;

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background-color: #3e8bf2;
          transition: 0.3s all;
        }
      }
    }
  }

  .panel-container {
    flex: 1;
    overflow: auto;
  }
}
</style>
