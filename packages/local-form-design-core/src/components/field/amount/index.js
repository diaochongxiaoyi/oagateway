/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-25 13:18:06
 */
import pc from './pc.vue'
import MInputNumber from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: pc,
  mcomponent: MInputNumber,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '金额输入',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    type: 'amount',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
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
      // 提示语
      placeholder: '请输入',
      // 默认值
      defaultValue: void 0,
      // 最小值
      min: 0,
      // 最大值
      max: 9999,
      // 小数位
      precision: 2,
      // 是否开启千分位
      controlThousands: true,
      // 金额中文大写
      rmbUpperCase: true,
      // 是否只读
      readonly: false,
      // 是否必填
      required: false
    },
    // 表单校验规则
    rules: []
  },
  configComponent: ConfigPanel
}
