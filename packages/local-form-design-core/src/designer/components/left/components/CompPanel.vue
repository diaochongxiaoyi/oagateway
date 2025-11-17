<!--
 * @Descripttion: 组件分组选择面板 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 14:05:53
-->
<template>
  <section class="fd-comp-panel">
    <template v-if="componentPermissionTypes.length">
      <div v-for="(item, index) in schemaGroupList" :key="index" class="schema-group-item">
        <template v-if="item.list.length">
          <div class="schema-group-title">组件</div>
          <draggable
            :list="item.list"
            :group="{ name: 'edit-draggable', pull: 'clone', put: false }"
            :sort="false"
            :animation="180"
            ghost-class="moving"
            :clone="handleClone"
            item-key="null"
            class="drag-container"
            :move="checkMove"
          >
            <template v-for="(element, i) in item.list">
              <div v-if="checkComponentPermission(element.type)" :key="i" class="schema-componet-item" @click="handleAdd(element)">
                <i :class="element.icon"></i>
                {{ element.name }}
              </div>
            </template>
          </draggable>
        </template>
      </div>
      <!-- <div class="schema-group-item">
        <div class="schema-group-title">排列方式</div>
        <div class="drag-container">
          <div class="schema-componet-item" style="cursor: pointer" @click="handleColNum(2)">一行两列</div>
          <div class="schema-componet-item" style="cursor: pointer" @click="handleColNum(3)">一行三列</div>
          <div class="schema-componet-item" style="cursor: pointer" @click="handleColNum(4)">一行四列</div>
        </div>
      </div> -->
      <div v-show="!schemaGroupList.length" style="text-align: center; padding-top: 42px; font-size: 14px">没有查询到的组件</div>
    </template>
  </section>
</template>

<script>
import draggable from 'vuedraggable'
import { pluginManager } from '../../../../utils/plugin-manager'
import { revoke } from '../../../../utils/revoke'
import { cloneDeep, uuid, treeFind, treeEach } from '../../../../../../tr-utils'
import { mapSchemas } from '../../../../utils/common'
export default {
  name: 'CompPanel',
  components: { draggable },
  inject: ['pageSchema', 'designer'],
  computed: {
    componentPermissionTypes() {
      // TODO: 过滤掉邮件组件！！！ http://10.99.186.3/zentao/bug-view-22214.html
      return this.designer.state.componentPermissions.filter(i => i.code != 'associated-info').map(it => it.code)
    },
    schemaGroupList() {
      //为了让文本排在前面
      const systemSchemas = this.designer.state.systemSchemas
      pluginManager.setSystemSchemas(systemSchemas)
      const arr = cloneDeep(pluginManager.getSchemaGroupList())
      const arr1 = arr[0].list[8]

      // 删除原数组中第八个元素
      arr[0].list.splice(8, 1)

      // 将第八个元素放到数组的第一个位置
      arr[0].list.unshift(arr1)
      return arr
    }
  },
  methods: {
    checkMove(evt) {
      console.log(evt)
    },
    checkComponentPermission(type) {
      // if (this.componentPermissionTypes.length) {
      //   return this.componentPermissionTypes.includes(type)
      // } else {
      //   return true
      // }
      return this.componentPermissionTypes.includes(type)
    },
    // 拖拽数据clone
    handleClone(schema) {
      // 检查正文上传是否存在 存在允许添加 确保唯一
      if (schema.type == 'main-text-uploader') {
        let hasMainTextUploader = false
        treeFind(this.pageSchema.schemas, (node, index, data, parent) => {
          if (node.type == 'main-text-uploader') {
            hasMainTextUploader = true
            return true
          } else {
            return false
          }
        })
        if (!hasMainTextUploader) {
          const [newSchema] = mapSchemas([cloneDeep(schema)], item => {
            // 补充id字段
            const newVal = {
              ...item,
              id: `f${uuid(8, '0123456789abcdefghijklmnopqrstuvwxyz')}`
            }

            // 存在字段名，则自动在字段名后补充id
            if (Object.prototype.hasOwnProperty.call(newVal, 'fieldCode') && newVal.category != 'SYSTEM') {
              newVal.fieldCode = `${newVal.id}`
              newVal.fieldName = newVal.name
            }
            return newVal
          })
          return newSchema
        } else {
          this.$message.warning('该组件只能存在一个')
        }
      } else {
        const [newSchema] = mapSchemas([cloneDeep(schema)], item => {
          // 补充id字段
          const newVal = {
            ...item,
            id: `f${uuid(8, '0123456789abcdefghijklmnopqrstuvwxyz')}`
          }

          // 存在字段名，则自动在字段名后补充id
          if (Object.prototype.hasOwnProperty.call(newVal, 'fieldCode') && newVal.category != 'SYSTEM') {
            newVal.fieldCode = `${newVal.id}`
            newVal.fieldName = newVal.name
          }
          return newVal
        })
        return newSchema
      }
    },
    // 点击控件直接添加到编辑器中
    handleAdd(schema) {
      // 暂时处理方法 布局类型组件不能点击加入
      if (schema.category == 'CONTAINER') {
        return
      }
      const id = this.designer.state.checkedNode?.id ?? 'root'
      let checkedSchema
      let list = []
      treeFind(this.pageSchema.schemas, (node, index, data, parent) => {
        if (node.id == id) {
          if (node.children && node.type != 'grid-layout' && node.type != 'table-layout' && node.type != 'detail-table-layout') {
            list = node.children
            checkedSchema = node
          } else {
            list = parent.children
            checkedSchema = parent
          }
          return true
        }
        return false
      })

      const newSchema = this.handleClone(schema)
      list.splice(list.length, 0, newSchema)
      this.designer.setCheckedNode(newSchema)
      revoke.push(this.pageSchema.schemas, '点击插入组件')
    },
    // 一行几列快捷操作 只针对格栅布局有效
    handleColNum(colNum) {
      treeEach(this.pageSchema.schemas[0].children, (node, index, arr, parent) => {
        console.log('node', node.type)
        // 找到所有得格栅布局
        if (node.type == 'grid-layout') {
          node.componentProps.colNum = colNum
          node.children.forEach(it => {
            it.componentProps.span = 24 / colNum
          })
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-comp-panel {
  height: 100%;
  .schema-group-item {
    .schema-group-title {
      padding: 10px;
      font-size: 14px;
      font-weight: bold;
      color: #000000;
    }
  }

  .drag-container {
    padding-left: 10px;
    padding-right: 10px;
  }
  .schema-componet-item {
    margin: 0 auto;
    width: 120px;
    margin-top: 10px;
    border: 1px solid #d9d9d9;
    padding: 8px 10px;
    font-size: 14px;
    border-radius: 4px;
    align-items: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    i {
      margin-right: 5px;
    }

    &:hover {
      border-color: #3e8bf2;
      color: #3e8bf2;
      background-color: rgba($color: #3e8bf2, $alpha: 0.06);
    }
    // &[draggable='true'] {
    //   cursor: grabbing;
    // }
  }
}
</style>
