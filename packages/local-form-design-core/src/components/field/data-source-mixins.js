/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-20 13:03:27
 */
import { trRequestPost } from '@jxcc/tr-plugin-request'
export default {
  data() {
    return {
      options: []
    }
  },
  watch: {
    'schema.componentProps.apiId'(val, oldVal) {
      if (val != oldVal) {
        this.getInterfaceData()
      }
    },
    'schema.componentProps.apiLabelKey'(val, oldVal) {
      if (val != oldVal) {
        this.getInterfaceData()
      }
    },
    'schema.componentProps.apiValueKey'(val, oldVal) {
      if (val != oldVal) {
        this.getInterfaceData()
      }
    },
    'schema.componentProps.options'(val, oldVal) {
      this.options = val
    }
  },
  mounted() {
    if (this.schema.componentProps.dataSource == 'CUSTOME') {
      // 自定义
      this.options = this.schema.componentProps.options.filter(it => it.label && it.value)
    } else {
      // 通过接口获取
      this.getInterfaceData()
    }
  },
  methods: {
    getInterfaceData() {
      const id = this.schema.componentProps.apiId
      const apiLabelKey = this.schema.componentProps.apiLabelKey
      const apiValueKey = this.schema.componentProps.apiValueKey
      if (id && apiLabelKey && apiValueKey) {
        trRequestPost('/gateway/interface/internal/post', { id, sysCode: 'workFlowSystem' }).then(res => {
          const list = res.result?.content ?? []
          console.log('typeof list = ', typeof list, 'list = ', list)
          this.options =
            Array.isArray(list) &&
            list.map(it => {
              return {
                label: it[apiLabelKey],
                value: it[apiValueKey]
              }
            })
          // console.log('options', this.options)
        })
      }
    }
  }
}
