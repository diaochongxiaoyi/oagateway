/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-01 10:44:58
 */
import PIframe from './pc.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: PIframe,
  mcomponent: PIframe,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '网页iframe',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'iframe',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
    // 是否需要入库
    insertDB: false,
    icon: 'el-icon-check',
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
      url: '',
      //是否只读
      readonly: false,

      // 样式
      style: {
        // 高度
        height: '200px'
      }
    }
  },
  configComponent: ConfigPanel
}
