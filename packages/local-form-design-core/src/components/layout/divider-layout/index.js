/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 15:22:35
 */
import PDividerLayout from './PDividerLayout.vue'
import MDividerLayout from './MDividerLayout.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  // 对应PC组件
  component: PDividerLayout,
  // 对应H5组件
  mcomponent: MDividerLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '分割线',
    // 组件类型
    type: 'divider-layout',
    // 组件分类
    category: componentCategoryEunms.CONTAINER,
    // 组件对应icon
    icon: 'el-icon-edit',
    // 组件自定义配置
    componentProps: {
      // 文本内容
      content: '分割线',
      // 文本位置  left right center
      contentPosition: 'center',
      // 上下边距
      padding: 0
    }
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
