/*
 * @Descripttion: 单体集成 上下文
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-02 09:05:15
 */

// 字典所属服务编码(服务路由)  基础平台项目使用不需要设置  其他项目需要设置
let _dict4ServiceCode = null

export const setDictServiceCode = code => {
  _dict4ServiceCode = code
}
export const getDictServiceCode = () => {
  return _dict4ServiceCode
}
