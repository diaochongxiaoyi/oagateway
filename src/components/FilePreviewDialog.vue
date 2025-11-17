<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-08-12 09:22:42
-->
<template>
  <el-dialog title="文件预览" :visible.sync="dialogVisible" fullscreen>
    <!-- TODO： onlyoffice文件预览支持pdf,doc,xlsx预览 -->
    <div v-if="fileData && fileData.api && fileData.config && documentType !== 'wps'" style="height: 800px">
      <tr-only-office :doc-api-url="fileData.api" :config="fileData.config"></tr-only-office>
    </div>
    <div v-if="dialogVisible && fileData && fileData.url && documentType == 'wps'" style="height: 800px">
      <wps-office :url="fileData.url"></wps-office>
    </div>
    <div v-else>
      <el-empty description="文件加载中..........."></el-empty>
    </div>
  </el-dialog>
</template>

<script>
import { TrOnlyOffice } from '@jxcc/tr-component-onlyoffice'
import { documentType } from '@/settings'
import WpsOffice from '@/components/wps/WpsOffice.vue'
export default {
  name: 'FilePreviewDialog',
  components: { TrOnlyOffice, WpsOffice },
  data() {
    return {
      documentType,
      dialogVisible: false,
      fileData: null
    }
  },
  methods: {
    async show(fileUrl) {
      if (documentType !== 'wps') {
        const fileInfo = await this.fetchDocConfig(fileUrl)
        console.log('fileInfo = ', fileInfo)
        if (fileInfo) {
          this.fileData = fileInfo
          this.dialogVisible = true
        }
      } else {
        const resp = await this.$commonGet('common', 'getPreviewLink', {
          filePath: fileUrl
        })
        if (resp && resp.code == 200) {
          this.fileData = {
            url: resp.result.origin
          }
          this.dialogVisible = true
        }
      }
    },
    /**
     * @description 获取文档配置
     */
    async fetchDocConfig(fileUrl, mode = 'view') {
      const resp = await this.$commonGet('common', 'previewOaFile', {
        fileUrl,
        mode,
        type: 'desktop'
      }).catch(console.log)
      return resp.result
    }
  }
}
</script>
