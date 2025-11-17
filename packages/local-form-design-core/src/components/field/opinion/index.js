/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 10:14:47
 */
import pc from './pc.vue'
import mobile from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: pc,
  mcomponent: mobile,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '意见栏',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'opinion',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
    // 是否需要入库
    insertDB: true,
    // 组件对应icon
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
    // 有数据源的表名
    tableCode: null,
    componentProps: {}
  },
  configComponent: ConfigPanel
}
