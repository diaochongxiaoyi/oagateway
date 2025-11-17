<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-07-31 14:46:58
-->
<template>
  <div style="width: 100vw; height: 100vh">
    <wps-office v-if="previewFileData && documentType === 'wps'" :url="previewFileData.url"></wps-office>
    <tr-only-office
      v-if="previewFileData && previewFileData.api && documentType !== 'wps'"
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
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content, true, true)
    if (this.$route.query.fileUri) {
      this.previewFile(this.$route.query.fileUri)
    }
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content, true, true)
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
            this.previewFileData.api = res.result.api
            this.previewFileData.config = res.result.config
          }
        })
      }
    }
  }
}
</script>

<style scoped>
.watermarkClass {
  width: 100%;
  height: 100%;
  top: 0 !important;
  left: 0 !important;
  display: flex;
  position: absolute;
  z-index: 10000;
}
</style>
