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
        <i class="el-icon-setting"></i>
        <span class="header-title">组件标题</span>
      </div>
      <el-button type="text" class="more-btn">更多</el-button>
    </div>

    <!-- 列表区域 -->
    <div class="list-container">
      <div v-for="(item, index) in itemList" :key="index" class="list-item">
        <!-- 第一行：标题 -->
        <div class="item-title">
          <span>{{ item.title }}</span>
          <span class="icon"><i class="el-icon-paperclip"></i>({{ item.fileNum }})</span>
        </div>

        <!-- 第二行：标签+作者+时间 -->
        <div class="item-details">
          <div class="item-tags">
            <i class="placeholder"></i>
            <el-tag v-for="(tag, tagIndex) in item.tags" :key="tagIndex" class="item-tag" effect="plain">{{ tag }}</el-tag>
          </div>
          <div class="item-author-time">
            <span class="item-author">发布人：{{ item.author }}</span>
            <span class="item-time">发布时间：{{ item.time }}</span>
          </div>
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
      itemList: [
        { title: '标题1', tags: ['标签A', '标签b', '标签g', '标签h', '标签u', '标签Ar'], author: '作者甲', time: '2023-04-01', fileNum: 1 },
        { title: '标题2', tags: ['标签A'], author: '作者甲', time: '2023-04-01', fileNum: 2 },
        { title: '标题3', tags: ['标签A'], author: '作者甲', time: '2023-04-01', fileNum: 4 }
        // 添加更多条目...
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.my-component {
  width: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  .header-left {
    display: flex;
    align-items: center;
    i {
      color: #409eff;
      margin: 0 25px 0 15px;
    }
  }
  .header-title {
    margin: 0;
    font-size: 20px;
  }

  .more-btn {
    color: #409eff;
    font-size: 16px;
  }
}

.list-container {
  padding: 15px;
}

.list-item {
  padding: 12px;
  height: 80px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.item-title {
  margin-bottom: 4px;
  font-size: 16px;
  .icon {
    margin-left: 10px;
    color: #7f7f7f;
  }
}

.item-details {
  display: flex;
  justify-content: space-around;
  .item-tags {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    white-space: nowrap; /* 不换行 */
    overflow: hidden; /* 隐藏超出部分 */
    text-overflow: clip; /* 防止默认的省略号显示，可选 */
    height: 20px;
    .placeholder {
      width: 1px;
      height: 100%;
      color: transparent;
    }
    .item-tag {
      height: 20px;
      margin-right: 8px;
      font-size: 12px;
      border-radius: 5px !important;
      flex-shrink: 0; // label 不收缩，长度为内容长度
      & + .item-tag {
        margin-left: 5px;
      }
    }
  }
  .item-author-time {
    width: 250px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font-size: 13px;
    color: #7f7f7f;
    overflow: hidden;
    .item-author,
    .item-time {
      margin-right: 8px;
    }
  }
}
</style>
