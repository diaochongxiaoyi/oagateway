/*
 * @Descripttion: 关联表单扩展组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 10:36:56
 */
import pc from './pc.vue'
import mobile from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
export default {
  component: pc,
  mcomponent: mobile,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '关联表单',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    type: 'related-process',
    category: 'ADVANCED',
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
    // 有数据源的表名
    tableCode: null,
    componentProps: {
      placeholder: '请选择',
      // 关联的表单：code,name,sysId
      relatedCode: '',
      relatedName: '',
      sysId: '',
      // 是否必填
      required: false
    },
    // 表单校验规则
    rules: []
  },
  configComponent: ConfigPanel
}
