/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 11:08:57
 */
import pc from './pc.vue'
import MSwitch from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: pc,
  mcomponent: MSwitch,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '开关',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'switch',
    // 组件分类
    category: componentCategoryEunms.BASIC,
    // 是否需要入库
    insertDB: true,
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
    componentProps: {
      // 展示类型  开关类型 switch 复选框 checkbox
      displayType: 'switch',
      // 提示语
      placeholder: '请输入',
      // 默认值
      defaultValue: false,
      // 字段联动配置
      relation: [],
      // 是否只读
      readonly: false,
      // 是否必填
      required: false
    }
  },
  configComponent: ConfigPanel
}
