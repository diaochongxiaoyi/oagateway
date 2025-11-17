<template>
  <div style="display: flex; align-items: center">
    <el-input
      v-if="!textMode"
      v-model.trim="formatValue"
      v-bind="{ ...$attrs }"
      :placeholder="placeholder"
      :readonly="readOnly"
      :size="size"
      :disabled="disabled"
      type="number"
      @blur="onBlur"
      @focus="onFocus"
      @input.native="changeFunc"
    >
      <span v-if="unit" slot="append">{{ unit }}</span>
    </el-input>
    <span v-else class="unitSpan">{{ formatValue }} {{ unit }}</span>
    <span v-if="selectUnit">
      <el-select v-model="unitValue" :disabled="disabled">
        <el-option v-for="item in optionList" :key="item.id" :value="item.value" :label="item.label" />
      </el-select>
    </span>
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'

export default {
  name: 'BaseAmount',
  props: {
    value: {
      type: [Number, String],
      desc: '真实数值',
      default: ''
    },
    decimal: {
      type: Number,
      desc: '保留小数位数',
      default: 2
    },
    integer: {
      type: Boolean,
      desc: '限制为整数',
      debug: false
    },
    lessZero: {
      type: Boolean,
      desc: '是否输入负数',
      default: false
    },
    max: {
      type: Number,
      default: 99999999999999
    },
    unit: {
      type: String,
      desc: '计量单位',
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入'
    },
    textMode: {
      type: Boolean,
      desc: '文本模式，只显示描述',
      default: false
    },

    readOnly: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      required: false,
      default: 'mini'
    },
    disabled: {
      type: Boolean,
      required: false,
      default: false
    },
    selectUnit: {
      type: Boolean,
      default: false
    },
    selectUnitName: {
      type: String,
      default: ''
    },
    unitNameValue: {
      type: String,
      default: ''
    },
    refreshUnitNameValue: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      focused: false,
      maxValue: ['10', '100', '1000', '10000', '100000', '1000000', '10000000', '100000000'],
      optionList: getDictionaryListFromType('amount_unit'),
      unitValue: this.unitNameValue
    }
  },
  computed: {
    formatValue: {
      get() {
        let fValue = ''

        if (this.focused) {
          if (this.value && this.value !== 0) {
            fValue = this.value.toString().replace(/,/g, '')
          }
        } else {
          if (this.value !== '') {
            if (this.value === 0) {
              fValue = 0
              console.log(this.value, 104)
            } else {
              //   fValue = this.value.toString()
              //   const val = fValue.substr(0, fValue.indexOf('.') !== -1 ? fValue.indexOf('.') : fValue.length)
              //   let data = this.priceFormat(val)
              //   data += fValue.substr(fValue.indexOf('.'), fValue.length)
              fValue = this.value
            }
          }
        }

        return fValue
      },
      set(value) {
        if (value === '') {
          this.$emit('input', '')
          // 修复赋值后可以再添加负号的bug
        } else if (!isNaN(value) && value.substring(0, 1) !== '-' && value.indexOf('.') < 0) {
          // 添加了最大值属性
          if (Number(value) > this.max) {
            const max = this.max.toString()
            if (this.maxValue.includes(max) && this.maxValue.includes(value)) {
              this.$emit('input', this.max)
            } else {
              this.$emit('input', Number(value.toString().substring(0, this.max.toString().length - 1)))
            }
            // const leng = max.slice(0, 1) === '1' && max.match(/0/g).length === max.length - 1 ? max.length : max.length - 1
          } else {
            // 只可以输入一个0
            this.$emit('input', value === '0' || value === '00' ? '0' : Number(value))
          }
        } else {
          //   去除数字和。.以外的字符
          let vModel = ''
          // 判断可以输入负数并且只能第一位输入
          if (this.lessZero && value.indexOf('-') === 0) {
            // eslint-disable-next-line no-useless-escape
            vModel = value.replace(/[^\d\.\-\。]/g, '')
            // eslint-disable-next-line no-useless-escape
            vModel = vModel.replace(/\-{2,}/g, '-')
            // eslint-disable-next-line no-useless-escape
            vModel = vModel.replace('-', '$#$').replace(/\-/g, '').replace('$#$', '-')
          } else {
            // eslint-disable-next-line no-useless-escape
            vModel = value.replace(/[^\d\.\。]/g, '')
          }
          // 必须保证第一个为数字而不是.
          vModel = vModel.replace(/^\./g, '')
          vModel = vModel.replace(/。/g, '.')
          // 保证只有出现一个.而没有多个.
          if (!this.integer) {
            vModel = vModel.replace(/\.{2,}/g, '.')
            vModel = vModel.replace('.', '$#$').replace(/\./g, '').replace('$#$', '.')
          } else {
            vModel = vModel.replace(/\./g, '')
          }
          if (vModel > this.max) {
            const max = this.max.toString()
            if (this.maxValue.includes(max) && this.maxValue.includes(value)) {
              this.$emit('input', this.max)
            } else {
              this.$emit('input', Number(value.toString().substring(0, this.max.toString().length - 1)))
            }
            // this.$emit('input', Number(vModel.toString().substring(0, this.max.toString().length)))
          } else {
            this.$emit('input', vModel)
          }
        }
      }
    }
  },
  watch: {
    unitValue: {
      handler: function (val) {
        this.$emit('unitChange', val)
      },
      immediate: true
    },
    unitNameValue: {
      handler: function (val) {
        if (this.refreshUnitNameValue) {
          this.unitValue = val
        }
      }
    }
  },
  methods: {
    changeFunc() {
      const arr = this.value.toString().split('')
      const iszreo = arr.every(item => {
        return item === '0' || item === '.'
      })
      // 当数据是0.0000只有0样式时 会绕过判断 Numbe()判断
      if (iszreo) {
        this.$emit('changeFunc', 0)
      } else {
        if (Number(this.value) !== 0 && this.value !== '-') {
          let num = null
          // 当0.0000000小数点后的0超过6位时 会触发科学计数法出现e 这里进行筛选
          if (Number(this.value).toString().indexOf('e') > 0) {
            this.$emit('changeFunc', 0)
          } else {
            if (this.value.toString().indexOf('.') > 0) {
              // 截取小数点后几位 不四舍五入
              const index = this.value.toString().indexOf('.') * 1
              num = this.cutZero(this.value.toString().substring(0, index + 1 + this.decimal))
              console.log(num, 101)
            } else {
              num = this.cutZero(this.value.toString())
            }
          }
          this.$emit('changeFunc', Number(num))
        } else if (this.value === '-') {
          // 禁止只输入一个负号的情况
          this.$emit('changeFunc', '')
        }
      }
    },
    priceFormat(price) {
      return price.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')
    },
    onBlur() {
      const arr = this.value.toString().split('')
      const iszreo = arr.every(item => {
        return item === '0' || item === '.'
      })
      // 当数据是0.0000只有0样式时 会绕过判断 Numbe()判断
      if (iszreo) {
        this.$emit('input', 0)
      } else {
        if (Number(this.value) !== 0 && this.value !== '-') {
          let num = null
          // 当0.0000000小数点后的0超过6位时 会触发科学计数法出现e 这里进行筛选
          if (Number(this.value).toString().indexOf('e') > 0) {
            this.$emit('input', 0)
          } else {
            if (this.value.toString().indexOf('.') > 0) {
              // 截取小数点后几位 不四舍五入
              const index = this.value.toString().indexOf('.') * 1
              num = this.cutZero(this.value.toString().substring(0, index + 1 + this.decimal))
            } else {
              num = this.cutZero(this.value.toString())
            }
          }

          this.$emit('input', Number(num))
          this.$emit('blur')
        } else if (this.value === '-') {
          // 禁止只输入一个负号的情况
          this.$emit('input', '')
          this.$emit('blur')
        }
      }

      this.focused = false
    },
    onFocus() {
      this.focused = true
    },
    cutZero(old) {
      old = old.toString()
      // 拷贝一份 返回去掉零的新串
      let newstr = old

      // 循环变量 小数部分长度
      const leng = old.length - old.indexOf('.') - 1
      // 判断是否有效数
      if (old.indexOf('.') > -1) {
        // 循环小数部分
        for (let i = leng; i > 0; i--) {
          // 如果newstr末尾有0
          if (newstr.lastIndexOf('0') > -1 && newstr.substr(newstr.length - 1, 1) === 0) {
            const k = newstr.lastIndexOf('0')
            // 如果小数点后只有一个0 去掉小数点
            if (newstr.charAt(k - 1) === '.') {
              return newstr.substring(0, k - 1)
            } else {
              // 否则 去掉一个0
              newstr = newstr.substring(0, k)
            }
          } else {
            // 如果末尾没有0
            return newstr
          }
        }
      }
      return old
    }
  }
}
</script>
<style scoped>
.unitSpan {
  margin: 0px 5px;
}
</style>
