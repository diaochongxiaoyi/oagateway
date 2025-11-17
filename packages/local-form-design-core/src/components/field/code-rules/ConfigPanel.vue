<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 11:06:24
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="101px" label-position="left">
      <label-editor :schema="currentSchema" />
      <el-divider>编号规则</el-divider>
      <el-form-item label="">
        <el-radio-group v-model="currentSchema.componentProps.quote" @change="handleRulesChange">
          <el-radio label="customize">自定义</el-radio>
          <el-radio label="exist">引用已有规则</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="编号规则名称:">
        <el-input v-if="currentSchema.componentProps.quote === 'customize'" v-model="currentSchema.componentProps.name"></el-input>
        <el-select v-else v-model="currentSchema.componentProps.name" @change="handleNameChange">
          <el-option v-for="item in rules" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="编号预览:">
        <el-input v-model="currentSchema.componentProps.preview" :disabled="true"></el-input>
      </el-form-item>
      <!-- 编号规则表单 -->
      <code-rule-form
        v-model="currentSchema.componentProps.rules"
        :disabled="currentSchema.componentProps.quote === 'exist'"
      ></code-rule-form>
      <div style="display: flex; justify-content: center">
        <el-button v-if="currentSchema.componentProps.quote !== 'exist'" type="primary" style="margin-top: 20px" @click="handleSaveRules"
          >保存编辑规则</el-button
        >
      </div>
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import codeRulesApi from './code-rules.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import CodeRuleForm from './components/CodeRuleForm.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, CodeRuleForm },
  inject: ['designer'],
  data() {
    return {
      dataZero: '',
      date: '',
      rules: []
    }
  },
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  watch: {
    'currentSchema.componentProps.rules': {
      handler(val) {
        if (val) {
          this.currentSchema.componentProps.preview = ''
          for (let i = 0; i < val.length; i++) {
            if (val[i].type === 'fixed' && val[i].value != '') {
              this.currentSchema.componentProps.preview = this.currentSchema.componentProps.preview + val[i].value
            } else if (val[i].type === 'sysdate' && val[i].value != '') {
              const monthZero = new Date().getMonth() + 1 > 10 ? '' : '0'
              const dateZero = new Date().getDate() > 10 ? '' : '0'
              if (val[i].value === '〔YYYY〕') {
                this.date = '〔' + new Date().getFullYear() + '〕'
              } else if (val[i].value === 'YYYY') {
                this.date = `${new Date().getFullYear()}`
              } else if (val[i].value === '〔YYYY-MM〕') {
                this.date = '〔' + new Date().getFullYear() + monthZero + `${new Date().getMonth() + 1}` + '〕'
              } else if (val[i].value === 'YYYY-MM') {
                this.date = `${new Date().getFullYear()}` + monthZero + `${new Date().getMonth() + 1}`
              } else if (val[i].value === '〔YYYY-MM-DD〕') {
                this.date =
                  '〔' + new Date().getFullYear() + monthZero + `${new Date().getMonth() + 1}` + dateZero + new Date().getDate() + '〕'
              } else {
                this.date =
                  `${new Date().getFullYear()}` + monthZero + `${new Date().getMonth() + 1}` + dateZero + `${new Date().getDate()}`
              }
              this.currentSchema.componentProps.preview = this.currentSchema.componentProps.preview + this.date
            } else {
              if (val[i].value.startIndex != null) {
                if (val[i].value.checked) {
                  this.dataZero = ''
                  for (let j = 1; j < val[i].value.bitNum; j++) {
                    this.dataZero = this.dataZero + '0'
                  }
                } else {
                  this.dataZero = ''
                }
                this.currentSchema.componentProps.preview =
                  this.currentSchema.componentProps.preview + this.dataZero + val[i].value.startIndex
              }
            }
          }
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    this.fetchAllCodeRules()
  },
  methods: {
    /**
     *@description 拉取可引用的规则编码
     */
    fetchAllCodeRules() {
      const state = this.$store.state
      const params = {
        sysId: state.user.systemId,
        organizationId: state.user.deptId
      }
      trRequestGet(codeRulesApi.all, params).then(res => {
        if (res && res.result) {
          this.rules = res.result
        }
      })
    },
    /**
     *@description 根据规则类型,响应编号规则内容
     */
    handleRulesChange(e) {
      if (e === 'exist') {
        this.fetchAllCodeRules()
      } else {
        this.currentSchema.componentProps = {
          maxlength: 256,
          //编号id
          id: null,
          //编号规则
          quote: 'customize',
          //编号规则名称
          name: '',
          //编号预览
          preview: '',
          //编码规则
          rules: [
            {
              id: 1,
              draggable: true,
              type: 'fixed',
              label: '固定字符：',
              value: ''
            },
            {
              id: 2,
              draggable: true,
              type: 'sysdate',
              label: '系统日期',
              value: ''
            },
            {
              id: 3,
              draggable: true,
              type: 'code',
              label: '编号字符',
              value: {
                //编号位数
                bitNum: 0,
                //补齐位数
                checked: false,
                //起始号
                startIndex: null,
                //取号规则
                radio: null
              }
            }
          ]
        }
      }
    },
    /**
     *@description 响应规则编码选择变化
     */
    handleNameChange(id) {
      console.log('id= ', id)
      trRequestGet(codeRulesApi.getOneById, { id }).then(res => {
        if (res && res.result) {
          this.currentSchema.componentProps.name = res.result.name
          this.currentSchema.componentProps.preview = res.result.preview
          this.currentSchema.componentProps.quote = 'exist'
          this.currentSchema.componentProps.id = id
          this.currentSchema.componentProps.rules = JSON.parse(res.result.ruleConfig)
          this.currentSchema.valueFormat = res.result.code
        }
      })
    },
    /**
     *@description 新增,编辑编码规则
     */
    handleSaveRules() {
      this.schema = this.currentSchema
      console.log(this.schema.componentProps)
      const rules = this.schema.componentProps.rules.filter(item => item.type === 'code')
      const ruleConfig = JSON.stringify(this.schema.componentProps.rules)
      const state = this.$store.state // 从vuex中取值
      const params = {
        id: this.schema.componentProps.id != null ? this.schema.componentProps.id : null,
        name: this.schema.componentProps.name,
        preview: this.schema.componentProps.preview,
        bitNum: rules[0].value.bitNum ? rules[0].value.bitNum : 0,
        startIndex: Number(rules[0].value.startIndex),
        ruleConfig: ruleConfig,
        sysId: state.user.systemId,
        organizationId: state.user.deptId
      }
      if (params.bitNum === 0) {
        this.$message.warning('请输入编号位数')
      } else if (params.startIndex === null) {
        this.$message.warning('请输入起始号')
      } else if (rules[0].value.radio === null) {
        this.$message.warning('请选择取号规则')
      } else {
        const apiName = this.schema.componentProps.id === null ? 'save' : 'updateById'
        trRequestPost(codeRulesApi[apiName], params)
          .then(res => {
            if (res.code === 200) {
              this.schema.valueFormat = res.result
              console.log('handleSaveCodeRules = ', res.result)
              this.visible = false
              this.$emit('success')
            }
          })
          .catch(console.log)
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
