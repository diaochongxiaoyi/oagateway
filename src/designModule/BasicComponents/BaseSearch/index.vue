<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-11 10:43:24
-->
<template>
  <div class="db-design-wrap">
    <div class="search-bar">
      <el-input
        v-model="searchText"
        placeholder="请输入内容"
        prefix-icon="el-icon-search"
        class="custom-input"
        clearable
        @keydown.native.enter="handleSearch"
      ></el-input>
      <el-button class="search" @click="handleSearch">搜索</el-button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'index',

  data() {
    return {
      searchText: ''
    }
  },
  mounted() {},
  methods: {
    handleSearch() {
      this.$router.push({
        path: '/baseSearch',
        query: {
          searchText: this.searchText
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.db-design-wrap {
  height: 100%;
  overflow: auto;
  position: relative; // 添加这一行
}
.search-bar {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 30px;
  // margin-top: 15px !important;
  position: absolute;
  // left: 50%; // 添加这一行
  top: 7px;
  // transform: translateX(-50%); // 添加这一行
  .search {
    border-radius: 25px !important;
    position: absolute;
    right: 34px;
    border: none;
    height: 34px;
    width: 80px;
    font-size: 16px;
  }
}
::v-deep .search-bar .el-input__inner {
  width: 100%; /* 设置输入框的宽度 */
  height: 40px;
  background: #f4f4f4;
  border: none;
  font-size: 16px;
  padding-left: 30px !important;
  padding: 16px; /* 设置内边距 */
  border-radius: 25px / 25px !important; /* 水平半径为25px，垂直半径为15px，创建椭圆形效果 */
  outline: none; /* 移除默认的聚焦边框 */
}
</style>
