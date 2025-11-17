/*
 * @Descripttion: 处理工作流中的编码组件
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-07-23 16:09:34
 */
import { treeFind } from '@jxcc/tr-utils'
import { trRequestGet } from '@jxcc/tr-plugin-request'
const BASE_URL = '/formgateway/baseplatformForm'
const apis = {
  // 根据code查询最新的内容
  getDetailByCode: BASE_URL + '/codeRule/getOneByCode/{code}'
}

export default {
  data() {
    return {
      componentNumberschemas: [] // 编码组件的schemas
    }
  },
  watch: {
    'pageSchema.schemas': {
      handler(schemas) {
        if (schemas) {
          const componentNumberschemas = []
          treeFind(schemas, (node, index, arr, parent) => {
            if (node.type == 'component-number') {
              componentNumberschemas.push(node)
            }
          })

          this.componentNumberschemas = componentNumberschemas

          // 新发起的流程编号
          if (!this.$route.query.businessKey) {
            this.autoGenCodeForTypeTwo(componentNumberschemas, {})
          }
        }
      },
      deep: true
    }
  },
  methods: {
    /**
     * @description 拟稿时候生成，需要将有数据的过滤出去
     */
    autoGenCodeForTypeTwo(componentNumberschemas, formData) {
      // 需要过滤楚没有数据的
      this.$nextTick(() => {
        // const formData = this.$refs['trFormBuilderRef'].getPlainFormData()
        const emptySchemas = componentNumberschemas.filter(cs => !formData[cs.fieldCode])
        this.commonAutoGenCodeForType(emptySchemas, 2)
      })
    },
    /**
     * @description 提交拟稿的时候生成
     * */
    async _autoGenCodeForTypeThree() {
      const componentNumberschemas = this.componentNumberschemas
      let formData = {}
      if (this.$refs['trFormBuilderRef']) {
        formData = this.$refs['trFormBuilderRef'].getPlainFormData()
      }
      const emptySchemas = componentNumberschemas.filter(cs => !formData[cs.fieldCode])
      await this.commonAutoGenCodeForType(emptySchemas, 3)
    },
    /**
     * @description 最后一个流程节点调用，再代办页面调用
     */
    async _autoGenCodeForType4() {
      const componentNumberschemas = this.componentNumberschemas
      let formData = {}
      if (this.$refs['trFormBuilderRef']) {
        formData = this.$refs['trFormBuilderRef'].getPlainFormData()
      }
      const emptySchemas = componentNumberschemas.filter(cs => !formData[cs.fieldCode])
      await this.commonAutoGenCodeForType(emptySchemas, 4)
    },
    /**
     * @description 通用的自动生成编码的函数
     */
    async commonAutoGenCodeForType(componentNumberschemas, type) {
      const updatePromises = []

      for (const schema of componentNumberschemas) {
        const lastedRules = await this.fetchLastedCodeRulesByCode(schema.valueFormat)

        if (lastedRules.find(s => s.type === 'code')?.value?.radio === type) {
          try {
            const startIndex = await this._autoGetNextStartIndex({
              ruleCode: schema.valueFormat
            })
            const fullCode = this._getFullCodeByStartIndex(lastedRules, startIndex)
            await this.checkCodeRuleValue(fullCode, startIndex, schema)

            // 将表单更新操作添加到 Promise 数组
            const updatePromise = this.updateFormData(schema.fieldCode, fullCode)
            updatePromises.push(updatePromise)
          } catch (error) {
            console.error(`Error processing schema ${schema.fieldCode}:`, error)
            // 可以选择是否终止整个流程，或者继续处理其他 schema
          }
        }
      }

      // 等待所有表单更新操作完成
      await Promise.all(updatePromises)
    },
    /**
     * @description 根据编码的code查询最新的编码规则
     * @param {String|Number} code 编码规则的code
     * @returns {Array} rules 编码的ruleConfig
     */
    async fetchLastedCodeRulesByCode(code) {
      const resp = await trRequestGet(apis.getDetailByCode, { code }).catch(console.log)
      if (resp && resp.result) {
        const ruleConfig = resp.result.ruleConfig ?? '[]'
        return JSON.parse(ruleConfig)
      } else {
        return []
      }
    },
    /**
     * @description 更新表单
     * */
    async updateFormData(fieldCode, fullCode) {
      const formData = this.$refs['trFormBuilderRef'].getPlainFormData()
      const newFormData = {
        ...formData,
        [fieldCode]: fullCode
      }
      await this.$refs['trFormBuilderRef'].setFormData(newFormData)
    },
    /**
     * @description 校验编码是否合适
     */
    async checkCodeRuleValue(fullCode, startIndex, schema) {
      const params = {
        formCode: this.saveModel.formCode, // 表单编码
        formVersion: this.saveModel.formVersion, // 表单版本号
        fullCode, // 完整的编号
        numberCode: startIndex, // 上一步取号返回的数字编号
        ruleCode: schema.valueFormat // 规则编码
      }
      console.log('checkCodeRuleValue params ===> ', params)
      const resp = await this.$commonGet('code-rules', 'check', params).catch(console.log)
      return resp && resp.code === 200
    },
    /**
     * @description 自动取号： 自动获取下一个startIndex
     *
     * setFormData(data)
     * 同步叔给表单data: {fieldCode:data}
     * codeRules也要同步进去
     * **/
    async _autoGetNextStartIndex({ ruleCode }) {
      const formCode = this.saveModel.formCode
      const formVersion = this.saveModel.formVersion
      const resp = await this.$commonGet('code-rules', 'next', {
        formCode,
        formVersion,
        ruleCode // 规则编号
      })
      if (resp && resp.code === 200) {
        return resp.result
      }
    },
    //--------------------------------------------------------------
    _getFullCodeByStartIndex(rules, startIndex) {
      if (!rules) return ''

      return rules.reduce((fullCode, rule) => {
        switch (rule.type) {
          case 'fixed':
            return fullCode + (rule.value || '')
          case 'sysdate':
            return fullCode + this.getFormattedDate(rule.value)
          default:
            return fullCode + this.getNumberCode(rule, startIndex)
        }
      }, '')
    },
    getFormattedDate(format) {
      const now = new Date()
      const year = now.getFullYear()
      const month = (now.getMonth() + 1).toString().padStart(2, '0')
      const day = now.getDate().toString().padStart(2, '0')

      switch (format) {
        case '〔YYYY〕':
          return `〔${year}〕`
        case 'YYYY':
          return `${year}`
        case '〔YYYY-MM〕':
          return `〔${year}${month}〕`
        case 'YYYY-MM':
          return `${year}${month}`
        case '〔YYYY-MM-DD〕':
          return `〔${year}${month}${day}〕`
        default:
          return ``
      }
    },
    getNumberCode(rule, startIndex) {
      if (startIndex == null) return ''
      const numbit = String(startIndex).length
      const padding = rule.value.checked ? '0'.repeat(rule.value.bitNum - numbit) : ''
      return padding + startIndex
    }
    //--------------------------------------------
  }
}
