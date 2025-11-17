<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="my-component">
    <!-- 顶部标题栏 -->
    <div class="header">
      <div class="header-left">
        <img :src="point3" alt="" style="margin: 0 10px 0 20px" />
        <span class="header-title">快捷入口</span>
      </div>
    </div>
    <div class="component">
      <!-- 列表区域 -->
      <div class="list-container">
        <div v-for="(item, index) in itemList" :key="index" class="list-item" @click="ToRoute(item.route, item.query)">
          <el-image class="icon" :src="item.icon"></el-image>
          <p class="textTitle">{{ item.title }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'new-release',
  data() {
    return {
      point3: require('@/assets/images/point3.png'),

      itemList: [
        { title: '全部知识', icon: require('@/assets/images/allknow.png'), route: '/knowledgeCenter/knowledgeList', query: { tab: 'all' } },
        { title: '新建知识', icon: require('@/assets/images/myknow.png'), route: '/knowledgeCenter/newKnowledge' },
        { title: '我的知识', icon: require('@/assets/images/newknow.png'), route: '/knowledgeCenter/myKnowledge' }
        // 添加更多条目...
      ]
    }
  },
  methods: {
    ToRoute(val, query) {
      if (val) {
        const route = { path: val }
        if (query) route.query = query
        this.$router.push(route)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.my-component {
  width: 100%;
  height: 100%; // 或其他你需要的高度
}
.component {
  width: 100%;
  height: 100%; // 或其他你需要的高度
  display: flex;
  flex-direction: column;
  justify-content: center; /* 垂直居中 */
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  padding-top: 5px;
  margin-top: 10px;
  .header-left {
    display: flex;
    align-items: center;
    i {
      color: #409eff;
      margin: 0 10px 0 15px;
    }
  }
  .header-title {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
  }

  .more-btn {
    color: #409eff;
    font-size: 16px;
  }
}

.list-container {
  padding: 0px 40px;
  display: flex;
  margin-top: -70px;

  flex-wrap: wrap; /* 允许换行 */
  justify-content: flex-start; /* 水平居左对齐，可以根据需要调整 */
  align-items: center; /* 垂直居中 */
  gap: 50px; /* 设置元素之间的间距为50px */
}

.list-item {
  display: flex;
  width: 100px;
  padding-top: 12px;
  height: 100px;
  background: #f1f1f1;
  flex-direction: column; /* 图标和文字垂直排列 */
  align-items: center; /* 垂直居中对齐 */
  gap: 5px; /* 图标和文字间的间距，可根据需要调整 */
  color: #409eff;
  &:hover {
    cursor: pointer;
  }
}

.icon {
  width: 50px;
  height: 50px; /* 图标尺寸 */
  font-size: 25px;
}

.textTitle {
  color: black;
  margin-top: 5px;
  font-size: 12px;
  line-height: 16px; /* 文字高度，确保单行 */
  /* 其他文字样式，如颜色、字体等 */
}
</style>
