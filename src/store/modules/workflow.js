/*
 * @Descripttion: 存储流程转换的信息
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-03 11:06:01
 */
import formDesignAPI from '@/apis/modules/form-design'
import workflowAPI from '@/apis/modules/workflow'
import { trRequestGet } from '@jxcc/tr-plugin-request'
const state = {
  processsConversionInfo: {},
  srcFormSchema: {},
  srcFormData: {},
  archiveSaveModel: {}, // 流程归档保存的模型
  fieldsMapping: {} // 字段映射
}
const mutations = {
  SET_PROCESSCON_INFO: (state, status) => {
    state.processsConversionInfo = status
  },
  SET_SRC_FORMSCHEMA: (state, status) => {
    state.srcFormSchema = status
  },
  // 原流程表单的数据
  SET_SRC_FORMDATA: (state, status) => {
    state.srcFormData = status
  },
  SET_FIELDS_MAPPING: (state, status) => {
    state.fieldsMapping = status
  },
  setArchiveSaveModel(state, payload) {
    // 新增
    state.archiveSaveModel = payload
  }
}
const actions = {
  // 查询原流程表单数据
  fetchSrcFormData({ commit, state, dispatch }, params) {
    trRequestGet(formDesignAPI.getFormData, params)
      .then(resp => {
        if (resp && resp.result) {
          commit('SET_SRC_FORMDATA', resp.result)
        }
      })
      .catch(console.log)
  },
  // 查询原流程和目标流程的表达字段映射
  fetchSrcTargetProcessMapping({ commit, state, dispatch }, queryModel) {
    trRequestGet(workflowAPI.getFieldsMapping, queryModel)
      .then(resp => {
        if (resp && resp.result) {
          const fieldMappingJson = resp.result.fieldMappingJson
          const fieldMappingObj = JSON.parse(fieldMappingJson)
          commit('SET_FIELDS_MAPPING', fieldMappingObj)
          console.log('fieldsMapping = ', fieldMappingObj)
        } else {
          commit('SET_FIELDS_MAPPING', [])
        }
      })
      .catch(console.log)
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
