<template>
  <div style="width: 100%; height: 100%" class="db-design-wrap">
    <video-player ref="videoPlayer1" :options="videoOptions" class="vjs-custom-skin videoPlayer" :playsinline="true" />
  </div>
</template>
<script>
import { videoPlayer } from 'vue-video-player'
import commomApi from '@/apis/modules/common.js'
import 'video.js/dist/video-js.css'
import 'videojs-contrib-hls'
import { refreshComponentMixin } from '@/designModule/js/mixins/refreshComponent'
export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'video',
  components: { videoPlayer },
  mixins: [refreshComponentMixin],
  props: {
    // 卡片的属性
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      // TODO 这里介绍各个参数的意义
      videoOptions: {
        live: true,
        // 浏览器准备好时自动播放
        autoplay: this.config.customize.autoplay,
        // 循环播放
        loop: this.config.customize.loop,
        // true：默认视频播放无声音，需要手动开启声音
        muted: false,
        // 播放速度
        playbackRates: [0.5, 1.0, 1.5, 2.0],
        // 语言
        language: 'zh-CN',
        // 当true时，播放器将按比例缩放以适应其容器
        fluid: true,
        // 无法播放时提示信息
        notSupportedMessage: '该视频无法正常播放',
        // 纵横比或屏幕高宽比
        aspectRatio: '16:9',
        controlBar: {
          timeDivider: true,
          durationDisplay: true,
          remainingTimeDisplay: true,
          // 全屏按钮
          fullscreenToggle: true
        },
        // 播放器宽度，测试无效
        // width: 100,
        // 视频封面图
        poster:
          this.config.customize.imageList.length > 0 ? commomApi.downloadFile + '?file=' + this.config.customize.imageList[0].fileUri : '',
        sources: [
          {
            // 流配置，数组形式，会根据兼容顺序自动切换
            type: this.config.customize.videoType,
            src:
              commomApi.downloadFile +
              '?file=' +
              (this.config.customize.videoList.length > 0
                ? this.config.customize.videoList[0].fileUri
                : 'group1/M00/00/AC/CmO6HGVRzVSEUFklAAAAAGqbNAc.1059e6')
          }
        ]
      },
      dataForm: {
        script: ''
      }
    }
  },
  computed: {},

  watch: {
    config: function (val) {
      this.videoOptions.sources[0].src =
        commomApi.downloadFile +
        '?file=' +
        (val.customize.videoList.length > 0 ? val.customize.videoList[0].fileUri : 'group1/M00/00/AC/CmO6HGVRzVSEUFklAAAAAGqbNAc.1059e6')
      this.videoOptions.sources[0].type = val.customize.videoType
      this.videoOptions.posterUrl =
        val.customize.imageList.length > 0 ? commomApi.downloadFile + '?file=' + val.customize.imageList[0].fileUri : ''
      this.videoOptions.loop = val.customize.loop
      this.videoOptions.autoplay = val.customize.autoplay
    }
  },
  beforeDestroy() {
    this.$refs.videoPlayer1.dispose()
  },
  mounted() {},
  methods: {
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle(config) {
      // this.videoOptions.sources.type = config.customize.videoType
      // this.videoOptions.sources.src = config.customize.videoUrl
      // this.videoOptions.poster = config.customize.posterUrl
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.db-design-wrap {
  background-color: transparent;
  overflow-y: hidden;
  .videoPlayer {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
  }
}

/*滚动条样式*/
::v-deep::-webkit-scrollbar {
  width: 4px;
  border-radius: 4px;
  height: 4px;
}

::v-deep::-webkit-scrollbar-thumb {
  background: #dddddd !important;
  border-radius: 10px;
}
::v-deep .video-js .vjs-big-play-button {
  z-index: 100;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 4em;
}
</style>
