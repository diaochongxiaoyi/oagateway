/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-02 15:16:29
 */
import { commonConfig, displayOption } from '@/designModule/js/config'

export const settingConfig = {
  displayOption: {
    ...displayOption,
    //是否显示顶端数据样式的tab栏
    dataAllocation: { enable: true },
    dataSourceType: { enable: false },
    params: { enable: false },
    metricField: {
      // 指标
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    dimensionField: {
      // 表格列
      label: '表格列', // 维度/查询字段
      enable: false,
      multiple: true // 是否多选
    }
  }
}

const customConfig = {
  type: 'button',
  // 名称
  title: '查询',
  // 自定义属性
  customize: {
    bindComponents: [],
    // 类型
    type: 'primary',
    //按钮名称
    buttonTitle: '按钮',
    // 背景颜色
    backgroundColor: '#409EFF',
    // 字体颜色
    fontColor: '#fff',
    // 字体大小
    fontSize: 14,
    //高度样式
    buttonHeightStyle: '1',
    //图片显示方式
    imgShowStyle: '2',
    //宽高
    height: 30,
    width: 70,
    //背景图片
    bgImgList: [],
    bgImgPosition: 'center center',
    // 图标
    icon: {
      // 图标名称
      name: '',
      // 位置
      position: ''
    },
    borderStyle: {
      // 边框颜色
      borderColor: '#409EFF',
      // 边框宽度
      borderWidth: 1,
      // 边框样式
      borderStyle: 'solid',
      // 边框圆角
      borderRadiusLT: 16,
      borderRadiusRT: 16,
      borderRadiusRB: 16,
      borderRadiusLB: 16
    }
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
