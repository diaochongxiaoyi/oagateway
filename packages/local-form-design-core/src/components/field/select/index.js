/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 11:12:43
 */
import pc from './pc.vue'
import ConfigPanel from './ConfigPanel.vue'
import mobile from './mobile.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: pc,
  mcomponent: mobile,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '下拉列表',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'select',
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
      // 最大长度
      maxlength: 256,
      // 是否多选
      multiple: false,
      clearable: true,
      //====================================================//
      // 选项来源 CUSTOME/自定义 INTERFACE/数据接口
      dataSource: 'CUSTOME',
      // 选项来源 自定义选项设置
      options: [
        {
          label: '选项1',
          value: 'Xe2Zy63M'
        },
        {
          label: '选项2',
          value: 'riujP5iw'
        }
      ],
      // 选项来源 接口配置
      apiId: '',
      apiCode: '',
      apiName: '',
      apiLabelKey: '',
      apiValueKey: '',
      // 字段联动配置
      relation: [],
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
