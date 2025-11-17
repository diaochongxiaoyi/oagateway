<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2023-01-10 08:56:13
-->
<template>
  <label v-show="support" ref="btn" class="uploader-btn">
    <slot />
  </label>
</template>

<script>
import { uploaderMixin, supportMixin } from './mixins'

const COMPONENT_NAME = 'uploader-btn'

export default {
  name: COMPONENT_NAME,
  mixins: [uploaderMixin, supportMixin],
  props: {
    directory: {
      type: Boolean,
      default: false
    },
    single: {
      type: Boolean,
      default: false
    },
    attrs: {
      type: Object,
      default() {
        return {
          accept: 'video/*'
        }
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.uploader.uploader.assignBrowse(this.$refs.btn, this.directory, this.single, this.attrs)
    })
  }
}
</script>

<style>
.uploader-btn {
  display: inline-block;
  position: relative;
  padding: 7px 15px;
  font-size: 80%;
  line-height: 1.1;
  color: #fff;
  cursor: pointer;
  border-radius: 2px;
  background: #409eff;
  outline: none;
}
.uploader-btn:hover {
  background-color: rgba(0, 0, 0, 0.08);
}
</style>
