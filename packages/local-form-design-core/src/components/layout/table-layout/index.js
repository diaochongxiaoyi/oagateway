/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-16 16:30:19
 */
import TableLayout from './TableLayout.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: TableLayout,
  mcomponent: TableLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '表格布局',
    // 组件类型
    type: 'table-layout',
    // 组件分类
    category: componentCategoryEunms.CONTAINER,
    // 组件对应icon
    icon: 'el-icon-edit',
    // 组件自定义配置
    componentProps: {
      // 是否开启边框
      border: true,
      // 边框类型  实线|solid  点线|dotted  虚线|dashed
      borderType: 'solid',
      // 边框颜色
      borderColor: '#999999',
      // 边框高度
      borderHeight: '1px'
    },
    header: [
      {
        type: 'th',
        componentProps: {
          width: ''
        }
      },
      {
        type: 'th',
        componentProps: {
          width: ''
        }
      }
    ],
    children: [
      {
        type: 'tr',
        children: [
          {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          },
          {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          }
        ],
        id: ''
      },
      {
        type: 'tr',
        children: [
          {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          },
          {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          }
        ],
        id: ''
      }
    ]
  },
  configComponent: ConfigPanel
}
