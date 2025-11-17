<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-03-05 14:16:23
-->
<template>
  <el-dialog
    show-close
    append-to-body
    top="5vh"
    :close-on-click-modal="false"
    :title="addDialogOption.addDialogtitle"
    :visible.sync="addDialogOption.addDialogVisible"
    :width="addDialogOption.addDialogWidth"
  >
    <div class="flow-page-container">
      <el-tabs v-model="activeName" class="my-tabs" @tab-click="handleClick">
        <el-tab-pane label="所有流程" name="all">
          <div class="process-wrapper">
            <el-input v-model.trim="processName" class="my-search" placeholder="请输入关键字搜索" @input="handleSearch">
              <i slot="suffix" class="el-input__icon el-icon-search" @click="handleSearch"></i>
            </el-input>
            <process-list :tree-data="treeData" @update="fetchAllProcess" @confirmFlow="confirmFlow"></process-list>
          </div>
        </el-tab-pane>

        <el-tab-pane label="常用流程" name="favorties">
          <div class="process-wrapper">
            <el-input v-model.trim="processName2" class="my-search" placeholder="请输入关键字搜索" @input="handleSearch">
              <i slot="suffix" class="el-input__icon el-icon-search" @click="handleSearch"></i>
            </el-input>
            <process-list type="favorites" :tree-data="favoriteData" @update="fetchCollectList" @confirmFlow="confirmFlow"></process-list>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>

<script>
import ProcessList from './components/ProcessList.vue'
const API_MODULE = 'workflow-instance'
import { debounce } from 'loadsh'
export default {
  name: 'flow-select',
  components: { ProcessList },
  data() {
    return {
      addDialogOption: {
        addDialogtitle: '流程选择',
        addDialogVisible: false,
        addDialogWidth: '80%'
      },
      treeData: [],
      favoriteData: [],
      processName: '',
      processName2: '',
      activeName: 'all'
    }
  },
  created() {
    this.fetchAllProcess()
  },
  methods: {
    confirmFlow(data) {
      this.$emit('confirmFlow', data)
      this.addDialogOption.addDialogVisible = false
    },
    show() {
      this.addDialogOption.addDialogVisible = true
    },
    /**
     * @desciption 获取所有流程
     * **/
    async fetchAllProcess() {
      const resp = await this.$commonGet(API_MODULE, 'getFavorites', { processName: this.processName }).catch(console.log)
      if (resp && resp.result) {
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

        oaTreeData.children.forEach(tc => {
          tc.level = 0
          tc.children = tc.processList || []
          tc.label = tc.value

          tc.processList.forEach(h => {
            h.label = h.processName
            h.level = 1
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
      }
    },
    /**
     * @description 获取当前人的收藏列表
     * */
    async fetchCollectList() {
      const resp = await this.$commonGet(API_MODULE, 'getCollectList', { processName: this.processName2 }).catch(console.log)
      if (resp && resp.result) {
        const listData = resp.result[0]?.categoryList || []
        listData.forEach(tc => {
          tc.level = 0
          tc.children = tc.processList || []
          tc.label = tc.value

          tc.processList.forEach(h => {
            h.label = h.processName
            h.level = 1
          })
        })

        listData.forEach(i => (i.extended = true))
        this.favoriteData = listData
      }
    },
    /**
     * @description 响应搜索
     */
    handleSearch: debounce(function () {
      if (this.activeName === 'favorties') {
        this.fetchCollectList()
      } else {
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
<style scoped lang="scss">
.my-tabs {
  padding-bottom: 5px;
}
::v-deep .el-dialog__body {
  padding-top: 0px;
  padding-bottom: 0px;
}
.process-wrapper {
  .my-search {
    width: 100%;
  }
}

.flow-page-container {
  height: 700px;
  overflow-y: auto;
}
</style>
