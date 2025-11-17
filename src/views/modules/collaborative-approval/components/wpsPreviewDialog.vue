<template>
  <el-dialog
    v-if="dialogVisible"
    title="预览"
    style="margin-top: 0 !important"
    :modal="false"
    :visible.sync="dialogVisible"
    class="dialogPreview"
    :close-on-click-modal="false"
    width="100%"
    :fullscreen="true"
    top="0"
    @close="closeDialog"
  >
    <div style="height: calc(100vh - 150px)">
      <wps-office v-if="previewFileData && documentType === 'wps'" :url="previewFileData.url"></wps-office>
      <tr-only-office
        v-if="previewFileData && documentType !== 'wps'"
        :doc-api-url="previewFileData.api"
        :config="previewFileData.config"
      ></tr-only-office>
    </div>
  </el-dialog>
</template>

<script>
import WpsOffice from '@/components/wps/WpsOffice.vue'
import { documentType } from '@/settings'

export default {
  name: 'WpsPreviewDialog',
  components: { WpsOffice },
  props: {
    dialogVisible: {
      default: false,
      type: Boolean
    },
    previewFileData: {
      type: Object,
      default: function () {
        return {
          api: '',
          config: {},
          url: ''
        }
      }
    }
  },
  data() {
    return {
      documentType
    }
  },
  methods: {
    closeDialog() {
      this.$emit('closeDialog')
    }
  }
}
</script>

<style scoped lang="scss"></style>
