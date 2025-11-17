<template>
  <div>
    <tr-search-form
      :form-option="formOption"
      :ref-instance.sync="formOption.ref"
      @handleChangeEvent="handleChangeEvent"
      @reset="formResetClick"
      @search="formSearchClick"
    >
      <!-- 其他按钮插槽 -->
      <template #operators>
        <el-button :size="formOption.size || 'default'">其他按钮</el-button>
      </template>
    </tr-search-form>
  </div>
</template>

<script>
// import SelectOrganizationChoice from '../../../components/SelectOrganizationChoice.vue'
import TrSearchForm from './TrSearchForm.vue'
const tempList = [
  {
    id: 2,
    snameL2: '集团本部',
    snumber: '0101',
    slevel: 2,
    sparentid: 1,
    sparentname: '江铜集团',
    sdisplaynameL2: '江铜集团_集团本部'
  },
  {
    id: 3,
    snameL2: '股份公司领导',
    snumber: '010101',
    slevel: 3,
    sparentid: 2,
    sparentname: '集团本部',
    sdisplaynameL2: '江铜集团_集团本部_股份公司领导'
  },
  {
    id: 4,
    snameL2: '公司领导',
    snumber: '01010101',
    slevel: 4,
    sparentid: 3,
    sparentname: '股份公司领导',
    sdisplaynameL2: '江铜集团_集团本部_股份公司领导_公司领导'
  },
  {
    id: 5,
    snameL2: '总助',
    snumber: '01010102',
    slevel: 4,
    sparentid: 3,
    sparentname: '股份公司领导',
    sdisplaynameL2: '江铜集团_集团本部_股份公司领导_总助'
  },
  {
    id: 6,
    snameL2: '副三总师',
    snumber: '01010103',
    slevel: 4,
    sparentid: 3,
    sparentname: '股份公司领导',
    sdisplaynameL2: '江铜集团_集团本部_股份公司领导_副三总师'
  },
  {
    id: 7,
    snameL2: '集团公司领导',
    snumber: '010102',
    slevel: 3,
    sparentid: 2,
    sparentname: '集团本部',
    sdisplaynameL2: '江铜集团_集团本部_集团公司领导'
  },
  {
    id: 8,
    snameL2: '公司领导',
    snumber: '01010201',
    slevel: 4,
    sparentid: 7,
    sparentname: '集团公司领导',
    sdisplaynameL2: '江铜集团_集团本部_集团公司领导_公司领导'
  },
  {
    id: 9,
    snameL2: '党委办公室',
    snumber: '010103',
    slevel: 3,
    sparentid: 2,
    sparentname: '集团本部',
    sdisplaynameL2: '江铜集团_集团本部_党委办公室'
  },
  {
    id: 10,
    snameL2: '秘书服务',
    snumber: '01010301',
    slevel: 4,
    slongnumber: null,
    sparentid: 9,
    sparentname: '党委办公室',
    sdisplaynameL2: '江铜集团_集团本部_党委办公室_秘书服务'
  },
  {
    id: 11,
    snameL2: '机要信访',
    snumber: '01010302',
    slevel: 4,
    sparentid: 9,
    sparentname: '党委办公室',
    sdisplaynameL2: '江铜集团_集团本部_党委办公室_机要信访'
  }
]
const tempUser = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'Florida',
  'Georgia',
  'Hawaii',
  'Idaho',
  'Illinois',
  'Indiana',
  'Iowa',
  'Kansas',
  'Kentucky',
  'Louisiana',
  'Maine',
  'Maryland',
  'Massachusetts',
  'Michigan',
  'Minnesota',
  'Mississippi',
  'Missouri',
  'Montana',
  'Nebraska',
  'Nevada',
  'New Hampshire',
  'New Jersey',
  'New Mexico',
  'New York',
  'North Carolina',
  'North Dakota',
  'Ohio',
  'Oklahoma',
  'Oregon',
  'Pennsylvania',
  'Rhode Island',
  'South Carolina',
  'South Dakota',
  'Tennessee',
  'Texas',
  'Utah',
  'Vermont',
  'Virginia',
  'Washington',
  'West Virginia',
  'Wisconsin',
  'Wyoming'
]

export default {
  name: 'Example',
  components: { TrSearchForm },
  data() {
    return {
      formOption: {
        ref: null, // 内部form实例
        formData: {
          proposalName: '', // 建议名称
          submitDate: '', // 提报日期
          merchantsName: '', // 客户名称
          searchUser: '', // 查询用户
          department: '', // 选择部门
          sex: 1, // *性别: 0:男 1:女
          status: 1, // *状态: 0：停用，1：启用(默认为1)',
          phone: '', // 手机号码
          createDate: '', // 创建时间
          valDate: '' // el日期选择范围
        },
        formItems: [
          // input
          {
            label: '建议名称',
            value: 'proposalName',
            type: 'input',
            bind: {
              disabled: true
            }
          },
          // date-picker
          // daterange2
          // daterange3
          // datemonth
          // datepicker
          {
            label: '提报日期',
            value: 'submitDate',
            type: 'daterange',
            bind: {
              format: 'yyyy-MM-dd',
              rangeSeparator: '至',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd',
              pickerOptions: {
                shortcuts: [
                  {
                    text: '最近一周',
                    onClick(picker) {
                      const end = new Date()
                      const start = new Date()
                      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
                      picker.$emit('pick', [start, end])
                    }
                  },
                  {
                    text: '最近一个月',
                    onClick(picker) {
                      const end = new Date()
                      const start = new Date()
                      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
                      picker.$emit('pick', [start, end])
                    }
                  },
                  {
                    text: '最近三个月',
                    onClick(picker) {
                      const end = new Date()
                      const start = new Date()
                      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
                      picker.$emit('pick', [start, end])
                    }
                  },
                  {
                    text: '最近六个月',
                    onClick(picker) {
                      const end = new Date()
                      const start = new Date()
                      start.setTime(start.getTime() - 3600 * 1000 * 24 * 180)
                      picker.$emit('pick', [start, end])
                    }
                  },
                  {
                    text: '最近一年',
                    onClick(picker) {
                      const end = new Date()
                      const start = new Date()
                      start.setTime(start.getTime() - 3600 * 1000 * 24 * 360)
                      picker.$emit('pick', [start, end])
                    }
                  }
                ]
              }
            }
          },
          // search
          {
            label: '客户名称',
            value: 'merchantsName',
            type: 'select',
            listTypeName: 'merchantsAllList',
            labelKey: 'snameL2',
            valueKey: 'snumber',
            bind: {
              remote: true,
              reserveKeyword: true
            },
            // 统一事件传递
            event: {
              focus: () => {
                console.log('onfocus')
                setTimeout(() => {
                  this.formOption.listTypes.merchantsAllList = tempList
                }, 200)
              }
            }
          },
          // searchUser
          {
            label: '查询用户',
            value: 'searchUser',
            type: 'select',
            listTypeName: 'searchUserList',
            bind: {
              remote: true,
              reserveKeyword: true,
              remoteMethod: e => {
                console.log('remoteMethod parmas', e)
                const list = tempUser.map(it => {
                  return { value: `value:${it}`, label: `label:${it}` }
                })
                const filterResult = list.filter(item => {
                  return item.label.toLowerCase().indexOf(e.toLowerCase()) > -1
                })
                console.log('filterResult', filterResult)
                this.formOption.listTypes.searchUserList = filterResult
              }
            }
          },
          // search
          // input
          // select
          // select1
          // select2
          // select3  奇葩需求，入参不要ID，需要特殊的
          {
            label: '性别',
            value: 'sex',
            type: 'select',
            bind: { disabled: false },
            listTypeName: 'sexList',
            labelKey: 'label',
            valueKey: 'value'
          },
          {
            label: '状态',
            value: 'status',
            type: 'select',
            listTypeName: 'statusList',
            labelKey: 'key',
            valueKey: 'value'
          },
          {
            label: '手机号码',
            value: 'phone',
            type: 'input',
            bind: { maxlength: 11 }
          },
          {
            label: '创建时间',
            value: 'createDate',
            type: 'year',
            bind: { valueFormat: 'yyyy' }
          },
          {
            label: 'ele日期',
            rules: {
              required: true,
              message: '请选择element日期',
              trigger: 'change'
            }, // el-form-item rules规则
            value: 'valDate',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        // el-form rules规则
        rules: {
          phone: [{ required: true, message: '请输入手机号码', trigger: 'blur' }],
          sex: [{ required: true, message: '请选择性别', trigger: 'change' }]
        },
        // 相关列表
        listTypes: {
          sexList: [
            { label: '女', value: 1 },
            { label: '男', value: 0 }
          ],
          statusList: [
            { key: '启用', value: 1 },
            { key: '停用', value: 0 }
          ],
          merchantsAllList: [],
          searchUserList: []
        }
      }
    }
  },
  methods: {
    // 重置点击
    formResetClick() {
      // 重置/设置数据
      this.formOption.formData.proposalName = '重置点击'
      this.formOption.ref.clearValidate()
    },
    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    },
    // 查询点击
    formSearchClick() {
      this.formOption.ref.validate(valid => {
        if (!valid) return
        console.log('最终数据', this.formOption.formData)
      })
    }
  }
}
</script>

<style></style>
