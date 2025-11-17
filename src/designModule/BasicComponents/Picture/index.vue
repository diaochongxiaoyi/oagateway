<template>
  <div class="db-design-wrap db-picture">
    <div class="content-box" :style="{ backgroundColor: config.customize.backgroundColor }">
      <el-image
        :src="imageList.length > 0 ? imageList[0].src : noImageUrl"
        :fit="config.customize.fit"
        :style="{
          width: '98%',
          height: config.customize.heightType === 'auto' ? '100%' : config.customize.height + 'px',
          opacity: config.customize.opacity,
          borderRadius: config.customize.radius + 'px'
        }"
        draggable="false"
      >
        <div slot="placeholder" class="image-slot">加载中···</div>
      </el-image>
    </div>
  </div>
</template>
<script>
export default {
  name: 'picture-chart',
  components: {},
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      imageList: [],
      noImageUrl: require('@/designModule/BasicComponents/Picture/images/noImage.png')
    }
  },
  computed: {},
  watch: {
    'config.customize.imageList': {
      handler(newVal) {
        if (newVal.length > 0) this.setImageUrl(newVal)
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    async setImageUrl(val) {
      // 若有图片删减则全量获取
      const res = await this.$commonGet(
        'common',
        'downloadFile',
        { file: val[0].fileUri || val[0].filePath },
        { responseType: 'blob', timeout: 0, hideLoading: true }
      )
      const temp = { ...val[0] }
      const blob = new Blob([res.data], { type: 'image/jpeg' })
      temp.src = window.URL.createObjectURL(blob)
      temp.loading = false
      this.imageList.splice(0, 1, temp)
    },
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle() {}
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.db-design-wrap {
  width: 100%;
  background-color: rgba(0, 0, 0, 0);
  .content-box {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 10px 0px;
  }
}
</style>
