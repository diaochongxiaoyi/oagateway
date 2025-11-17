<!--
 * @Descripttion: 明细表渲染 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 14:05:10
-->
<template>
  <tr-table
    v-if="platform == 'PC' && schema.children.length"
    :data="subTableListDisplay"
    :columns="columns"
    :row-buttons="rowButtons"
    :top-buttons="topButtons"
    style="margin-bottom: 16px"
  >
  </tr-table>
  <div v-else class="fd-detai-table-h5">
    <van-form v-if="schema.children.length">
      <van-empty v-if="!list.length" description="暂无数据"></van-empty>
      <div v-for="(item, index) in list" :key="index" class="fd-detai-table-h5__item">
        <div class="fd-detai-table-h5__item--top">
          <van-tag type="success">{{ index + 1 }}</van-tag>
          <van-button round size="mini" icon="delete-o" type="danger" @click="handleDel(index)"></van-button>
        </div>
        <div>
          <field-item-wapper v-for="schema1 in schema.children" :key="schema1.id" :schema="schema1"></field-item-wapper>
        </div>
      </div>
      <van-button round size="small" plain icon="plus" type="primary" @click="handleAdd">添加</van-button>
    </van-form>
  </div>
</template>

<script>
import { pluginManager } from '../../../utils/plugin-manager'
import { parseSchemas2FormData } from '../../../utils/common'
import FieldItemWapper from '../../field-item-wapper/index.vue'
export default {
  name: 'DetailTableLayoutRender',
  components: { FieldItemWapper },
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
      fieldDisabled: false,
      subTableList: [],
      topButtons: [
        {
          name: '新建',
          title: '新建',
          type: 'primary',
          disabled: () => this.fieldDisabled,
          func: () => this.handleAdd()
        }
      ],
      rowButtons: [
        {
          name: '删除',
          title: '删除',
          disabled: () => this.fieldDisabled,
          func: (row, index, tableData) => this.handleDel(row)
        }
      ]
    }
  },
  computed: {
    // 更具设计配置转换tr-table columns集合
    columns() {
      const result = this.schema.children.map(it => {
        return {
          label: it.fieldName,
          prop: it.fieldCode,
          canEdit: true,
          configEdit: {
            label: it.label,
            disabled: () => this.fieldDisabled,
            component: pluginManager.getComponent(it.type, 'PC'),
            bind: {
              schema: it
            }
          }
        }
      })
      return result
    },
    platform() {
      return this.designer.state.platform
    },
    subTableListDisplay() {
      return this.subTableList.filter(it => it.del_flag == 0)
    }
  },
  watch: {
    subTableList: {
      handler(nVal, oVal) {
        // 将子表数据设置到主表的formData中
        this.designer.state.formData[this.schema.fieldCode] = nVal
      },
      deep: true
    }
  },
  methods: {
    handleAdd() {
      const row = parseSchemas2FormData(this.schema.children)
      row._id = new Date().getTime()
      row.del_flag = 0
      this.subTableList.push(row)
    },
    handleDel(row) {
      const list = this.subTableList
      if (row.id) {
        // 已有数据
        const index = list.findIndex(it => it.id == row.id)
        row.del_flag = 1
        this.$set(list, index, row)
      } else {
        // 新增数据
        const index = list.findIndex(it => it._id == row._id)
        list.splice(index, 1)
      }
    },
    setFormData(list) {
      // console.log('sub table setFormData', list)
      this.subTableList = list
    },
    //===========================================
    // 强制禁用/启用 忽略其他逻辑配置 启用/禁用 disabled属性控制 true/false
    setDisabled() {
      this.fieldDisabled = true
      // console.log('asdasdasd', this.columns)
    },
    setEnabled() {
      this.fieldDisabled = false
    },
    // 兼容禁用/启用 外部和内部 禁用设置优先级控制
    setCompatDisabled() {
      this.fieldDisabled = true
    },
    setCompatEnabled() {
      this.fieldDisabled = false
    }
  }
}
</script>

<style lang="scss" scoped>
.fd-detai-table-h5 {
  margin-left: 8px;
  .fd-detai-table-h5__item {
    border-bottom: 1px solid #ebedf0;
    margin-bottom: 8px;
    margin-top: 8px;

    .fd-detai-table-h5__item--top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  }
}
</style>
