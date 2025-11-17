/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-13 10:07:47
 */
import TrFormDesigner from './src/designer'
import TrFormBuilder from './src/builder'
import { pluginManager } from './src/utils/plugin-manager'
import { setupComponent } from './src/components/index'

import LabelEditor from './src/components/extensions/label-editor/LabelEditor.vue'
import RulesEditor from './src/components/extensions/rules-editor/RulesEditor.vue'

export { TrFormDesigner, TrFormBuilder, pluginManager, setupComponent, LabelEditor, RulesEditor }
