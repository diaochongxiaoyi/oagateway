import { async } from '@jxcc/tr-plugin-request';
<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-24 14:02:19
-->
<template>
  <div class="container">
    <!-- 容器左侧展示 -->
    <div style="width: 65%; min-height: 770px">
      <!-- 缩略图部分 -->
      <el-button type="primary" @click="back">返回</el-button>
      <div style="width: 80%; margin-left: 10%">
        <!-- 带样式的标题 -->
        <setting-title style>组件缩略图</setting-title>
        <br />
        <div style="height: 250px">
          <!-- 固定缩略图从本地文件获取 -->
          <el-image
            v-loading="loadingLogo"
            :src="judgeFixImage(config.type) ? require('@/designModule/assets/images/iframeChart.png') : logoUrl"
            fit="fill"
            style="position: relative; height: 100%; width: 70%; margin-left: 15%"
            draggable="false"
          >
          </el-image>
        </div>
      </div>
      <br />
      <!-- 组件预览部分 -->
      <div style="margin-left: 10%; width: 80%; height: 400px">
        <setting-title>组件预览</setting-title>
        <br />
        <render-card ref="previewComponent" style="overflow-y: auto" :config="config"></render-card>
      </div>
    </div>
    <!-- 容器右侧选择配置 -->
    <el-card style="width: 35%; height: 770px">
      <right-setting
        v-if="showSetting"
        style="height: 640px; overflow-y: auto"
        :is-portol-design="false"
        @closeRightPanel="close"
        @updateSetting="updateSetting"
        @updateDataSetting="updateDataSetting"
      >
        <template #dataSetSelect="{ value }">
          <slot name="dataSetSelect" :value="value" />
        </template>
      </right-setting>
      <br />
      <el-row v-if="judgeFixImage(config.type)">
        <el-button style="width: 60%; margin-left: 20%" type="primary" @click="saveDesign()">保存设计</el-button>
      </el-row>
      <el-row v-else>
        <el-button style="width: 25%; margin-left: 15%" type="primary" @click="createdImg()">生成缩略图</el-button>
        <el-button style="width: 25%; margin-left: 20%" type="primary" @click="saveDesign()">保存设计</el-button>
      </el-row>
    </el-card>
  </div>
</template>
<config>
  {
      "title": "组件设计"
  }
</config>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import { toPng } from 'html-to-image'
import { base64ToFile, compatibility } from '@/utils'
import basicComponents from '@/designModule/js/config/basicComponentsConfig'
import listComponents from '@/designModule/js/config/listComponentsConfig'
import linkComponents from '@/designModule/js/config/linkComponentsConfig'
import carouselComponents from '@/designModule/js/config/carouselComponentsConfig'
import g2PlotComponents, { getCustomPlots } from '@/designModule/G2Plots/plotList'
import RenderCard from '@/designModule/Render/RenderCard.vue'
import RightSetting from '@/views/modules/design-manage/net-design/module/RightSetting/index.vue'
import { transType } from './transType.js'
import { mapMutations } from 'vuex'
import { cloneDeep } from 'lodash'
export default {
  name: 'portlet-designer',
  components: {
    RenderCard,
    RightSetting,
    SettingTitle
  },
  data() {
    return {
      uploadFlag: false,
      logoUrl: '',
      name: '',
      id: null,
      showSetting: false,
      code: this.$route.query.code,
      config: {},
      loadingLogo: true,
      modelCode: this.$route.query.modelCode ? this.$route.query.modelCode : ''
    }
  },
  mounted() {
    this.init()
    //this.fixCss()
  },
  methods: {
    ...mapMutations('dashboard', ['changeActiveCode', 'addItem', 'changeChartConfig']),
    back() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push('/portletManage/portlet-list')
      this.showSetting = false
    },
    judgeFixImage(type) {
      if (type === 'iframeChart') {
        return true
      } else {
        return false
      }
    },
    getFirstType(type) {
      switch (type) {
        case 'JCZJ':
          return basicComponents
        case 'LBZJ':
          return listComponents
        case 'LUZJ':
          return carouselComponents
        case 'TBZJ':
          return g2PlotComponents
        case 'KJFS':
          return linkComponents
      }
    },
    async init() {
      const res = await this.$commonGet('portlet', 'getInfoByCode', { code: this.code })
      const types = res.result.type.split('_')
      const componentsFilter = this.getFirstType(types[0])
      let defaultConfig = {}
      componentsFilter.map(item => {
        // 对组件类型做匹配拉取默认配置
        if (item.type === transType(res.result.type) || item.name === transType(res.result.type)) {
          defaultConfig = cloneDeep(item)
        }
      })
      // 若有config返回则读取配置，若无则拉取默认配置
      if (res.result.config) {
        const chart = JSON.parse(res.result.config)
        // 如果没有版本号，或者版本号修改了则需要进行旧数据兼容
        if (!chart.version || (defaultConfig && chart.version !== defaultConfig?.version)) {
          this.config = compatibility(chart, defaultConfig)
        } else {
          this.config = chart
        }
        if (!chart.commonConfigVersion || chart.commonConfigVersion !== defaultConfig.commonConfigVersion) {
          this.config = { ...defaultConfig, ...this.config }
        }
        this.id = res.result.id
        this.name = res.result.name
        this.logoUrl = res.result.logoUrl
        this.loadingLogo = false
        this.changeActiveConfig()
      } else if (res.code === 200) {
        this.id = res.result.id
        // 若有模板则拉模板配置
        if (this.modelCode !== '') {
          const resp = await this.$commonGet('portlet', 'getInfoByCode', { code: this.modelCode })
          if (resp.result.config) {
            const chart = JSON.parse(res.result.config)
            // 如果没有版本号，或者版本号修改了则需要进行旧数据兼容
            if (!chart.version || (defaultConfig && chart.version !== defaultConfig?.version)) {
              this.config = compatibility(chart, defaultConfig)
            } else {
              this.config = chart
            }
            if (!chart.commonConfigVersion || chart.commonConfigVersion !== defaultConfig.commonConfigVersion) {
              this.config = { ...defaultConfig, ...this.config }
            }
          }
        } else {
          this.config = cloneDeep(defaultConfig)
        }
        // 基础的code等放入config
        this.config.code = this.$route.query.code
        this.config.id = res.result.id
        this.id = res.result.id
        this.loadingLogo = false
        this.changeActiveConfig()
      }
    },
    changeActiveConfig() {
      //新增组件
      this.addItem(cloneDeep(this.config))
      //改变当前选择组件的
      this.changeActiveCode(this.config.code)
      // this.$store.state.dashboard.activeItemConfig = cloneDeep(this.config)
      this.showSetting = true
    },
    close() {},
    updateSetting(config) {
      this.config = {
        ...this.config,
        ...config
      }
      this.$refs['previewComponent'].$refs[config.code]?.changeStyle(this.config)
    },
    // 解决生成图片时远程css引用跨域
    // fixCss() {
    //   document.querySelectorAll('link[rel=stylesheet]').forEach(linkEl => {
    //     const newLink = linkEl.cloneNode()
    //     const parentNode = linkEl.parentNode
    //     parentNode.removeChild(linkEl)
    //     newLink.setAttribute('crossorigin', 'anonymous')
    //     parentNode.appendChild(newLink)
    //   })
    // },
    // 生成图片
    createdImg() {
      const node = document.querySelector('.db-design-wrap') || document.querySelector('.design-wrap')
      toPng(node)
        .then(dataUrl => {
          this.logoUrl = dataUrl
          this.uploadFlag = true
        })
        .catch(() => {
          this.$message.warning('出现未知错误，请重试')
        })
    },
    async saveDesign() {
      const config = cloneDeep(this.$store.state.dashboard.activeItemConfig)
      // 先上传图片
      if (this.uploadFlag) {
        const file = base64ToFile(this.logoUrl, this.name)
        const fileData = new FormData()
        fileData.append('file', file)
        const res = await this.$commonPost('common', 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
        if (res.code === 200) {
          this.logoUrl = res.result.filePath
        }
      }
      this.$commonPost('portlet', 'design', {
        code: this.code,
        id: this.id,
        config: JSON.stringify(config),
        logoUrl: this.logoUrl
      }).then(resp => {
        if (resp.code === 200) {
          this.$store.commit('dashboard/changeLayout', [])
          this.$store.dispatch('tabs/delTab', this.$route)
          this.$router.push('/portletManage/portlet-list')
          this.showSetting = false
        }
      })
    },
    updateDataSetting(config) {
      config.key = new Date().getTime()
      this.config = { ...config }
    }
  }
}
</script>
<style lang="scss" scoped>
.container {
  display: flex;
  justify-content: space-between;
  width: 100%;
  padding-bottom: 50px;
}
::v-deep .el-tabs__content {
  height: 550px;
  overflow-y: auto;
}
</style>
