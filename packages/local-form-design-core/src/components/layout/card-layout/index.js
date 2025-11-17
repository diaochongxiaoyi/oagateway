/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-16 16:34:38
 */
import PCardLayout from './pc.vue'
import MCardLayout from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: PCardLayout,
  mcomponent: MCardLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '卡片布局',
    // 组件类型
    type: 'card-layout',
    // 组件分类
    category: componentCategoryEunms.CONTAINER,
    // 组件对应icon
    icon: 'el-icon-edit',
    //
    fieldName: '',
    fieldCode: '',
    children: [],
    // 组件自定义配置
    componentProps: {
      // 标签颜色
      labelColor: '#000000',
      // 标签字体大小
      fontSize: '14px'
    }
  },
  configComponent: ConfigPanel
}
