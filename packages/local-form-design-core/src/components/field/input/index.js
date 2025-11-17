/*
 * @Descripttion: 单行文本
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 10:36:23
 */
import pc from './pc.vue'
import mobile from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  // 对应PC组件
  component: pc,
  // 对应H5组件
  mcomponent: mobile,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '单行输入',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段解释
    fieldDesc: '',
    // 组件类型
    type: 'input',
    // 组件分类
    category: componentCategoryEunms.BASIC,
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
    // 组件props
    componentProps: {
      // 提示语
      placeholder: '请输入',
      // 默认值
      defaultValue: '',
      // 最大长度
      maxlength: 256,
      // 是否只读
      readonly: false,
      // 是否必填
      required: false
    },
    // 表单校验规则
    rules: []
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
