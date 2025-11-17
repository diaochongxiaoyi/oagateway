<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-13 09:02:08
-->
<template>
  <div class="list-content-item">
    <img :src="news.imageUrl" alt="" />
    <div class="list-content-item-right" @click="pushDeatil(news.id)">
      <div style="margin-bottom: 10px">
        <span v-if="news.topFlag" class="zdClass zdright">[置顶]</span>
        <!-- <span v-if="item.hasRead === 0" class="new">NEW</span> -->
        <span
          :class="[news.hasRead === 0 ? 'list-content-item-title' : 'list-content-item-titleun']"
          v-html="news.highlightTitle || news.title"
        ></span>
      </div>
      <div
        :class="['list-content-item-content', news.hasRead === 0 ? 'titleun' : 'content']"
        v-html="news.highlightContent || news.contentAbstract"
      ></div>
      <div class="list-content-item-time">{{ news.publishTime }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NewsDetail',

  props: {
    news: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  data() {
    return {}
  },
  watch: {},
  created() {},
  methods: {
    pushDeatil(val) {
      this.$router.push({ path: '/newsCenter/myNews/view', query: { id: val } })
    }
  }
}
</script>

<style lang="scss" scoped>
.list-content-item {
  display: flex;
  margin-bottom: 20px;
  height: 100px;
  gap: 30px;
  img {
    width: 150px;
  }
  .list-content-item-right {
    cursor: pointer;
    flex: 1;
    .list-content-item-title {
      font-weight: 600;
      margin-bottom: 10px;
    }
    .list-content-item-titleun {
      margin-bottom: 10px;
      color: #7f7f7f;
    }

    .list-content-item-content {
      font-size: 14px;
      margin-bottom: 10px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2; /* 限制为3行 */
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.2em; /* 根据你的行高调整 */
      max-height: 3.6em; /* 3行高度，行高的3倍 */
    }
    .titleun {
      color: #000;
    }
    .content {
      color: #7f7f7f;
    }
    .list-content-item-time {
      color: #7f7f7f;
      font-size: 12px;
      margin-bottom: 10px;
    }
  }
}
</style>
