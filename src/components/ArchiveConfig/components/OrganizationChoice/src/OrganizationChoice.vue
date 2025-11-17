<template>
  <div>
    <el-input
      v-if="!isButton && !textMode"
      :value="showContent"
      :placeholder="placeholder"
      readonly
      :clearable="clearable"
      :disabled="disabled"
      @clear="handleClear"
      @click.native="!disabled && handleOrgSelect()"
    >
      <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px; cursor: pointer"
        class="el-icon-s-operation"
      />
    </el-input>
    <el-button v-if="isButton" :type="btnType" :disabled="disabled" @click="handleOrgSelect">{{ btnText }}</el-button>
    <!-- 显示纯文本 -->
    <span v-if="textMode && !isButton">{{ showContent }}</span>

    <!-- 组织选择弹窗 -->
    <tr-organization-choice-dialog
      ref="tr-organization-choice-dialog"
      :dialog-width="dialogWidth"
      :multiple="multiple"
      show-organ-type
      @confirm="organizationChoiceSuccess"
    />
  </div>
</template>

<script>
import apis from './api'
import { trRequestGet } from '@jxcc/tr-plugin-request'
export default {
  name: 'OrganizationChoice',
  props: {
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 组织类型
    organType: {
      type: String,
      default: ''
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: false
    },
    // 多选返回是否join操作 不操作返回数组对象
    join: {
      type: Boolean,
      default: false
    },
    // 展示组织名称全路径
    fullName: {
      type: Boolean,
      default: false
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
      default: false
    },
    // 指定查询的组织id集合  默认为1是为了新增时查询行政组织的组织树根节点 新的接口根据类型查询组织树不需要默认为1
    idBus: {
      type: Array,
      default: () => []
    },
    placeholder: {
      type: String,
      default: '请选择组织'
    },
    isButton: {
      type: Boolean,
      default: false
    },
    btnText: {
      type: String,
      default: '请选择部门'
    },
    btnType: {
      type: String,
      default: 'primary'
    },
    // 系统的sysCode
    sysCode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selectedNode: [],
      backupSelectedNode: [],
      showContent: '',
      defaultValue: '',
      dialogVisible: false,
      organizationList: [],
      innerOrganType: ''
    }
  },
  watch: {
    value: {
      handler(val) {
        if (!val || val.length === 0) {
          this.showContent = ''
          this.selectedNode = []
        } else {
          this.init()
        }
      },
      immediate: true
    },
    organType: {
      handler(val) {
        this.innerOrganType = val
      },
      immediate: true
    }
  },
  methods: {
    init() {
      // 根据value获取描述、初始化右侧已选列表
      const params = { id_bus: this.value, organType: this.organType }
      if (this.multiple && Array.isArray(this.value)) {
        params.id_bus = this.value.join(',')
      }
      trRequestGet(apis.organizationPageList, params).then(res => {
        this.selectedNode = res.result.records
        this.$emit('afterInit', this.selectedNode)
        // 是否展示组织全路径名称
        if (this.fullName) {
          this.showContent = res.result.records.map(it => it.sdisplaynameL2 || it.snameL2).join(',')
        } else {
          this.showContent = res.result.records.map(it => it.snameL2).join(',')
        }
      })
    },
    // 选择后的内容
    handleOrgSelect() {
      this.$refs['tr-organization-choice-dialog'].openDialog({
        sysCode: this.sysCode,
        organType: this.organType,
        ids: this.multiple && Array.isArray(this.value) ? this.value.join(',') : this.value
      })
    },
    handleClear() {
      this.showContent = ''
      this.selectedNode.length = 0
      const nullValue = this.value instanceof Array ? [] : null
      this.$emit('input', nullValue)
    },
    organizationChoiceSuccess({ nodes, organType }) {
      this.innerOrganType = organType
      this.selectedNode = nodes
      // 是否展示组织全路径名称
      if (this.fullName) {
        this.showContent = nodes.map(it => it.sdisplaynameL2 || it.snameL2).join(',')
      } else {
        this.showContent = nodes.map(it => it.snameL2).join(',')
      }

      const selectedKey = this.selectedNode.map(it => it.id)
      if (this.multiple) {
        if (this.join) {
          this.$emit('input', selectedKey.join(','))
          this.$emit('change', { value: selectedKey.join(','), obj: this.selectedNode, index: this.$attrs.index })
        } else {
          this.$emit('input', selectedKey)
          this.$emit('change', { value: selectedKey, obj: this.selectedNode, index: this.$attrs.index })
        }
        this.$emit('getOrgInfo', { selectedNode: this.selectedNode, organType: this.innerOrganType })
      } else {
        this.$emit('input', selectedKey[0])
        this.$emit('change', { value: selectedKey[0], obj: this.selectedNode[0], index: this.$attrs.index })
        // 工作流
        this.$emit('getOrgInfo', { selectedNode: this.selectedNode, organType: this.innerOrganType })
      }
    }
  }
}
</script>
