/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-31 15:16:52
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
    id: '',
    // 组件名称
    name: '文件上传',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'file-uploader',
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
    // 组件自定义配置
    componentProps: {
      // 文件类型
      accept: '',
      // 最大数量
      limit: 10,
      // TODO:最大文件大小
      maxFileSize: 100,
      maxFileSizelimit: 100,
      // 是否只读
      readonly: false,
      // 是否必填
      required: false,
      // 提示
      placeholder: '多个文件类型使用,分隔，例如：.doc,.pdf'
    },
    // 表单校验规则
    rules: []
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
