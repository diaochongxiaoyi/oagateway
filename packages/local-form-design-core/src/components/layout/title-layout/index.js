/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 14:38:06
 */
import TitleLayout from './TitleLayout.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  // 对应PC组件
  component: TitleLayout,
  // 对应H5组件
  mcomponent: TitleLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '文本',
    // 组件类型
    type: 'title-layout',
    // 组件分类
    category: componentCategoryEunms.BASIC,
    // 组件对应icon
    icon: 'el-icon-edit',
    fieldCode: '',
    fieldName: '',
    // 组件自定义配置
    componentProps: {
      // 文本对齐
      textAlign: 'left',
      // 文本颜色
      color: '#000000',
      // 标题背景
      background: '#ffffff',
      // 行高
      lineHeight: '50px',
      // 字体大小
      fontSize: '20px',
      // 字体粗细
      fontWeight: 500,
      // 水平内边距
      padding: 0
    }
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
