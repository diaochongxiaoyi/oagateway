<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-25 15:32:49
-->
<template>
  <draggable
    v-model="modelValue"
    item-key="id"
    :component-data="{
      type: 'transition-group'
    }"
    group="option-list"
    handle=".handle"
    :animation="200"
  >
    <div v-for="(item, index) in modelValue" :key="index">
      <div class="option-item">
        <i style="margin-right: 6px" class="el-icon-sort handle"></i>
        <el-input v-model="item.label" placeholder="label" style="margin-right: 6px"></el-input>
        <el-input v-model="item.value" placeholder="value"></el-input>
        <i class="el-icon-plus" style="margin-left: 6px; cursor: pointer" title="添加选项" @click="handleAdd"></i>
        <i
          v-if="hasChildren"
          class="el-icon-download"
          style="margin-left: 6px; cursor: pointer"
          title="添加子选项"
          @click="handleAddChildren(item)"
        ></i>
        <i class="el-icon-delete" style="margin-left: 6px; cursor: pointer" title="删除选项" @click="handleDel(index)"></i>
      </div>
      <div v-if="item.children" style="padding-left: 6px">
        <options-col v-model="item.children" :has-children="hasChildren" />
      </div>
    </div>
  </draggable>
</template>

<script>
import draggable from 'vuedraggable'
import { uuid } from '../../../../../tr-utils'
export default {
  name: 'OptionsCol',
  components: {
    draggable
  },
  props: {
    value: {
      type: Array,
      default: () => [],
      require: true
    },
    hasChildren: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    }
  },
  methods: {
    handleDel(index) {
      this.modelValue.splice(index, 1)
    },
    handleAdd() {
      const option = {
        label: '',
        value: uuid(8)
      }
      if (this.hasChildren) {
        option.children = []
      }
      this.modelValue.push(option)
    },
    handleAddChildren(item) {
      const option = {
        label: '',
        value: uuid(8),
        children: []
      }
      if (item.children) {
        item.children.push(option)
      } else {
        this.$set(item, 'children', [option])
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 6px;

  .handle {
    cursor: move;
  }
}
</style>
