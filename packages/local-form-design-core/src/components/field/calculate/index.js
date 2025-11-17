/*
 * @Descripttion: 公式运算
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 16:14:38
 */
import PCalculate from './pc.vue'
import MCalculate from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: PCalculate,
  mcomponent: MCalculate,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '公式运算',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 是否需要入库
    insertDB: true,
    type: 'calculate',
    category: componentCategoryEunms.ADVANCED,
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
      placeholder: '自动计算',
      // 小数精度
      precision: 2,
      // 设置计算公式 简单公式配置 和 高级计算配置二选一
      // 简单|SIMPLE  高级|ADVANCED
      calcMode: 'SIMPLE',
      // 简单公式配置
      formula: [],
      // 高级计算配置脚本配置
      script: ''
    }
  },
  configComponent: ConfigPanel
}
