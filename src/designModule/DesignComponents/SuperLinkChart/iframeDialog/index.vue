<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-02 15:16:29
-->
<template>
  <el-dialog
    title="超链接"
    :visible.sync="iframeDialog"
    :width="dialogW"
    :modal="true"
    :modal-append-to-body="false"
    :close-on-click-modal="false"
    :appen-to-body="true"
    class="db-dialog-wrap db-el-dialog"
    @close="close"
  >
    <div class="el-dialog-div" :style="{ height: dialogH }">
      <iframe :src="url" width="100%" height="100%" style="border: none; margin: -2px 0" />
    </div>
  </el-dialog>
</template>

<script>
import { mapMutations } from 'vuex'

export default {
  // eslint-disable-next-line vue/match-component-file-name,vue/multi-word-component-names
  name: 'iframe',
  props: {},
  data() {
    return {}
  },
  computed: {
    config: {
      get() {
        return this.$store.state.dashboard.activeItemConfig
      },
      set() {}
    },
    url() {
      return this.config?.customize?.url || ''
    },
    dialogW() {
      return this.config?.customize?.dialogW + 'px' || '1000px'
    },
    dialogH() {
      return this.config?.customize?.dialogH + 'px' || '500px'
    },
    iframeDialog: {
      get() {
        return this.$store.state.dashboard.iframeDialog
      },
      set() {}
    }
  },
  mounted() {},
  methods: {
    ...mapMutations('dashboard', ['changeIframeDialog']),
    close() {
      this.changeIframeDialog(false)
    }
  }
}
</script>
<style lang="scss" scoped>
.el-dialog-div {
  overflow: auto;
}
</style>
