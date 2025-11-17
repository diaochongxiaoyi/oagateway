<!--
 * @Descripttion: 表单渲染器
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-19 09:44:11
-->
<template>
  <div :key="key" class="tr-form-build">
    <el-form v-if="platform == 'PC'" v-bind="rootSchema.componentProps" ref="main-form" :model="state.formData">
      <field-item-wapper v-for="(schema, index) in rootSchema.children" :key="index" :schema="schema" />
    </el-form>
    <van-form v-else v-bind="rootSchema.componentProps" ref="main-form">
      <field-item-wapper v-for="(schema, index) in rootSchema.children" :key="index" :schema="schema" />
    </van-form>
  </div>
</template>

<script>
import FieldItemWapper from '../components/field-item-wapper/index.vue'
import { cloneDeep } from '../../../tr-utils'
import dayjs from 'dayjs'
import { pageManager } from '../utils/page-manager'
import { parseSchemas2FormData, findFieldCodeByType } from '../utils/common'
import { Toast } from 'vant'

export default {
  name: 'index',
  components: { FieldItemWapper },
  provide() {
    return {
      pageSchema: this.pageSchema,
      designer: {
        setInternalFieldRequireIds: this.setInternalFieldRequireIds,
        removeInternalFieldRequireIds: this.removeInternalFieldRequireIds,
        setInternalFieldHideIds: this.setInternalFieldHideIds,
        removeInternalFieldHideIds: this.removeInternalFieldHideIds,
        setInternalFieldDisabledIds: this.setInternalFieldDisabledIds,
        removeInternalFieldDisabledIds: this.removeInternalFieldDisabledIds,
        setInternalFieldUnDisabledIds: this.setInternalFieldUnDisabledIds,
        removeInternalFieldUnDisabledIds: this.removeInternalFieldUnDisabledIds,
        state: this.state
      },
      builderExtendData: this.builderExtendData
    }
  },
  props: {
    pageSchema: {
      type: Object,
      require: true,
      default: () => {}
    },
    platform: {
      type: String,
      default: 'PC'
    },
    // 表单构建模式 add:新建 edit:编辑 view:查看
    builderMode: {
      type: String,
      default: 'add'
    },
    // 是否忽略表单默认的的必填和只读配置
    ignoreFieldDefault: {
      type: Boolean,
      default: false
    },
    // 扩展数据项
    builderExtendData: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      formDataNew: null,
      state: {
        // PC || H5
        platform: this.platform,
        // 编辑模式
        mode: 'builder',
        // 表单数据
        formData: null,
        // 表单构建模式
        builderMode: this.mode,
        //======================================//
        // 表单字段隐藏集合 外部设置
        externalFieldHideIds: [],
        // 表单字段必填集合 外部设置
        externalFieldRequireIds: [],
        // 表单字段禁用集合 外部设置
        externalFieldDisabledIds: [],
        //======================================//
        // 表单字段隐藏集合 内部设置
        internalFieldHideIds: [],
        // 表单字段必填集合 内部设置
        internalFieldRequireIds: [],
        // 表单字段禁用集合 内部设置
        internalFieldDisabledIds: [],
        internalFieldUnDisabledIds: [],
        //======================================//
        // 是否忽略表单默认的的必填和只读配置  用来处理表单和工作流结合是 默认配置是由外部传递进来的
        ignoreFieldDefault: false
        //======================================//
      },
      key: new Date().getTime()
    }
  },
  computed: {
    rootSchema() {
      console.log('99999999999rootSchema pageSchema', this.pageSchema.schemas[0].children)
      return cloneDeep(this.pageSchema).schemas[0]
    }
  },
  watch: {
    ignoreFieldDefault: {
      handler(nVal, oVal) {
        this.state.ignoreFieldDefault = nVal
      },
      immediate: true
    },
    platform: {
      handler(nVal, oVal) {
        this.state.platform = nVal
      }
    },
    builderMode: {
      handler(nVal, oVal) {
        this.state.builderMode = nVal
      },
      immediate: true
    },

    pageSchema: {
      handler(nVal, oVal) {
        // 解析schemas配置生成主表formData
        pageManager.reset()
        this.state.formData = null
        console.log('表单渲染初始化formData数据2', nVal?.schemas[0].children, 101)
        const formData = parseSchemas2FormData(nVal?.schemas[0].children ?? [])
        console.log('表单渲染初始化formData数据1', formData)
        this.state.formData = formData
        this.$nextTick(() => {
          this.formDataNew = cloneDeep(formData)
        })
        this.key = new Date().getTime()
      },
      immediate: true
    }
  },
  created() {
    pageManager.reset()
  },
  methods: {
    // 获取表单数据
    async getFormData() {
      // 校验表单数据
      const validate = await this.multiFormValidate([this.$refs['main-form']])
      if (validate) {
        return this.state.formData
      } else {
        return null
      }
    },
    /**
     * @description 直接获取表单数据，不要校验
     */
    getPlainFormData() {
      return this.state.formData
    },
    // 设置表单数据
    // TODO:设置数据额时候增加邮件字段，并赋值,所有表单都有emailId
    setFormData(data) {
      this.$nextTick(() => {
        console.log('设置表单数据', data)
        console.log('this.formData1', JSON.stringify(this.state.formData))
        for (const key in data) {
          this.$set(this.state.formData, key, data[key])
        }
        console.log('this.formData2', JSON.stringify(this.state.formData))
        // const components = pageManager.getComponentInstances()
        // console.log('components', components)
        const subTables = findFieldCodeByType(this.pageSchema.schemas[0].children, 'detail-table-layout')
        if (subTables.length) {
          subTables.forEach(subTable => {
            pageManager.getComponentInstance(subTable).setFormData(data[subTable])
          })
        }
      })
    },
    optionData(val, formData, flag) {
      const curFormData = cloneDeep(formData)
      if (this.state.externalFieldRequireIds) {
        // 根据快接意见反显意见栏
        const obj = {}
        let option
        if ((flag !== 'pass' && flag !== 'reject') || !val) {
          option = ''
        } else {
          option = `${val} ----${this.$store.state.user.sysuser.name}(${dayjs().format('YYYY-MM-DD HH:mm:ss')})\n`
        }
        // 遍历当前的表单构建器的组件
        const arr = this.pageSchema?.schemas[0].children ?? []
        if (arr) {
          arr.forEach(item => {
            if (item.type === 'opinion') {
              if (this.state.externalFieldRequireIds.toString().indexOf(item.fieldCode) >= 0) {
                obj[item.fieldCode] = option
              }
            }
          })
        }

        if (!curFormData[Object.keys(obj)]) {
          curFormData[Object.keys(obj)] = option
        } else {
          // 说明里面有数据了
          // 1. 根据人名替换
          // 2. 如果不存在，则直接添加
          if (curFormData[Object.keys(obj)].indexOf(this.$store.state.user.sysuser.name) >= 0) {
            // 说明里面有数据了,根据分行符拆开成列表
            const opionList = curFormData[Object.keys(obj)].split('\n')
            opionList.forEach((item, index) => {
              if (item.indexOf(this.$store.state.user.sysuser.name) >= 0) {
                // 去掉换行符号
                opionList[index] = option.replace(/\n/g, '')
              }
            })
            curFormData[Object.keys(obj)] = opionList.join('\n')
          } else {
            curFormData[Object.keys(obj)] += option
          }
        }

        this.setFormData(curFormData)
      }
    },
    // 表单整体 禁用
    disableForm() {
      console.log(' 表单整体 禁用 disableForm')
      const componentInstances = pageManager.getComponentInstances()
      Object.values(componentInstances).forEach(componentInstance => {
        if (Object.hasOwnProperty.call(componentInstance, 'setDisabled')) {
          componentInstance.setDisabled()
        }
      })
    },
    // 表单整体 取消禁用
    enableForm() {
      const componentInstances = pageManager.getComponentInstances()
      Object.values(componentInstances).forEach(componentInstance => {
        if (Object.hasOwnProperty.call(componentInstance, 'setEnabled')) {
          componentInstance.setEnabled()
        }
      })
    },
    //=======================内部联动设置==============================//
    setInternalFieldHideIds(ids) {
      this.state.internalFieldHideIds.push(...ids)
    },
    removeInternalFieldHideIds(ids) {
      this.state.internalFieldHideIds = this.state.internalFieldHideIds.filter(it => !ids.includes(it))
    },
    setInternalFieldRequireIds(ids) {
      this.state.internalFieldRequireIds.push(...ids)
    },
    removeInternalFieldRequireIds(ids) {
      this.state.internalFieldRequireIds = this.state.internalFieldRequireIds.filter(it => !ids.includes(it))
    },
    setInternalFieldDisabledIds(ids) {
      this.state.internalFieldDisabledIds.push(...ids)
    },
    removeInternalFieldDisabledIds(ids) {
      this.state.internalFieldDisabledIds = this.state.internalFieldDisabledIds.filter(it => !ids.includes(it))
    },
    setInternalFieldUnDisabledIds(ids) {
      this.state.internalFieldUnDisabledIds.push(...ids)
    },
    removeInternalFieldUnDisabledIds(ids) {
      this.state.internalFieldUnDisabledIds = this.state.internalFieldUnDisabledIds.filter(it => !ids.includes(it))
    },
    // 重置内部联动状态
    resetInternalFieldRelation() {
      this.state.internalFieldDisabledIds = []
      this.state.internalFieldRequireIds = []
      this.state.internalFieldHideIds = []
    },
    //=======================内部联动设置==============================//
    //========================外部联动设置=============================//
    // 设置表单隐藏字段集合
    setFieldHideIds(ids) {
      this.state.externalFieldHideIds = ids
    },
    // 设置表单禁用字段集合
    setFieldDisabledIds(ids) {
      this.state.externalFieldDisabledIds = ids
      Array.from(ids).forEach(id => {
        const componentInstance = pageManager.getComponentInstance(id)
        if (componentInstance && Object.hasOwnProperty.call(componentInstance, 'setDisabled')) {
          componentInstance.setDisabled()
        }
      })
    },
    // 设置表单必填字段集合
    setFieldRequireIds(ids) {
      this.state.externalFieldRequireIds = ids
    },
    // 工作流 对表单字段控制  只针对工作流提供的方法！！！
    workflowFieldControl(arr = []) {
      // 数据结构
      // [{
      //   fieldLabel: '', // 字段标签名
      //   fieldName: '', // 字段名称
      //   props: {
      //     display: false, // 显示
      //     editable: false, // 编辑
      //     required: false // 必填
      //   }
      // }]
      this.state.ignoreFieldDefault = true
      const hideIds = []
      const disabledIds = []
      const requireIds = []
      console.log('workflowFieldControl', arr)
      Array.from(arr).forEach(item => {
        if (!item.props.display) {
          // 收集隐藏字段
          hideIds.push(item.fieldName)
        }
        if (!item.props.editable) {
          // 收集禁用字段
          disabledIds.push(item.fieldName)
        }
        if (item.props.required) {
          // 收集必填字段
          requireIds.push(item.fieldName)
        }
      })
      console.log('hideIds', hideIds)
      console.log('disabledIds', disabledIds)
      console.log('requireIds', requireIds)
      this.$nextTick(() => {
        this.setFieldHideIds(hideIds)
        this.setFieldDisabledIds(disabledIds)
        this.setFieldRequireIds(requireIds)
      })
    },
    //========================外部联动设置=============================//
    multiFormValidate(formRefs = [], exec) {
      let promise
      if (typeof exec !== 'function') {
        promise = new Promise((resolve, reject) => {
          exec = function (valid) {
            // valid ? resolve(valid) : reject(valid)
            resolve(valid)
          }
        })
      }
      Promise.all(
        formRefs.map(it => {
          if (Object.hasOwnProperty.call(it, 'getFormInstance')) {
            return it.getFormInstance().validate()
          } else {
            return it.validate()
          }
        })
      )
        .then(res => {
          exec(true)
        })
        .catch(e => {
          console.log('校验未通过', e)
          if (this.platform === 'PC') {
            window.ELEMENT &&
              window.ELEMENT.Message({
                message: '校验未通过',
                type: 'warning'
              })
          } else {
            Toast.fail('校验未通过！')
          }

          if (promise) {
            exec(false)
          }
        })
      if (promise) {
        return promise
      }
    }
  }
}
</script>

<style></style>
