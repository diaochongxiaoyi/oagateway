/*
 * @Descripttion:格栅布局
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-18 00:28:22
 */
import GridLayout from './GridLayout.vue'
import MGridLayout from './MGridLayout.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: GridLayout,
  mcomponent: MGridLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '格栅布局',
    // 组件类型
    type: 'grid-layout',
    // 组件分类
    category: componentCategoryEunms.CONTAINER,
    // 组件对应icon
    icon: 'el-icon-edit',
    // 组件自定义配置
    children: [
      {
        type: 'col',
        children: [],
        componentProps: {
          span: 8
        },
        id: ''
      },
      {
        type: 'col',
        children: [],
        componentProps: {
          span: 8
        },
        id: ''
      },
      {
        type: 'col',
        children: [],
        componentProps: {
          span: 8
        },
        id: ''
      }
    ],
    componentProps: {
      // 格栅间隔
      gutter: 0,
      // 一行两列 一行三列 一行四列
      colNum: '3'
    }
  },
  configComponent: ConfigPanel
}
