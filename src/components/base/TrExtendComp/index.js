/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-07-05 09:29:04
 */
const components = {
  TrDictionarySelect: () => import('./TrDictionarySelect'),
  TrSecondDict: () => import('./TrDictionaryLazy/TrSecondDict'),
  TrSecondDictName: () => import('./TrDictionaryLazy/TrSecondDictName')
}
export default components
