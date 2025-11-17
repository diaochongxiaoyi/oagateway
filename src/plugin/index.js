/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-07 14:20:59
 */
import Vue from 'vue'
import './component'
// 文件上传
import BaseUpload from '@/components/BaseUpload'
Vue.component('base-upload', BaseUpload)
// 工作流审批
import CommonApprove from '@/components/CommonApprove.vue'
Vue.component('common-approve', CommonApprove)

import ExamineAndApprove from '@/components/ExamineAndApprove'
Vue.component('examine-and-approve', ExamineAndApprove)

import BaseUserChoice from '@/components/base/BaseUserChoice/BaseUserChoice'
Vue.component('base-user-choice', BaseUserChoice)

import BaseUserChoiceAddress from '@/components/base/BaseUserChoiceAddress/BaseUserChoiceAddress'
Vue.component('base-user-choice', BaseUserChoiceAddress)

import BaseTransfer from '@/components/base/BaseTransfer/BaseTransfer'
Vue.component('base-transfer', BaseTransfer)

import TrArchivesSelect from '@/components/TrExtendComp/TrArchives'
Vue.component('tr-archives', TrArchivesSelect)

import TrDictionary from '@/components/TrExtendComp/TrDictionary'
Vue.component('tr-dictionary', TrDictionary)

import ColorPicker from '@/components/ColorPicker'
Vue.component('color-picker', ColorPicker)

import BaseMutUserChoice from '@/components/base/BaseMutUserChoice/BaseMutUserChoice'
Vue.component('base-mut-user-choice', BaseMutUserChoice)

import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice'
Vue.component('base-organization-choice', BaseOrganizationChoice)

import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
Vue.component('gateway-user-choice', gatewayUserChoice)

import gatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
Vue.component('gateway-organ-choice', gatewayOrganChoice)

// 初始化request
import initRquestPlugin from './init-request'
initRquestPlugin()

import trUiPc from '@jxcc/tr-ui-pc'
import '@jxcc/tr-ui-pc/lib/index.css'
Vue.use(trUiPc)

import trUiCommon from '@jxcc/tr-ui-common'
import '@jxcc/tr-ui-common/lib/index.css'
Vue.use(trUiCommon)

import trPluginTable from '@jxcc/tr-plugin-table'
import '@jxcc/tr-plugin-table/lib/index.css'
Vue.use(trPluginTable)

import trPluginUpload from '@jxcc/tr-plugin-upload'
import '@jxcc/tr-plugin-upload/lib/index.css'
Vue.use(trPluginUpload)

// 多个表单校验
import { multiFormValidateSync } from '@/utils/lib/common'
Vue.prototype.$multiFormValidatePlus = multiFormValidateSync
