<!--
 * @description: 跳转
 * @Date: 2022-09-02 09:32:00
 * @Author: xingheng
-->

<template>
  <div class="design-wrap">
    <div class="icons-box-wrap">
      <div v-for="(link, index) in linkList" :key="index" class="link-chart-item" @click="goToLink(link)">
        <div class="icon-wrap">
          <el-image lazy style="width: 100%; height: 100%" :src="link.src ? link.src : ''" fit="fill" draggable="false" />
        </div>
        <!-- <el-tooltip placement="bottom" style="margin-left: 10px">
          <div slot="content">{{ link.name }}</div>
          <div class="link-name">
            {{ link.name }}
          </div>
        </el-tooltip> -->
      </div>
    </div>
  </div>
</template>

<script>
import IconSvg from '@/designModule/SvgIcon'
import { transToblob } from '@/utils'
export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'link',
  components: { IconSvg },
  props: {
    config: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      linkList: []
    }
  },
  computed: {
    pageInfo() {
      return this.$store.state.page.pageInfo
    }
  },
  watch: {
    'config.customize.linkList': {
      handler(newVal) {
        this.setImageUrl(newVal)
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    transToblob,
    async setImageUrl(val) {
      // 若预置有图片删减则全量获取
      if (this.linkList.length > val.length) {
        this.linkList = []
      }
      const _linkList = []
      for (let i = 0; i < val.length; i++) {
        if (val[i].src.length > 0) {
          const res = await this.$commonGet(
            'common',
            'downloadFile',
            { file: val[i].src[0].fileUri || val[i].src[0].filePath },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          )
          //
          const temp = { url: val[i].url, target: val[i].target, id: val[i].src[0].id }
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          temp.src = window.URL.createObjectURL(blob)
          _linkList.splice(i, 1, temp)
        } else {
          _linkList.splice(i, 1, { url: val[i].url, target: val[i].target })
        }
      }
      this.linkList = JSON.parse(JSON.stringify(_linkList))
    },
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle() {},
    goToLink(link) {
      // if ((link.url ?? '') !== '') {
      //   if (link.url.indexOf('http://') > -1 || link.url.indexOf('https://') > -1) {
      //     window.open(link.url, link.target)
      //   } else {
      //     const { href } = this.$router.resolve({ path: link.url })
      //     window.open(href, link.target)
      //   }
      // } else {
      //   this.$message.error('当前跳转链接为空')
      // }
      if ((link.url ?? '') !== '') {
        if (link.moduleType === 2) {
          let url = link.url
          if (!/^https?:\/\//.test(url)) {
            url = 'https://' + url
          }
          window.open(url, link.target)
        }
        if (link.moduleType === 1) {
          const url = link.url

          window.open(url, link.target)
        } else {
          const { href } = this.$router.resolve({ path: link.url })
          window.open(href, link.target)
        }
      } else {
        this.$message.error('当前跳转链接为空')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.design-wrap {
  background: #fff;
  width: 100%;
  height: 100%;
  padding: 10px 0;

  .title {
    font-size: 14px;
    color: #333;
    font-weight: bold;
    border-left: 3px solid #007aff;
    padding-left: 10px;
    &:hover {
      cursor: move;
    }
  }
  .icons-box-wrap {
    height: calc(100% - 20px);
    padding: 16px 16px 0;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    align-items: center;

    .link-chart-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      .icon-wrap {
        min-width: 120px;
        width: 120px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        cursor: pointer;

        .icon-svg {
          width: 38px;
          height: 38px;
        }
      }

      .link-name {
        display: inline-block;
        padding: 10px 0;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 120px;
      }
    }
  }
}
</style>
