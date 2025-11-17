/*
 * @Descripttion: 链接组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 14:05:10
 */
import PLink from './pc.vue'
import MLink from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: PLink,
  mcomponent: MLink,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '链接',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'link',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
    // 是否需要入库
    insertDB: false,
    icon: 'el-icon-edit',
    // 标签宽度
    labelWidth: null,
    // 隐藏标签
    labelHidden: false,
    // 标签字体颜色
    labelColor: '#333333',
    // 标签字体大小
    labelFontSize: '14px',
    // 标签字体粗细
    labelFontWeight: 500,
    componentProps: {
      // 链接地址
      href: '',
      // 打开方式
      target: '_blank',
      // 链接文本
      text: '点击跳转'
    }
  },
  configComponent: ConfigPanel
}
