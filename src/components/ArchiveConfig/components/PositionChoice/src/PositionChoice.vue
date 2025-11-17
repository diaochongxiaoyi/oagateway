<!--
 * @Descripttion: 基础平台职位选择
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-06-07 09:35:31
-->
<template>
  <div>
    <el-input
      v-if="!textMode && !isButton"
      :value="showContent"
      :placeholder="placeholder"
      readonly
      :clearable="clearable"
      :disabled="disabled"
      @click.native="!disabled && clickSelect()"
    >
      <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px; cursor: pointer"
        class="el-icon-s-operation"
      />
    </el-input>
    <el-button v-if="isButton" :type="btnType" :disabled="disabled" @click="clickSelect">{{ btnText }}</el-button>
    <!-- 只读状态下显示纯文本 -->
    <span v-if="textMode && !isButton">{{ showContent }}</span>
    <tr-position-choice-dialog
      ref="tr-position-choice-dialog"
      :dialog-width="dialogWidth"
      :multiple="multiple"
      :id-bus="idBus"
      :organ-type="innerOrganType"
      show-organ-type
      @confirm="onConfirm"
    />
  </div>
</template>

<script>
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
import apis from './api'
export default {
  name: 'PositionChoice',
  props: {
    value: {
      type: [Number, String, Array],
      default: () => []
    },
    // 组织类型
    organType: {
      type: String,
      default: 'administrative_organ'
    },
    // 是否多选，默认否
    multiple: {
      type: Boolean,
      default: false
    },
    // 多选返回是否join操作 不操作返回数组对象
    join: {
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
      default: true
    },
    // 指定查询的组织id集合  默认为1是为了新增时查询行政组织的组织树根节点 新的接口根据类型查询组织树不需要默认为1
    idBus: {
      type: Array,
      default: () => []
    },
    placeholder: {
      type: String,
      default: '请选择职位'
    },
    isButton: {
      type: Boolean,
      default: false
    },
    btnText: {
      type: String,
      default: '请选择职位'
    },
    btnType: {
      type: String,
      default: 'primary'
    },
    sysCode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showContent: null,
      innerOrganType: ''
    }
  },
  watch: {
    value: {
      handler(val) {
        this.initShowContent()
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
    onConfirm({ nodes: rightPositionList, organType }) {
      const data = rightPositionList
      this.innerOrganType = organType
      this.showContent = data && data.map(item => item.positionName).join(this.joinMark)
      if (this.multiple) {
        const ids = data.map(it => it.id)
        if (this.join) {
          this.$emit('selectData', { rightPositionList, organType })
          this.$emit('input', ids.join(','))
          this.$emit('change', { value: ids.join(','), obj: data, index: this.$attrs.index })
        } else {
          this.$emit('input', ids)
          this.$emit('change', { value: ids, obj: data, index: this.$attrs.index })
          this.$emit('selectData', { rightPositionList, organType })
        }
      } else {
        this.$emit('selectData', { rightPositionList, organType })
        const ids = data.map(it => it.id)
        this.$emit('input', ids.length > 0 ? ids[0] : null)
        this.$emit('change', { value: ids.length > 0 ? ids[0] : null, obj: ids.length > 0 ? data[0] : null, index: this.$attrs.index })
      }
    },
    // 职位反显  通过id获取职位名称
    initShowContent() {
      if (this.value) {
        const ids = Array.isArray(this.value) ? this.value.join(',') : this.value
        if (String(ids).length) {
          trRequestCacheGet(apis.positionListByIds, { ids: ids }).then(res => {
            this.showContent = res.result.map(it => it.positionName).join(',')
            this.$emit('afterInit', res.result)
          })
        }
      }
    },
    clickSelect() {
      this.$refs['tr-position-choice-dialog'].openDialog({
        sysCode: this.sysCode,
        organType: this.innerOrganType,
        ids: this.multiple && Array.isArray(this.value) ? this.value.join(',') : this.value // 回显
      })
    }
  }
}
</script>

<style></style>
