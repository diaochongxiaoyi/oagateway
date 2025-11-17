<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-07-17 17:22:47
-->
<template>
  <div style="text-align: left">
    <el-input
      v-if="!isButton && !textMode"
      v-model="showContent"
      :placeholder="placeholder"
      data-value="dhoni"
      :clearable="clearable"
      readonly
      :disabled="disabled"
      :style="'width:' + width"
      :width="width"
    >
      <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px"
        class="el-icon-s-operation"
        @click="!disabled && clickSelect()"
      />
    </el-input>
    <el-button v-if="isButton" :type="btnType" @click="clickSelect">{{ btnText }}</el-button>
    <slot name="tips" />
    <!-- 只读状态下显示纯文本 -->
    <span v-if="textMode && !isButton">{{ showContent }}</span>

    <tr-user-choice-dialog
      ref="tr-user-choice-dialog"
      :dialog-width="dialogWidth"
      :multiple="multiple"
      :organ-type="innerOrganType"
      :dimensions-types="['organization']"
      show-organ-type
      @confirm="onConfirm"
    />
  </div>
</template>

<script>
import { userListSort } from './api'
export default {
  name: 'UserChoice',
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    // input 宽度
    width: {
      type: String,
      default: '100%'
    },
    title: {
      type: String,
      default: '选择用户'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 文本模式，只显示描述
    textMode: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '900px'
    },
    clearable: {
      type: Boolean,
      default: true
    },
    isButton: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请选择用户'
    },
    btnText: {
      type: String,
      default: '请选择用户'
    },
    btnType: {
      type: String,
      default: 'primary'
    },
    organType: {
      type: String,
      default: 'administrative_organ'
    },
    sysCode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      innerOrganType: '',
      showContent: '',
      selectedUsers: []
    }
  },
  watch: {
    organType: {
      handler(newValue) {
        if (newValue) {
          this.innerOrganType = newValue
        }
      },
      immediate: true
    },
    value: {
      handler(val) {
        if (val) {
          this.initShowContent(val)
        } else {
          this.showContent = ''
          this.rightData = []
        }
      },
      immediate: true
    }
  },
  methods: {
    // 回显选择的用户
    initShowContent(val) {
      // val：String,val:Array
      const ids = val
      userListSort(ids).then(res => {
        this.selectedUsers = res?.result ?? []
        this.showContent = this.selectedUsers.map(i => i.name).join(',')
        this.$emit('afterInit', this.selectedUsers)
      })
    },
    // 点击选择
    clickSelect() {
      this.$refs['tr-user-choice-dialog'].openDialog({
        sysCode: this.sysCode,
        organType: this.innerOrganType,
        ids: this.value // 回显
      })
    },
    // 确认选择
    onConfirm({ nodes, organType }) {
      this.innerOrganType = organType
      this.selectedUsers = nodes
      let value = null
      const idList = nodes.map(i => i.id)
      if (this.multiple) {
        value = idList.join(',')
        this.$emit('selectData', {
          userList: nodes,
          organType: this.innerOrganType
        })
      } else {
        value = idList[0]
        this.$emit('selectData', nodes[0])
      }
      this.$emit('input', value)
      this.$emit('change', { value, data: nodes })
      // if (this.multiple) {
      //   this.$emit('selectData', this.rightData)
      //   this.$emit('input', this.rightKey.join(','))
      //   this.$emit('change', { value: this.rightKey, obj: this.rightData, index: this.$attrs.index })
      // } else {
      //   this.showContent = this.rightData && this.rightData[0] && this.rightData[0].name
      //   this.$emit('input', this.rightKey[0])
      //   this.$emit('selectData', this.rightData[0])
      //   this.$emit('departmentInfo', this.userDepartmentInfo)
      //   this.$emit('change', { value: this.rightKey[0], obj: this.rightData[0], index: this.$attrs.index })
      // }
    }
  }
}
</script>
