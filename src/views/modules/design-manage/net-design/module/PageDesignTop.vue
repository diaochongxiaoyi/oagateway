<template>
  <div class="page-top-setting-wrap">
    <div class="logo-wrap item-wrap">
      <img class="menu-img" src="./images/app.png" alt="返回" title="返回" @click="goBackManage" />
      <span class="logo-text name-span">{{ pageInfo.name }}</span>
      <div class="changeLayout">
        <el-select v-model="layoutType" placeholder="请选择" @change="changeLayoutType">
          <el-option v-for="item in layoutTypeList" :key="item.value" :label="item.label" :value="item.value">
            <div>{{ item.label }}</div>
          </el-option>
        </el-select>
        <cus-btn v-if="layoutType === '1'" style="margin-left: 10px" @click.native="() => changeLayoutType('1', 'btn')"> 布局 </cus-btn>
      </div>
    </div>
    <!-- 中间切换按钮 -->

    <div class="head-btn-group">
      <cus-btn :disabled="undoDisabled" @click.native="undo(true)">
        <i class="iconfont-dashboard icon-jiantouqianjin icon-reverse" />
      </cus-btn>
      <cus-btn :disabled="redoDisabled" @click.native="undo(false)">
        <i class="iconfont-dashboard icon-jiantouqianjin" />
      </cus-btn>
      <cus-btn :loading="saveAndPreviewLoading" @click.native="execRun()"> 预览 </cus-btn>
      <cus-btn :loading="saveLoading" @click="save('saveLoading')"> 保存 </cus-btn>
      <cus-btn @click="empty"> 清空 </cus-btn>
      <cus-btn @click="showPageInfo"> 设置 </cus-btn>
      <cus-btn @click="updateRightVisiable">
        <i class="iconfont-dashboard" :class="rightFold ? 'icon-zhankaicaidan' : 'icon-shouqicaidan'" />
      </cus-btn>
    </div>
    <choose-template-dialog
      ref="ChooseTemplateDialog"
      :has-create="false"
      :page-info="pageInfo"
      @replaceItByTemplate="replaceItByTemplate"
    />
    <assign-dialog ref="AssignDialog" />
    <history-list ref="HistoryList" />
  </div>
</template>
<script>
import { toJpeg, toPng } from 'html-to-image'
import { mapMutations, mapActions, mapState } from 'vuex'
import ChooseTemplateDialog from '@/designModule/DashboardManagement/ChooseTemplateDialog.vue'
import _ from 'lodash'
import { stringifyObjectFunctions } from '@/designModule/js/utils/evalFunctions'
import AssignDialog from './AssignDialog/index.vue'
import HistoryList from './HistoryList/index.vue'
import CusBtn from './BtnLoading'
import IconSvg from '@/designModule/SvgIcon'
import Icon from '@/designModule/assets/images/pageIcon/export'
import { showSize, dataURLtoBlob, translateBlobToBase64 } from '@/designModule/js/utils/compressImg'
import * as imageConversion from 'image-conversion'
import { base64ToFile } from '@/utils'
import html2canvas from 'html2canvas'
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'page-top-setting',
  components: {
    ChooseTemplateDialog,
    AssignDialog,
    CusBtn,
    HistoryList,
    IconSvg
  },
  props: {
    code: {
      type: String,
      default: ''
    },
    rightFold: {
      type: Boolean,
      default: false
    },
    terminal: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      icons: Icon.getNameList(),
      alignList: [
        {
          label: '左侧对齐',
          value: 'left'
        },
        {
          label: '居中对齐',
          value: 'center'
        },
        {
          label: '右侧对齐',
          value: 'right'
        },
        {
          label: '顶部对齐',
          value: 'top'
        },
        {
          label: '中部对齐',
          value: 'middle'
        },
        {
          label: '底部对齐',
          value: 'bottom'
        },
        {
          label: '水平均分',
          value: 'levelAround'
        },
        {
          label: '垂直均分',
          value: 'verticalAround'
        }
      ],
      appInfo: '',
      saveLoading: false,
      saveAndPreviewLoading: false,
      layoutTypeList: [
        {
          label: '自由布局',
          value: '0',
          des: '自定义拖拽设计页面'
        },
        {
          label: '固定布局',
          value: '1',
          des: '固定布局设计页面'
        }
      ]
    }
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      timelineStore: state => state.dashboard.timelineStore,
      currentTimeLine: state => state.dashboard.currentTimeLine,
      layoutType: state => state.dashboard.pageInfo.pageConfig.layoutType
    }),
    pageCode() {
      return this.$route.query.code || this.code
    },
    undoDisabled() {
      return Boolean(this.currentTimeLine <= 1)
    },
    redoDisabled() {
      return Boolean(!this.timelineStore?.length || (this.currentTimeLine && this.currentTimeLine === this.timelineStore?.length))
    }
  },
  methods: {
    ...mapActions({
      initLayout: 'dashboard/initLayout'
    }),
    ...mapMutations({
      changeActiveCode: 'dashboard/changeActiveCode',
      changeActiveItem: 'dashboard/changeActiveItem',
      changePageInfo: 'dashboard/changePageInfo',
      undoTimeLine: 'dashboard/undoTimeLine',
      saveTimeLine: 'dashboard/saveTimeLine'
    }),
    changeLayoutType(val, type) {
      if (val === '1') {
        this.$confirm('切换后，当前组件布局将被打乱，请谨慎操作？', '确定切换为固定布局', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          customClass: 'db-el-message-box'
        })
          .then(res => {
            this.$emit('chooselayout', val)
          })
          .catch(res => {
            if (!type) {
              this.$store.commit('dashboard/changePageInfoLayoutType', '0')
              this.$store.commit('dashboard/changePageInfoLayoutIndex', -1)
            }
          })
      } else {
        this.$emit('chooselayout', val)
      }
    },
    // 导出
    exportDesign(data, filename) {
      let pageInfo = _.cloneDeep(this.handleSaveData())
      if (!pageInfo) {
        this.$message.error('保存的数据为空')
        return
      }
      if (!filename) filename = 'json.json'
      if (typeof pageInfo === 'object') {
        pageInfo = JSON.stringify(pageInfo, undefined, 4)
      }
      const blob = new Blob([pageInfo], { type: 'text/json' }),
        e = document.createEvent('MouseEvents'),
        a = document.createElement('a')
      a.download = filename
      a.href = window.URL.createObjectURL(blob)
      a.dataset.downloadurl = ['text/json', a.download, a.href].join(':')
      e.initMouseEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null)
      a.dispatchEvent(e)
    },
    // 导入
    importDesign() {
      // 创建一个file input
      let input = document.createElement('input')
      input.type = 'file'

      // 绑定onchange事件
      input.onchange = event => {
        const files = event.target.files
        if (!files || !files.length) {
          input = null
          throw new Error('No files')
        }

        // 当选择文件后，使用FileReader API读取文件，返回数据
        const reader = new FileReader()
        reader.onload = event => {
          try {
            const config = JSON.parse(event.target.result)
            this.$emit('importDesignInfo', config)
            // 导入成功
          } catch (e) {
            throw new Error(e)
          }
          // eslint-disable-next-line no-unreachable
          input = null
        }
        reader.readAsText(files[0])
      }
      input.click()
    },
    // 切换终端
    chooseTerminal(terminal) {
      this.$emit('chooseTerminal', terminal)
    },
    goBackManage() {
      this.$confirm('确定返回主页面吗？未保存的配置将会丢失。', '提示', {
        distinguishCancelAndClose: true,
        confirmButtonText: '保存后离开页面',
        cancelButtonText: '离开页面',
        cancelButtonClass: 'cancel-btn',
        type: 'warning',
        customClass: 'bs-el-message-box'
      })
        .then(async () => {
          const flag = await this.save()
          if (flag) {
            await this.backManagement()
          }
        })
        .catch(action => {
          if (action === 'cancel') {
            this.backManagement()
          }
        })
    },
    backManagement() {
      this.$router.go(-1)
      this.$store.commit('dashboard/resetStoreData')
    },
    undo(isUndo) {
      this.undoTimeLine(isUndo)
    },
    // 清空
    empty() {
      this.changeActiveCode('')
      this.$emit('empty')
    },
    // 预览
    async execRun() {
      this.save('saveAndPreviewLoading').then(res => {
        this.$store.commit('dashboard/changePageInfoId', res.result)
        this.preview()
      })
      // this.preview()
    },
    // 预览
    preview() {
      // this.$message.success('预览')
      const { href } = this.$router.resolve({
        path: '/design-manage/net-design/module/preview',
        query: {
          code: this.pageCode
        }
      })
      window.open(href, '_blank')
    },
    // 保存
    save(loadingType = 'saveLoading', hasPageTemplateId = false) {
      const pageInfo = _.cloneDeep(this.handleSaveData())
      console.log('pageInfo', pageInfo)
      if (this.$route.query.type === 'self' && pageInfo.pageConfig.navConfig?.config === null) {
        this.$message.error('请配置导航')
        return
      }
      // 保存页面
      this[loadingType] = true
      return new Promise((resolve, reject) => {
        if (!hasPageTemplateId) {
          delete pageInfo.pageTemplateId
        }
        const node = document.querySelector('.render-theme-wrap')
        const filter = node => {
          const exclusionClasses = ['iframeWeather', 'stock-image']
          return !exclusionClasses.some(classname => node.classList?.contains(classname))
        }
        toPng(node, { quality: 0.2, filter }).then(dataUrl => {
          const that = this
          const url = dataURLtoBlob(dataUrl)
          // 压缩到500KB,这里的500就是要压缩的大小,可自定义
          imageConversion
            .compressAccurately(url, {
              size: 200, // 图片大小压缩到100kb
              width: 1280, // 宽度压缩到1280
              height: 720 // 高度压缩到720
            })
            .then(res => {
              translateBlobToBase64(res, function (e) {
                if (e.result) {
                  const file = base64ToFile(e.result, that.$store.state.dashboard.name)
                  const fileData = new FormData()
                  fileData.append('file', file)
                  that.$commonPost('common', 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(res => {
                    if (res.code === 200) {
                      pageInfo.coverPicture = res.result.filePath
                      const _api = that.$route.query.type === 'self' ? 'setSelfDesignInfo' : 'saveDesignInfo'
                      if (that.$route.query.type === 'self') {
                        pageInfo.type = 'person'
                        pageInfo.platfrom = 0
                      }
                      that
                        .$commonPost('designManage', _api, pageInfo)
                        .then(resq => {
                          that.$message.success('保存成功')
                          resolve(resq)
                        })
                        .finally(() => {
                          that[loadingType] = false
                          if (loadingType === 'saveLoading') {
                            that.backManagement()
                          }
                        })
                    }
                  })
                }
              })
            })
        })
      })
    },
    goBack(path) {
      this.$router.push({
        path: `/${path}`
      })
    },
    // 得到模板列表
    getTemplateList(type) {
      this.$nextTick(() => {
        this.$refs.ChooseTemplateDialog.init(undefined, type)
      })
    },
    // 选择模板后覆盖配置
    selectTemplate(template) {
      this.pageInfo.pageTemplateId = template.id
      this.save('saveLoading', true).then(() => {
        this.initLayout(this.pageCode)
      })
    },
    replaceItByTemplate(config) {
      this.changePageInfo(config)
    },
    // 处理保存数据
    handleSaveData() {
      const chartList = _.cloneDeep(this.pageInfo.chartList)

      const newChartList = chartList?.map(chart => {
        // 如果是自定义组件，需要将option转换为json字符串，因为其中可能有函数
        if (['customComponent', 'remoteComponent'].includes(chart.type)) {
          chart.option.data = []
          chart.option = stringifyObjectFunctions(chart.option)
        }
        return chart
      })
      return _.cloneDeep({
        ...this.pageInfo,
        chartList: newChartList
      })
    },
    updateRightVisiable() {
      this.$emit('updateRightVisiable', !this.rightFold)
    },
    showPageInfo() {
      this.$emit('showPageInfo')
    },
    designAssign() {
      this.$refs.AssignDialog.init()
    },
    showHostory() {
      this.$refs.HistoryList.init()
    }
  }
}
</script>
<style lang="scss" scoped>
@import '../module/fonts/iconfont.css';
.default-layout-box {
  display: flex;
  flex-wrap: wrap;
  .default-layout-item {
    cursor: pointer;
    width: 42%;
    margin: 9px;
    display: flex;
    flex-direction: column;
    align-items: center;

    .component-name {
      font-size: 12px;
    }

    .sampleImg {
      margin: 0 auto;
      width: 102px;
      height: 73px;
      display: block;
    }

    .img_dispaly {
      margin: 0 auto;
      text-align: center;
      width: 100px;
      height: 70px;
      line-height: 70px;
      background-color: #d7d7d7;
      color: #999;
    }

    .demonstration {
      text-align: center;
    }
  }

  .default-layout-item:hover {
    cursor: pointer;
  }

  ::v-deep .el-radio__label {
    display: none;
  }
}

.page-top-setting-wrap {
  position: relative;
  height: 40px;
  background-color: var(--db-background-header);
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  color: #ffffff;
  padding: 0 5px;

  .iconfont-dashboard {
    color: #fff;
  }
  .active-avg-box {
    background-color: rgba(255, 255, 255, 0.27) !important;
  }
  .terminal-btn {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    justify-content: center;
    height: 100%;
    .svg-box {
      width: 50px;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      &:hover {
        background-color: rgba(255, 255, 255, 0.1) !important;
        cursor: pointer;
      }
    }

    .img-btn-svg {
      width: 30px;
      height: 30px;
      color: #ffffff;
    }
    &:hover {
      cursor: pointer;
    }
  }
  .changeLayout {
    margin-left: 50px;
    display: flex;
  }
  .app-name {
    cursor: pointer;
  }

  .head-btn-group {
    display: flex;
    margin-left: 50px;

    i {
      font-size: 14px;
    }

    .icon-reverse {
      transform: rotate(180deg);
    }
  }

  .item-wrap {
    display: flex;
    align-items: center;
    .menu-img {
      width: 18px;
      height: 18px;
      margin-left: 9px;
      margin-right: 15px;
      cursor: pointer;
    }

    .logo-text {
      user-select: none;
      margin-left: 9px;
      font-size: 18px;
      color: #ffffff;
    }

    .name-span {
      max-width: 300px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
</style>
