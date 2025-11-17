/*
 * @Descripttion: 正文上传
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 13:05:59
 */
import PcMainTextOffice from './PcMainTextOffice.vue'
import mobile from './mobile.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'

export default {
  // 对应PC组件
  component: PcMainTextOffice,
  // 对应H5组件
  mcomponent: mobile,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '正文上传(oa)',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'main-text-office',
    // 组件对应icon
    icon: 'el-icon-edit',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
    // 是否需要入库
    insertDB: true,
    // 标签配置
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
      accept: 'word',
      // 最大文件大小
      maxFileSize: 500,
      // 最大数量
      limit: 1,
      // 是否只读
      readonly: false,
      // 是否必填
      required: false
    },
    // 是否允许多人编辑
    allowCoEdit: false,
    // 套红模板
    setOfRedTemplates: [],
    // 正文模板
    mainTextTemplates: [],
    // 表单校验规则
    rules: []
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
