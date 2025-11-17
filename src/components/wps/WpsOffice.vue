<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-22 08:45:21
-->
<template>
  <div id="office-preview-content" ref="office-preview-content" style="height: 100%; width: 100%"></div>
</template>

<script>
import loadScript from './loadScript'
import { name } from '@/settings'
import { base64toBlob } from '@/utils/index.js'
export default {
  name: 'WpsOffice',
  props: {
    url: {
      type: String,
      required: true
    },
    trackRevisions: {
      type: Boolean,
      required: false,
      default: true
    }
  },
  data() {
    return {
      docEditor: null,
      originContent: null
    }
  },
  watch: {
    url: {
      handler: function (url) {
        this.loadOfficeApi(url)
      },
      deep: true
    }
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs['office-preview-content'], true, true)
    this.loadOfficeApi(this.url)
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs['office-preview-content'], true, true)
    if (this.docEditor !== null) {
      this.docEditor.destroy()
      this.docEditor = null
    }
    document.title = name
  },
  methods: {
    // 加载 wpsApi
    loadOfficeApi(url) {
      loadScript('wpsoffice-api-script')
        .then(() => this.initOffice(url))
        .catch(err => {
          console.log('wpsoffice-api-script 加载失败')
        })
    },
    // 保存
    async saveThenClose() {
      if (this.docEditor) {
        const res = await this.docEditor.save()
        return res.result
      }
    },
    // 初始化wps
    async initOffice(url) {
      if (this.docEditor !== null) {
        this.docEditor.destroy()
        this.docEditor = null
        // 清除掉'office-preview-content'下面的节点
        const node = document.querySelector('#office-preview-content')
        node.removeChild(node.children[0])
      }
      this.docEditor = window.OpenSDK.config({
        url: (url.startsWith('http') ? url : window.location.origin + url) + '&_w_tokentype=1',
        mount: document.querySelector('#office-preview-content')
      })
      const token = this.$store.state.user.token
      this.docEditor.setToken({
        token: token, // 根据自身的业务需求，通过异步请求或者模板输出的方式，取得 token
        timeout: 10 * 60 * 1000 // token 超时时间，可配合 refreshToken 配置函数使用，在超时前自动调用 refreshToken 重新刷新 token
      })
      await this.docEditor.ready()
      const app = this.docEditor.Application
      const bookmarks = await app.ActiveDocument.Bookmarks
      this.existRedHeaderFlag = await bookmarks.Exists('zhengwen')
      // 是否开启修改记录跟踪
      this.docEditor.Application.ActiveDocument.TrackRevisions = this.trackRevisions
    },
    // 取消套红
    async clearRed() {
      const app = this.docEditor.Application
      // 书签对象
      const bookmarks = await app.ActiveDocument.Bookmarks
      const exist = await bookmarks.Exists('zhengwen')
      if (exist) {
        // 关闭跟踪变化
        this.docEditor.Application.ActiveDocument.TrackRevisions = false
        const aimRange = await bookmarks.Item('zhengwen').Range
        const documentRange = await app.ActiveDocument.GetDocumentRange()
        const end = await documentRange.End
        const aimEnd = await aimRange.End
        const start = await aimRange.Start
        setTimeout(async () => {
          await app.ActiveDocument.Range(aimEnd, end).PasteHtml({
            HTML: '<div></div>'
          })
          await app.ActiveDocument.Range(0, start).PasteHtml({
            HTML: '<div></div>'
          })
          // 删除正文标签
          await bookmarks.Item('zhengwen').Delete()
          await this.docEditor.save()
          this.existRedHeaderFlag = false
          this.docEditor.Application.ActiveDocument.TrackRevisions = this.trackRevisions
        }, 1000)
        return true
      } else {
        return false
      }
    },
    //套红
    async setRed(data) {
      await this.initOffice(data.url)
      const app = this.docEditor.Application
      // 书签对象
      const bookmarks = await app.ActiveDocument.Bookmarks
      const exist = await bookmarks.Exists(data.signatureBookmarkName)
      if (exist) {
        const aimRange = await bookmarks.Item(data.signatureBookmarkName)
        const start = await aimRange.Start
        const end = await aimRange.End
        const blob = await base64toBlob(data.signatureImageData)
        const src = window.URL.createObjectURL(blob)
        // 获取图形对象
        const inlineShapes = await app.ActiveDocument.InlineShapes
        // 插入嵌入式图片
        const inlineShape = await inlineShapes.AddPicture({
          FileName: data.signatureImageData, // 图片路径
          LinkToFile: false,
          SaveWithDocument: false,
          Range: {
            start: start,
            end: end
          }
        })
        // 设置嵌入式图形对象的宽度
        inlineShape.Width = 80
        inlineShape.Height = 40
        // 转换
        const shape = await inlineShape.ConvertToShape()
        shape.WrapFormat = app.Enum.ZOrderCmd.bringInFrontOfText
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
