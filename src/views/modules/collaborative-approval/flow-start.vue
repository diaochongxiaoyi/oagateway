<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-03-05 14:16:23
-->
<template>
  <div>
    <div class="alwaysUsed">
      <div class="usedName">
        常用流程
        <el-button class="showCollectBtn" @click="toggleCollect">{{ showCollectBtn ? '收起' : '展开' }}</el-button>
      </div>
      <div class="usedBox">
        <collect-process-list type="favorites" :tree-data="userFavoriteData" @update="getAllProcess"></collect-process-list>
        <div v-if="favoriteData.length === 0">暂无收藏</div>
      </div>
    </div>
    <card-title :no-border="true" title="所有流程" :search="true" :placeholder="'请输入模板名称'" @handleSearch="handleSearch">
      <process-list :tree-data="treeData" @update="getAllProcess"></process-list>
      <el-empty v-if="treeData.length === 0"></el-empty>
    </card-title>
  </div>
</template>

<script>
import ProcessList from './components/ProcessList.vue'
import CollectProcessList from './components/collectProcessList.vue'
import CardTitle from '@/components/CardTitleNewStyle.vue'
const API_MODULE = 'workflow-instance'
import { debounce } from 'loadsh'
export default {
  name: 'flow-start',
  components: { ProcessList, CardTitle, CollectProcessList },
  data() {
    return {
      treeData: [],
      favoriteData: [],
      userFavoriteData: [],
      processName: '',
      processName2: '',
      activeName: 'all',
      showCollectBtn: false
    }
  },
  watch: {
    showCollectBtn(val) {
      if (val) {
        this.userFavoriteData = this.favoriteData
      } else {
        this.userFavoriteData = this.favoriteData.slice(0, 4)
      }
    }
  },
  created() {
    this.getAllProcess()
  },
  methods: {
    getAllProcess() {
      this.fetchAllProcess()
      // this.fetchCollectList()
    },
    toggleCollect() {
      this.showCollectBtn = !this.showCollectBtn
    },
    /**
     * @desciption 获取所有流程
     * **/
    async fetchAllProcess() {
      const resp = await this.$commonGet(API_MODULE, 'getFavorites', {
        processName: this.processName,
        filterCategories: 'news,bgyp,vehicle',
        sysId: this.$store.state.user.systemId
      }).catch(console.log)
      if (resp && resp.result && resp.result.length > 0) {
        const treeData = resp.result || []
        const OA = treeData.find(i => i.sysCode === 'oaGateway')
        if (!OA) {
          this.treeData.forEach(i => {
            i.children = []
          })
          return
        }
        const oaTreeData = OA.categoryList
        oaTreeData.children = OA.categoryList || []
        // 记录收藏的流程
        const favoriteData = []
        oaTreeData.children.forEach(tc => {
          tc.level = 0
          tc.children = tc.processList || []
          tc.label = tc.value

          tc.processList.forEach(h => {
            h.label = h.processName
            h.level = 1
            if (h.isStar) {
              favoriteData.push(h)
            }
          })
        })
        oaTreeData.forEach(i => (i.extended = true))
        oaTreeData.forEach(i => {
          if (i.children && i.children.length > 15) {
            i.showMore = true
          } else {
            i.showMore = false
          }
        })
        this.treeData = oaTreeData
        this.favoriteData = favoriteData
        this.userFavoriteData = favoriteData.slice(0, 4)
      } else {
        this.treeData = []
      }
    },
    /**
     * @description 获取当前人的收藏列表
     * */
    // async fetchCollectList() {
    //   const resp = await this.$commonGet(API_MODULE, 'getCollectList', { processName: this.processName2 }).catch(console.log)
    //   if (resp && resp.result) {
    //     const listData = resp.result[0]?.categoryList || []
    //     const _listData = []
    //     listData.forEach(tc => {
    //       tc.level = 0
    //       tc.children = tc.processList || []
    //       tc.label = tc.value

    //       tc.processList.forEach(h => {
    //         h.label = h.processName
    //         h.level = 1
    //       })
    //       if (tc.processList.length > 0) {
    //         tc.processList.forEach(h => {
    //           _listData.push(h)
    //         })
    //       }
    //     })

    //     console.log(_listData)
    //     // listData.forEach(i => (i.extended = true))
    //     this.favoriteData = _listData
    //     this.userFavoriteData = _listData.slice(0, 4)
    //   }
    // },
    /**
     * @description 响应搜索
     */
    handleSearch: debounce(function (val) {
      if (this.activeName === 'favorties') {
        this.processName2 = val
        this.fetchCollectList()
      } else {
        this.processName = val
        this.fetchAllProcess()
      }
    }, 300),
    handleClick(tabName) {
      if (tabName.name === 'favorties') {
        this.fetchCollectList()
      } else {
        this.fetchAllProcess()
      }
    }
  }
}
</script>
<style lang="scss">
.my-tabs {
  padding-top: 10px;
  padding-bottom: 20px;
}

.process-wrapper {
  .my-search {
    width: 100%;
  }
}
</style>
<style scoped lang="scss">
.alwaysUsed {
  width: 100%;
  background: #fff;
  padding: 10px 25px;
  border-bottom: 10px solid #eee;
  .usedName {
    font-size: 18px;
    font-weight: 900;
  }
  .showCollectBtn {
    float: right;
  }
}
/* 定义过渡效果 */
.fade-enter-active,
.fade-leave-active {
  max-height: 1000px;
}
.fade-enter, .fade-leave-to /* .fade-leave-active 在 <2.1.8 版本中 */ {
  max-height: 82px;
}
</style>
