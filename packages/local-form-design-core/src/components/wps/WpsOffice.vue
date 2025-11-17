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
      docEditor: null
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
    this.loadOfficeApi(this.url)
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content, true, false)
  },
  beforeDestroy() {
    if (this.docEditor !== null) {
      this.docEditor.destroy()
      this.docEditor = null
    }
    this.$watermark.set('', this.$refs.content, true, false)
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
      this.docEditor.Application.ActiveDocument.TrackRevisions = this.trackRevisions
    }
  }
}
</script>
