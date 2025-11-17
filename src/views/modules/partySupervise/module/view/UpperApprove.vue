<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 09:30:47
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-24 09:29:23
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/UpperApprove.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="未读" name="noRead"> </el-tab-pane>
      <el-tab-pane label="已读" name="read"> </el-tab-pane>
    </el-tabs>
    <div class="msg-block">
      <template v-if="total > 0">
        <div v-for="(item, index) in list" :key="index" class="msg-box">
          <p class="title">{{ item.commentTitle }}</p>
          <div class="content-view">
            <p class="content">发送人: {{ item.commentUserName }}</p>
            <p class="content">发送时间: {{ item.sendDateStr }}</p>
          </div>
          <div class="footer">
            <el-button type="primary" @click="handleDetail(item)">详情</el-button>
          </div>
        </div>
      </template>
      <div v-else class="empty-box">
        <p>暂无内容</p>
      </div>
    </div>
    <el-pagination
      :current-page="query.pageNum"
      :page-size.sync="query.pageSize"
      :pager-count="5"
      layout="total, prev, pager, next"
      :total="total"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    />

    <upper-detail ref="dialog" @refresh="loadData" />
  </div>
</template>
<script>
import listMixins from '@/mixins/list'
import UpperDetail from './UpperDetail.vue'
export default {
  name: 'upper-approve',
  components: { UpperDetail },
  mixins: [listMixins],
  props: {
    itemId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      activeName: 'noRead',
      readType: '0',
      list: [],
      total: 0,
      query: {}
    }
  },
  created() {},
  mounted() {},
  methods: {
    handleClick(tab) {
      const { index } = tab
      this.readType = index
      this.query.pageNum = 1
      this.loadData()
    },
    handleDetail(data) {
      const dialog = this.$refs.dialog
      dialog.openDialog(data)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 6,
        isRead: '0',
        itemId: ''
      }
    },
    loadData() {
      const params = {
        ...this.query,
        itemId: this.itemId,
        isRead: this.readType
      }
      this.$commonGet('partySupervise', 'queryInstructions', params).then(res => {
        if (res.result) {
          this.list = (res.result && res.result.records) || []
          this.total = res.result.total
        } else {
          this.list = []
          this.total = 0
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.msg-block {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding-top: 8px;
  height: 250px;
  overflow: auto;

  .msg-box {
    width: calc(50% - 16px);
    padding: 8px;
    border: 1px solid #f1f2f3;
    box-shadow: 2px 2px 3px 2px rgba(0, 0, 0, 0.2);
    margin: 8px;
    height: 175px;

    .title {
      color: #333;
      font-weight: bold;
    }

    .content {
      margin: 20px 0;
      color: #666;
    }

    .footer {
      text-align: right;
    }
  }
  .empty-box {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
