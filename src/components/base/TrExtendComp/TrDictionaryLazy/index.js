import TrSecondDict from './TrSecondDict'
import TrSecondDictName from './TrSecondDictName'

TrSecondDict.install = function (Vue) {
  Vue.component(TrSecondDict.name, TrSecondDict)
  Vue.component(TrSecondDictName.name, TrSecondDictName)
}

export default {
  TrSecondDict,
  TrSecondDictName
}
