<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-29 13:50:54
-->
<template>
  <div style="width: 100vw; height: 100vh">
    <wps-office v-if="previewFileData && documentType === 'wps'" :url="previewFileData.url"></wps-office>
    <tr-only-office
      v-if="previewFileData && previewFileData.api"
      :doc-api-url="previewFileData.api"
      :config="previewFileData.config"
    ></tr-only-office>
  </div>
</template>

<script>
import { documentType } from '@/settings'
import WpsOffice from '@/components/wps/WpsOffice'
export default {
  name: 'only-office-preview',
  components: { WpsOffice },
  data() {
    return {
      documentType,
      previewFileData: {
        api: '',
        config: {}
      }
    }
  },
  mounted() {
    if (this.$route.query.fileUri) {
      this.previewFile(this.$route.query.fileUri)
    }
  },
  methods: {
    previewFile(item) {
      const params = {
        fileUrl: item,
        mode: 'view',
        type: 'desktop'
      }
      if (documentType === 'wps') {
        this.$commonGet('common', 'getPreviewLink', { filePath: item }).then(res => {
          if (res && res.code === 200) {
            this.previewFileData = {
              url: res.result.clean
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', params).then(res => {
          if (res.code === 200) {
            // this.$emit('onlyofficeShowChange', true)
            res.result.config.document.permissions.download = false
            res.result.config.document.permissions.print = false
            this.previewFileData.api = res.result.api
            this.previewFileData.config = res.result.config
          }
        })
      }
    }
  }
}
</script>

<style></style>
