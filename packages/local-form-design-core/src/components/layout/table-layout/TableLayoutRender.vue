<!--
 * @Descripttion: 表格布局渲染
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-16 16:31:43
-->
<template>
  <div>
    <table :style="boderStyle.table" style="width: 100%; border-collapse: collapse; table-layout: fixed">
      <tr>
        <th
          v-for="(th, thIndex) in schema.header"
          :key="thIndex"
          :style="{ borderRight: boderStyle.td.borderRight, width: th.componentProps.width }"
        ></th>
      </tr>
      <tr v-for="(tr, trIndex) in schema.children" :key="trIndex">
        <template v-for="(td, tdIndex) in tr.children">
          <td
            v-if="!td.componentProps.isMerged"
            :key="tdIndex"
            :schema="td"
            v-bind="td.componentProps"
            valign="top"
            :style="boderStyle.td"
            style="height: 40px; min-height: 40px; padding: 5px"
          >
            <field-item-wapper v-for="schema1 in td.children" :key="schema1.id" :schema="schema1"></field-item-wapper>
          </td>
        </template>
      </tr>
    </table>
  </div>
</template>

<script>
import FieldItemWapper from '../../field-item-wapper/index.vue'
export default {
  name: 'TableLayoutRender',
  components: { FieldItemWapper },
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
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
          table: {
            borderTop: null,
            borderLeft: null
          },
          td: {
            borderBottom: null,
            borderRight: null
          }
        }
      }
    }
  }
}
</script>

<style></style>
