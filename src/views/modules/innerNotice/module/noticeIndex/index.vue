<template>
  <div>
    <div class="top-title">
      <span class="span-title">公告主页</span>
    </div>
    <tr-search-form1
      :form-items="searchFormOps.formItems"
      :list-types="searchFormOps.listTypes"
      :data="searchFormOps.data"
      :show-view-all-btn="true"
      :show-rest-btn="false"
      @reset="handleResetClick"
      @search="handleSearchClick"
      @viewAll="handleViewAll"
    ></tr-search-form1>

    <div v-for="item in pageInfo" v-if="pageInfo.length > 0" :key="item.categoryVo.id" class="boxItem">
      <div class="card-head">
        <div>
          <i
            v-if="item.categoryVo.categoryIcon"
            :class="item.categoryVo.categoryIcon"
            style="margin-right: 10px"
            :style="{ color: `${item.categoryVo.categoryColor}` }"
          ></i>
          <span>{{ item.categoryVo.categoryName }}</span>
        </div>
        <div class="more" @click="() => getMore(item)">更多</div>
      </div>
      <div v-for="items in item.noticeList" :key="items.id" class="card-list">
        <div style="margin-right: 15px; border-radius: 50%; height: 8px; width: 8px; border: 1px solid #999999; margin-left: 5px"></div>
        <div :title="items.noticeTitle" :class="items.readFlag === 1 ? 'read' : 'noRead'" @click="handleJumpView(items)">
          <el-tag v-if="items.readFlag === 0" type="danger" effect="plain" size="mini" color="#FDD9D9" class="newWord"> NEW </el-tag>
          <!-- <span v-if="items.readFlag === 0" class="newWord">NEW</span> -->
          <span v-if="items.topFlag === 1" style="font-weight: 500; color: #00afff; margin-right: 10px">[置顶]</span>
          <span>{{ items.noticeTitle }}</span>
        </div>
        <div class="publishTime">{{ items.publishTime }}</div>
      </div>
      <div class="bottom"></div>
    </div>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle.vue'
import TrSearchForm1 from '@/components/base/TrSearchForm'

export default {
  name: 'index',
  components: { CardTitle, TrSearchForm1 },
  data() {
    return {
      searchFormOps: {
        data: {},
        formItems: [
          {
            label: '公告标题：',
            value: 'noticeTitle',
            bind: {
              placeholder: '请输入公告标题',
              clearable: true
            }
          },
          {
            label: '发布人：',
            value: 'publisherName',
            bind: {
              placeholder: '请输入发布人',
              clearable: true
            }
          },
          {
            label: '发布时间：',
            value: 'publishTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              startPlaceholder: '请选择开始日期',
              endPlaceholder: '请选择结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      currentOrgId: this.$store.state.user.buss_organ_id,
      pageInfo: []
    }
  },
  mounted() {
    this.getIndex()
  },
  methods: {
    handleViewAll() {
      this.$router.push({
        path: '/innerNotice/allNotice'
      })
    },
    getMore(item) {
      this.$router.push({
        path: '/innerNotice/categoryNotice',
        query: {
          id: item.categoryVo.id,
          name: item.categoryVo.categoryName
        }
      })
    },
    handleJumpView(item) {
      this.$router.push({
        path: '/innerNotice/noticeDetail',
        query: {
          id: item.noticeId,
          read: true,
          type: 'view'
        }
      })
    },
    handleResetClick() {
      this.searchFormOps.data = {}
      this.getList(true)
    },
    handleSearchClick() {
      const { noticeTitle, publisherName, publishTimeStart, publishTimeEnd } = this.searchFormOps.data
      this.$router.push({
        path: '/innerNotice/allNotice',
        query: {
          noticeTitle,
          publisherName,
          publishTimeStart,
          publishTimeEnd
        }
      })
    },
    getIndex() {
      this.$commonGet('innerNotice', 'noticeIndex', { ownerOrgId: this.currentOrgId }).then(res => {
        // eslint-disable-next-line no-empty
        if (res.code === 200) {
          if (res.code === 200) {
            if (res.result) {
              this.pageInfo = res.result.dataList
            } else {
              this.pageInfo = []
            }
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.boxItem {
  // border: 1px solid #eeeeee;
  padding: 10px 30px;
  // border-radius: 5px;
  margin-bottom: 20px;
  .card-head {
    // border-bottom: 1px solid #eeeeee;
    padding-bottom: 10px;
    font-size: 18px;
    display: flex;
    justify-content: space-between;
    align-content: center;
    .more {
      color: #409eff;
      font-size: 18px;
      cursor: pointer;
    }
  }
  .card-list {
    position: relative;
    height: 40px;
    display: flex;
    // justify-content: space-between;
    // padding-left: 30px;
    // padding-right: 40px;
    align-items: center;
    font-size: 16px;
    // border-bottom: 1px solid #eee;
    cursor: pointer;
    .read {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 85%;
    }
    .noRead {
      font-weight: 900;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 85%;
      .newWord {
        // color: red;
        font-size: 12px;
        // font-weight: 500;
        margin-right: 10px;
      }
    }
    .publishTime {
      position: absolute;
      right: 0;
      font-size: 16px;
    }
  }
  .bottom {
    width: 100%;
    height: 10px;
    background-color: #f1f1f1;
    margin-top: 40px;
    margin-bottom: 10px;
  }
}
.el-menu--collapse {
  display: none !important;
}
</style>
