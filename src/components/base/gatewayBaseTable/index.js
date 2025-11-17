/*
 * @Descripttion: TrTable
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-30 14:05:29
 */
import TrTable from './src'

// 为组件提供 install 安装方法，供按需引入
TrTable.install = Vue => {
  Vue.component(TrTable.name, TrTable)
}

export default TrTable
