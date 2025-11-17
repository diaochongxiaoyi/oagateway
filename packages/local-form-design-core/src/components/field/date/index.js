/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 13:09:04
 */
import PDate from './pc.vue'
import MDate from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: PDate,
  mcomponent: MDate,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '日期选择',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'date',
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
      // 提示语
      placeholder: '请选择',
      // 展示类型
      type: 'date',
      // 显示格式  年| 年-月| 年-月-日|年-月-日 时| 年-月-日 时:分| 年-月-日 时:分:秒
      format: 'yyyy-MM-dd',
      // 传值格式 传值统一为时间戳
      valueFormat: 'timestamp',
      // 默认值  系统日期/提交日期
      defaultNow: false,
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
