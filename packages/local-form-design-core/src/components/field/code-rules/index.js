/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 11:06:40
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
    name: '编号',
    // 字段编码
    fieldCode: '',
    // 字段名称
    fieldName: '',
    // 字段说明
    fieldDesc: '',
    // 组件类型
    type: 'component-number',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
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
    //编号规则编码
    valueFormat: null,
    // 组件自定义配置
    componentProps: {
      maxlength: 256,
      //编号id
      id: null,
      //编号规则
      quote: 'customize',
      //编号规则名称
      name: '',
      //编号预览
      preview: '',
      //编码规则
      rules: [
        {
          id: 1,
          draggable: true,
          type: 'fixed',
          label: '固定字符：',
          value: ''
        },
        {
          id: 2,
          draggable: true,
          type: 'sysdate',
          label: '系统日期',
          value: ''
        },
        {
          id: 3,
          draggable: true,
          type: 'code',
          label: '编号字符',
          value: {
            //编号位数
            bitNum: 0,
            //补齐位数
            checked: false,
            //起始号
            startIndex: null,
            //取号规则
            radio: null
          }
        }
      ]
      // bitNum: 1,
      // startIndex: null,
      // radio: null,
      // checked: false
    },
    // 表单校验规则
    rules: []
  },
  // 组件配置面板
  configComponent: ConfigPanel
}
