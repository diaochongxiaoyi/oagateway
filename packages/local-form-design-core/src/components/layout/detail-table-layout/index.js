/*
 * @Descripttion: 布局组件 子表单
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-20 11:05:49
 */
import DetailTableLayout from './DetailTableLayout.vue'
import ConfigPanel from './ConfigPanel.vue'
import { componentCategoryEunms } from '../../../constants'
export default {
  component: DetailTableLayout,
  mcomponent: DetailTableLayout,
  defaultSchema: {
    // 组件id
    id: '',
    // 组件名称
    name: '明细表',
    // 组件类型
    type: 'detail-table-layout',
    // 组件分类
    category: componentCategoryEunms.ADVANCED,
    // 组件字段名
    fieldCode: 'detail-table-layout',
    fieldName: '',
    // 组件对应icon
    icon: 'el-icon-edit',
    // 组件自定义配置
    componentProps: {
      // 删除动作
      hasDel: true,
      // 新增动作
      hasAdd: true,
      // 新增文字
      addText: '新增',
      // 合计列设置
      summaryColumn: []
    },
    children: []
  },
  configComponent: ConfigPanel
}
