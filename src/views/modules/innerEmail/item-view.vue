<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <card-title-new :search="true" title="事项一览" @handleSearch="handleSearch"></card-title-new>
    <div class="itemBox">
      <div v-for="(item, index) in viewList" :key="index" class="itemView" @click="pathTo(index)">
        <div class="itemTitle">{{ item.name }}</div>
        <div class="itemNum">
          {{ (item.num ? groupStringByThreeCharsFromEnd(String(item.num)) : 0) + '件' }}
        </div>
        <div v-if="item.adjective" class="itemAdj">
          <el-row>
            <el-col :span="6" class="itemAdjTitle">年同比</el-col>
            <el-col :span="6">
              <i
                :class="{
                  'el-icon-caret-top': item.adjective[0] > 0,
                  'el-icon-caret-bottom': item.adjective[0] < 0,
                  'el-icon-minus': item.adjective[0] == 0
                }"
                :style="{ color: item.adjective[0] == 0 ? 'black' : item.adjective[0] > 0 ? 'green' : 'red' }"
              ></i
              >{{ item.adjective[0] !== 0 ? Math.abs(item.adjective[0]) + '%' : '%' }}</el-col
            >
            <el-col :span="6" class="itemAdjTitle">月环比</el-col>
            <el-col :span="6"
              ><i
                :class="{
                  'el-icon-caret-top': item.adjective[1] > 0,
                  'el-icon-caret-bottom': item.adjective[1] < 0,
                  'el-icon-minus': item.adjective[1] == 0
                }"
                :style="{ color: item.adjective[1] == 0 ? 'black' : item.adjective[1] > 0 ? 'green' : 'red' }"
              ></i
              >{{ item.adjective[1] !== 0 ? Math.abs(item.adjective[1]) + '%' : '%' }}</el-col
            >
          </el-row>
        </div>
        <div v-else-if="item.proportion || item.proportion == '0'" class="itemProp">
          <el-progress :percentage="Number(item.proportion)"></el-progress>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import CardTitleNew from '@/components/CardTitleNewStyle'

export default {
  name: 'item-view',
  components: {
    CardTitleNew
  },
  data() {
    return {
      viewList: [
        { name: '待办事项总件数', num: '0', adjective: ['0', '0'] },
        { name: '待办事项未阅读件数', num: '0', proportion: '0' },
        { name: '待办事项未答复件数', num: '0', proportion: '0' },
        { name: '经办事项总件数', num: '0', adjective: ['0', '0'] },
        { name: '经办事项未阅读件数', num: '0', proportion: '0' },
        { name: '经办事项未答复件数', num: '0', proportion: '0' },
        { name: '发起事项总件数', num: '0', adjective: ['0', '0'] },
        { name: '发起事项未阅读件数', num: '0', proportion: '0' },
        { name: '发起事项未答复件数', num: '0', proportion: '0' },
        { name: '我的收藏总件数', num: '0', adjective: ['0', '0'] },
        { name: '回收箱总件数', num: '0', adjective: ['0', '0'] }
      ],
      path: [
        { url: 'toDos', query: { type: 'all' } },
        { url: 'toDos', query: { type: '0' } },
        { url: 'toDos', query: { type: 'all' } },
        { url: 'doneList', query: { type: 'handle' } },
        { url: 'doneList', query: { type: 'handle' } },
        { url: 'doneList', query: { type: 'handle' } },
        { url: 'doneList', query: { type: 'initiate' } },
        { url: 'doneList', query: { type: 'initiate' } },
        { url: 'doneList', query: { type: 'initiate' } },
        { url: 'favoritesList', query: {} },
        { url: 'recyclingList', query: {} }
      ]
    }
  },
  mounted() {
    //待办获取
    this.$commonGet('email', 'todoItemOverview').then(res => {
      if (res.code == 200) {
        if (res.result) {
          // this.$set(this.viewList[0], 'num', res.result.totalCount)
          this.viewList[0].num = res.result.totalCount
          this.viewList[0].adjective = this.adjectiveSet(
            res.result.lastYearCount,
            res.result.currentYearCount,
            res.result.lastYearMonthCount,
            res.result.currentMonthCount
          )
          this.viewList[1].num = res.result.unreadCount
          this.viewList[1].proportion =
            res.result.unreadCount > 0 && res.result.totalCount > 0 ? Math.round((res.result.unreadCount / res.result.totalCount) * 100) : 0
          this.viewList[2].num = res.result.noReplyCount
          this.viewList[2].proportion =
            res.result.noReplyCount > 0 && res.result.totalCount > 0
              ? Math.round((res.result.noReplyCount / res.result.totalCount) * 100)
              : 0
        }
      }
    })
    //经办获取
    this.$commonGet('email', 'handledItemOverview').then(res => {
      if (res.code == 200) {
        if (res.result) {
          this.viewList[3].num = res.result.totalCount
          this.viewList[3].adjective = this.adjectiveSet(
            res.result.lastYearCount,
            res.result.currentYearCount,
            res.result.lastYearMonthCount,
            res.result.currentMonthCount
          )
          this.viewList[4].num = res.result.unreadCount
          this.viewList[4].proportion =
            res.result.unreadCount > 0 && res.result.totalCount > 0 ? (res.result.unreadCount / res.result.totalCount).toFixed(2) * 100 : 0
          this.viewList[5].num = res.result.noReplyCount
          this.viewList[5].proportion =
            res.result.noReplyCount > 0 && res.result.totalCount > 0
              ? Math.round((res.result.noReplyCount / res.result.totalCount) * 100)
              : 0
        }
      }
    })
    //发起获取
    this.$commonGet('email', 'startItemOverview').then(res => {
      if (res.code == 200) {
        if (res.result) {
          this.viewList[6].num = res.result.totalCount
          this.viewList[6].adjective = this.adjectiveSet(
            res.result.lastYearCount,
            res.result.currentYearCount,
            res.result.lastYearMonthCount,
            res.result.currentMonthCount
          )
          this.viewList[7].num = res.result.unreadCount
          this.viewList[7].proportion =
            res.result.unreadCount > 0 && res.result.totalCount > 0
              ? Math.round((res.result.unreadCount / res.result.totalCount).toFixed(2) * 100)
              : 0
          this.viewList[8].num = res.result.noReplyCount
          this.viewList[8].proportion =
            res.result.noReplyCount > 0 && res.result.totalCount > 0
              ? parseInt(Math.round((res.result.noReplyCount / res.result.totalCount) * 100))
              : 0
        }
      }
    })
    //收藏获取
    this.$commonGet('email', 'favorItemOverview').then(res => {
      if (res.code == 200) {
        if (res.result) {
          this.viewList[9].num = res.result.totalCount
          this.viewList[9].adjective = this.adjectiveSet(
            res.result.lastYearCount,
            res.result.currentYearCount,
            res.result.lastYearMonthCount,
            res.result.currentMonthCount
          )
        }
      }
    })
    //回收箱获取
    this.$commonGet('email', 'recycleItemOverview').then(res => {
      if (res.code == 200) {
        if (res.result) {
          this.viewList[10].num = res.result.totalCount
          this.viewList[10].adjective = this.adjectiveSet(
            res.result.lastYearCount,
            res.result.currentYearCount,
            res.result.lastYearMonthCount,
            res.result.currentMonthCount
          )
        }
      }
    })
    this.$forceUpdate()
  },
  methods: {
    groupStringByThreeCharsFromEnd(str) {
      // 反转字符串
      const reversedStr = str.split('').reverse().join('')

      // 按每三个字符一组分割并以逗号连接
      const groupedReversedStr = reversedStr.match(/.{1,3}/g).join(',')

      // 再次反转得到最终结果
      return groupedReversedStr.split('').reverse().join('')
    },
    pathTo(index) {
      const that = this
      this.$router.push({
        path: `/innerEmail/${that.path[index].url}`,
        query: {
          ...that.path[index].query
        }
      })
    },
    handleSearch(val) {
      if (val === '') {
        this.$message.warning('请输入检索内容')
        return
      }
      // window.open('/newsCenter/allNews?keyWord=' + this.searchInput, '_blank')
      this.$router.push({
        path: '/innerEmail/email-search',
        query: {
          searchData: val,
          type: 'innerEmail'
        }
      })
    },
    adjectiveSet(yearOld, yearNew, mouthOld, mouthNew) {
      const arr = [0, 0]
      if (yearOld > 0) {
        arr[0] = ((yearNew / yearOld - 1) * 100).toFixed(0)
      }
      if (mouthOld > 0) {
        arr[1] = ((mouthNew / mouthOld - 1) * 100).toFixed(0)
      }
      return arr
    }
  }
}
</script>

<style lang="scss" scoped>
.itemBox {
  width: 100%;
  height: 100%;
  font-size: 14px;
  line-height: 14px;
  display: flex;
  grid-gap: 20px 30px;
  padding: 10px 60px;
  justify-content: flex-start;
  flex-wrap: wrap;
  .itemView {
    flex: 0 1 calc((100% - 60px) / 3);
    border: solid 1px rgb(199, 199, 199);
    width: 290px;
    height: 154px;
    padding: 20px 30px;
    &:hover {
      cursor: pointer;
    }
    .itemTitle {
      font-size: 14px;
      color: rgba(189, 189, 189, 0.973);
      line-height: 22px;
      height: 30px;
    }
    .itemNum {
      font-size: 28px;
      height: 60px;
      line-height: 38px;
    }
    .itemAdj {
      font-size: 14px;
      line-height: 22px;
      .itemAdjTitle {
        color: rgba(189, 189, 189, 0.973);
      }
    }
  }
}
</style>
