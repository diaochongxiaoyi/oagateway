/*
 * @Descripttion: 日期范围
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-05 14:44:25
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
    name: '计算天(时)',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'calc-date-range',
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
    // 组件配置信息
    componentProps: {
      // 提示语
      placeholder: '请选择',
      // 最大长度
      maxlength: 256,
      // 展示类型
      type: 'daterange',
      // 显示格式  年-月-日| 年-月-日 时:分:秒
      format: 'yyyy-MM-dd',
      // 传值格式
      // valueFormat: 'timestamp',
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
