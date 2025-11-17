<!--
 * @Descripttion: 计算公式配置弹窗
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-07 10:36:14
-->
<template>
  <el-dialog :visible.sync="visible" append-to-body :show-close="false">
    <template #title>
      <div style="display: flex; align-items: center">
        <div class="el-dialog__title">编辑计算公式</div>
        <el-radio-group v-model="schema.componentProps.calcMode" style="margin-left: 20px">
          <el-radio label="SIMPLE">简单模式</el-radio>
          <el-radio label="ADVANCED">高级模式</el-radio>
        </el-radio-group>
      </div>
    </template>
    <div class="calculate-edit-box">
      <div v-if="schema.componentProps.calcMode == 'SIMPLE'">
        <div class="calculate-edit-box__preview">
          <span v-for="(item, index) in formulaList" :key="index">{{ item.name }}</span>
          <div class="preview-actions">
            <el-button type="text" icon="el-icon-back" @click="handleBackFormula">退格</el-button>
            <el-button type="text" @click="handleClearFormula">清空</el-button>
          </div>
        </div>
        <div style="display: flex; margin-top: 10px; margin-bottom: 10px">
          <span>计算对象：</span>
          <!-- 表单内数值类型的字段才可作为变量参与计算 -->
          <div class="field-list">
            <span v-for="(item, index) in fieldList" :key="index" class="calc-btn" @click="handleAddFormula(item)">{{ item.name }}</span>
          </div>
        </div>
        <div class="symbol-list" style="margin-top: 10px; margin-bottom: 10px">
          <span>计算符号：</span>
          <span v-for="(item, index) in symbolList" :key="index" class="calc-btn" @click="handleAddFormula(item)">{{ item.name }}</span>
        </div>
        <div style="display: flex; margin-top: 10px; margin-bottom: 10px">
          <span>数字键盘：</span>
          <div class="symbol-list num-list">
            <span v-for="(item, index) in numberList" :key="index" class="calc-btn" @click="handleAddFormula(item)">{{ item.name }}</span>
          </div>
        </div>
      </div>
      <div v-else class="calculate-edit-advanced-box">
        <div>使用js构建任意计算规则，取表单字段值</div>
        <div style="display: flex; margin-top: 10px; margin-bottom: 10px">
          <span>计算对象：</span>
          <div class="field-list">
            <span v-for="(item, index) in fieldList" :key="index" class="calc-btn" @click="handleAddFormulaToCode(item)">{{
              item.name
            }}</span>
          </div>
        </div>

        <div style="height: 50vh">
          <tr-monaco-editor ref="tr-monaco-editor" v-model="script" language="javascript" />
        </div>
      </div>
    </div>
    <span slot="footer">
      <el-button @click="cancel">取消</el-button>
      <el-button type="primary" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { cloneDeep } from '../../../../../../tr-utils'
import { parseSchemas2FieldList, isInMianTable, findParentSchemaById } from '../../../../utils/common'
// import Mexp from 'math-expression-evaluator'
export default {
  name: 'CalculateEditDialog',
  inject: ['pageSchema'],
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  data() {
    return {
      visible: false,
      // 符号集合
      symbolList: [
        {
          name: '+',
          symbol: '+',
          type: 'SYMBOL'
        },
        {
          name: '-',
          symbol: '-',
          type: 'SYMBOL'
        },
        {
          name: 'x',
          symbol: '*',
          type: 'SYMBOL'
        },
        {
          name: '÷',
          symbol: '/',
          type: 'SYMBOL'
        },
        {
          name: '(',
          symbol: '(',
          type: 'SYMBOL'
        },
        {
          name: ')',
          symbol: ')',
          type: 'SYMBOL'
        }
      ],
      // 数字集合
      numberList: [
        {
          name: '1',
          symbol: '1',
          type: 'SYMBOL'
        },
        {
          name: '2',
          symbol: '2',
          type: 'SYMBOL'
        },
        {
          name: '3',
          symbol: '3',
          type: 'SYMBOL'
        },
        {
          name: '4',
          symbol: '4',
          type: 'SYMBOL'
        },
        {
          name: '5',
          symbol: '5',
          type: 'SYMBOL'
        },
        {
          name: '6',
          symbol: '6',
          type: 'SYMBOL'
        },
        {
          name: '7',
          symbol: '7',
          type: 'SYMBOL'
        },
        {
          name: '8',
          symbol: '8',
          type: 'SYMBOL'
        },
        {
          name: '9',
          symbol: '9',
          type: 'SYMBOL'
        },
        {
          name: '0',
          symbol: '0',
          type: 'SYMBOL'
        },
        {
          name: '.',
          symbol: '.',
          type: 'SYMBOL'
        }
      ],
      // 表单内可计算对象集合
      fieldList: [],
      formulaList: [],
      script: ''
    }
  },
  methods: {
    show() {
      this.visible = true
      this.getFields()
      // 回显

      if (this.schema.componentProps.calcMode == 'SIMPLE') {
        this.formulaList = this.schema.componentProps.formula
      } else {
        this.script = this.schema.componentProps.script
      }
    },
    cancel() {
      this.visible = false
    },
    confirm() {
      if (this.schema.componentProps.calcMode == 'SIMPLE') {
        const expression = Array.from(this.formulaList)
          .map(it => it.symbol)
          .join('')
        if (!this.formulaVerify(expression)) {
          this.$message.warning('计算公式有误')
          return
        }
        // try {
        //   const expression1 = Array.from(this.formulaList)
        //     .map(it => it.symbol)
        //     .join('')
        //   const mexp = new Mexp()
        //   const tokens = Object.entries(this.formData).map(([key, val]) => {
        //     return { token: key, type: 1, value: void 0 }
        //   })
        //   mexp.eval(expression1, tokens)

        //   // 模拟公式运算 校验公式是否正确
        //   const expression = Array.from(this.formulaList)
        //     .map(item => {
        //       if (item.type == 'SYMBOL') {
        //         return item.symbol
        //       } else {
        //         return '1 '
        //       }
        //     })
        //     .join('')
        //   new Function('return ' + expression)
        //   this.visible = false
        // } catch (e) {
        //   this.$message.warning('计算公式有误')
        // }
        this.visible = false
        this.schema.componentProps.formula = cloneDeep(this.formulaList)
        this.schema.componentProps.script = ''
      } else {
        // 校验公式是否正确
        this.schema.componentProps.formula = []
        this.schema.componentProps.script = this.script
      }
    },
    handleAddFormula(item) {
      this.formulaList.push(Object.assign({}, item))
    },
    handleClearFormula() {
      this.formulaList = []
    },
    handleBackFormula() {
      const index = this.formulaList.length - 1
      this.formulaList.splice(index, 1)
    },
    handleAddFormulaToCode(item) {
      this.$refs['tr-monaco-editor'].insertText(`this.formData['${item.symbol}']`)
    },
    // 获取计算对象
    getFields() {
      if (isInMianTable(this.pageSchema, this.schema.id)) {
        // 在主表中
        const fields = parseSchemas2FieldList(this.pageSchema.schemas)
        this.fieldList = fields
          .filter(it => ['input-number', 'amount'].includes(it.type))
          .map(it => {
            return {
              symbol: it.fieldCode,
              name: it.fieldName,
              type: 'FIELD'
            }
          })
      } else {
        // 在子表中
        const parent = findParentSchemaById(this.pageSchema.schemas, this.schema.id)
        console.log('parent', parent)
        return []
      }
    },
    formulaVerify(str) {
      let verifyState = null // 验证状态
      if (!str) {
        return this.$Message.error('公式不能为空')
      }
      str = str.replace(/ /g, '') // 去掉空格
      console.log('str', str)
      const chinese = new RegExp('[\\u4E00-\\u9FFF]+', 'g') // 汉字
      const english = new RegExp('[A-Za-z]+') // 字母
      /* 
        1、forEach 不能遍历字符串
        2、for循环找出字符串中的汉字与字母
      */
      for (let i = 0; i < str.length; i++) {
        if (chinese.test(str[i]) || english.test(str[i])) {
          // 找出汉字与字母并替换成 数字 1
          str = str.replaceAll(str[i], 1)
          // 判断字符串中是否存在加减乘除
          if (!str.match(/[*]|-|[/]|[+]/)) {
            verifyState = false
            break
          }
        }
      }
      console.log('str', str)
      // 如果公式错误会出现报错信息
      try {
        // 构造函数
        // 执行字符串
        const makeFun = new Function('return ' + str)
        try {
          makeFun()
          verifyState = true
          console.log('语法正确', makeFun())
        } catch (error) {
          verifyState = false
        }
      } catch (errorInfo) {
        verifyState = false
      }
      return verifyState
    }
  }
}
</script>

<style lang="scss" scoped>
.calculate-edit-box {
  font-size: 14px;
  line-height: 2;
  .calculate-edit-box__preview {
    border: 1px solid #f0f0f0;
    border-radius: 2px;
    min-height: 60px;
    padding: 4px 10px;
    position: relative;
    .preview-actions {
      position: absolute;
      bottom: 0;
      right: 8px;
    }
  }
  .field-list {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;

    .calc-btn {
      height: 24px;
      padding: 0 4px;
      text-align: center;
      line-height: 24px;
      display: inline-block;
    }
  }
  .symbol-list {
    .calc-btn {
      height: 22px;
      width: 22px;
      padding: 0;
      text-align: center;
      line-height: 22px;
      display: inline-block;
    }
  }
  .num-list {
    width: 110px;
    line-height: 2.5;
    overflow: hidden;
  }

  .calc-btn {
    padding: 4px 8px;
    margin: 0 6px;
    background: #ebeef5;
    cursor: pointer;

    &:hover {
      background: #fafafa;
    }
  }
}
</style>
