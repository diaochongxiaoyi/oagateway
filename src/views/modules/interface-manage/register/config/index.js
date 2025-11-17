/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-04-25 15:04:53
 */
// import TrExtendComp from '@/components/TrExtendComp'
import { systemnameSystemList, dictDataList } from '../../apis'
const addConfig = vm => {
  const isEdit = vm.isEdit
  const isView = vm.mode == 'view'
  const baseInfo = [
    {
      id: 'apiCode',
      label: '接口编码',
      prop: 'apiCode',
      required: true,
      disabled: () => isEdit,
      component: 'tr-input',
      bind: {
        placeholder: '接口编码'
      }
    },
    {
      id: 'apiName',
      label: '接口名称',
      prop: 'apiName',
      required: true,
      component: 'tr-input',
      bind: {
        placeholder: '接口名称'
      }
    },
    // {
    //   id: 'sysCode',
    //   label: '所属系统',
    //   prop: 'sysCode',
    //   required: true,
    //   component: 'tr-select',
    //   bind: {
    //     labelKey: 'name',
    //     valueKey: 'code',
    //     filterable: true,
    //     multiple: true,
    //     join: true,
    //     optionsFunc: async () => {
    //       const res = await systemnameSystemList()
    //       return res?.result ?? []
    //     }
    //   }
    // type: 'multiple',
    // component: TrExtendComp.TrArchivesSelect,
    // bind: {
    //   textMode: isView,
    //   multiple: true,
    //   archivesType: 'systemList'
    // },
    // event: {
    //   redundant: e => {
    //     vm.saveModel.sysId = e.obj?.id ?? ''
    //   }
    // }
    //},
    {
      id: 'apiWay',
      label: '接口方式',
      prop: 'apiWay',
      disabled: true,
      // component: TrExtendComp.TrDictionary,
      // bind: {
      //   textMode: isView,
      //   dicType: 'INTERFACE_TYPE'
      // }
      component: 'tr-select',
      bind: {
        labelKey: 'dictValue',
        valueKey: 'dictCode',
        optionsFunc: async () => {
          const res = await dictDataList({ dictTypeCode: 'INTERFACE_TYPE' })
          return res?.result ?? []
        }
      }
    },
    {
      id: 'apiUrl',
      label: '接口地址',
      prop: 'apiUrl',
      required: true,
      component: 'tr-input',
      bind: {
        placeholder: '接口地址'
      }
    },
    {
      id: 'apiType',
      label: '接口类型',
      prop: 'apiType',
      required: true,
      // component: TrExtendComp.TrDictionary,
      // bind: {
      //   textMode: isView,
      //   dicType: 'INTERFACE_REQUEST_TYPE'
      // }
      component: 'tr-select',
      bind: {
        labelKey: 'dictValue',
        valueKey: 'dictCode',
        optionsFunc: async () => {
          const res = await dictDataList({ dictTypeCode: 'INTERFACE_REQUEST_TYPE' })
          return res?.result ?? []
        }
      }
    },
    {
      id: 'bodyType',
      label: '报文类型',
      prop: 'bodyType',
      required: true,
      // component: TrExtendComp.TrDictionary,
      // bind: {
      //   textMode: isView,
      //   dicType: 'INTERFACE_BODY_TYPE'
      // }
      component: 'tr-select',
      bind: {
        labelKey: 'dictValue',
        valueKey: 'dictCode',
        optionsFunc: async () => {
          const res = await dictDataList({ dictTypeCode: 'INTERFACE_BODY_TYPE' })
          return res?.result ?? []
        }
      }
    },
    {
      id: 'requestType',
      label: '请求方式',
      prop: 'requestType',
      required: true,
      // component: TrExtendComp.TrDictionary,
      // bind: {
      //   textMode: isView,
      //   dicType: 'INTERFACE_REQUEST_WAY'
      // }
      component: 'tr-select',
      bind: {
        labelKey: 'dictValue',
        valueKey: 'dictCode',
        optionsFunc: async () => {
          const res = await dictDataList({ dictTypeCode: 'INTERFACE_REQUEST_WAY' })
          return res?.result ?? []
        }
      }
    },
    {
      id: 'pageFlag',
      label: '是否分页',
      prop: 'pageFlag',
      // component: TrExtendComp.TrDictionary,
      // bind: {
      //   textMode: isView,
      //   dicType: 'INTERFACE_BODY_TYPE'
      // }
      component: 'tr-select',
      bind: {
        labelKey: 'label',
        valueKey: 'value',
        optionsFunc: async () => {
          return [
            { label: '是', value: 0 },
            { label: '否', value: 1 }
          ]
        }
      }
    },
    {
      id: 'apiMsg',
      label: '接口描述',
      prop: 'apiMsg',
      column: 3,
      component: 'tr-textarea',
      bind: {
        placeholder: '接口描述'
      }
    },
    {
      id: '接口Demo',
      label: '接口Demo',
      prop: 'apiTestBody',
      column: 3,
      component: 'tr-textarea',
      bind: {
        placeholder: '接口Demo'
      }
    }
  ]
  const apiConfigListTable = {
    columns: [
      isView
        ? {
            title: '参数位置',
            field: 'configType',
            // component: TrExtendComp.TrDictionary,
            bind: {
              textMode: true,
              dicType: 'REQUEST_DATA_TYPE'
            }
          }
        : {
            title: '参数位置',
            field: 'configType',
            editRender: {
              name: 'tr-select',
              props: {
                labelKey: 'dictValue',
                valueKey: 'dictCode',
                optionsFunc: async () => {
                  const res = await dictDataList({ dictTypeCode: 'REQUEST_DATA_TYPE' })
                  return res?.result ?? []
                }
              }
            }
            // canEdit: true,
            // configEdit: {
            //   rules: [{ required: true, message: '请选择组织', trigger: 'blur' }],
            //   label: '参数位置',
            //   // component: TrExtendComp.TrDictionary,
            //   bind: {
            //     dicType: 'REQUEST_DATA_TYPE'
            //   }
            // }
          },
      isView
        ? {
            title: 'KEY',
            field: 'apiKey'
          }
        : {
            title: 'KEY',
            field: 'apiKey',
            editRender: {
              name: 'tr-input'
            }
            // canEdit: true,
            // configEdit: {
            //   label: '键'
            // }
          },
      isView
        ? {
            title: 'VALUE',
            field: 'apiValue'
          }
        : {
            title: 'VALUE',
            field: 'apiValue',
            editRender: {
              name: 'tr-input'
            }
            // canEdit: !isView,
            // configEdit: {
            //   label: '值'
            // }
          },
      {
        title: '是否显示',
        field: 'showFlag',
        editRender: {
          name: 'tr-select',
          props: {
            labelKey: 'label',
            valueKey: 'value',
            options: [
              {
                label: '是',
                value: 0
              },
              {
                label: '否',
                value: 1
              }
            ]
          }
        }
      },
      isView
        ? {
            title: '参数名称',
            field: 'ext1'
          }
        : {
            title: '参数名称',
            field: 'ext1',
            editRender: {
              name: 'tr-input'
            }
            // canEdit: !isView,
            // configEdit: {
            //   label: '备注'
            // }
          }
    ],
    topButtons: [
      {
        name: '添加',
        title: '添加',
        type: 'primary',
        func: () => {
          vm.apiConfigList.push({
            _id: new Date().getTime(),
            apiKey: '',
            apiValue: '',
            configType: '',
            delFlag: 0,
            showFlag: 1
          })
        }
      }
    ],
    rowButtons: [
      {
        name: '删除',
        title: '删除',
        func: ({ row, rowIndex }) => {
          vm.apiConfigList.splice(rowIndex, 1)
        }
      }
    ]
  }

  return { baseInfo, apiConfigListTable }
}

export default addConfig
