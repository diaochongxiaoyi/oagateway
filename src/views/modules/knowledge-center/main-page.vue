<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <card-title-new :search="true" title="知识中心" @handleSearch="handleSearch">
    <div class="mainPage">
      <!-- <header class="search-header">
      <div class="search-container">
        <el-input v-model="searchData" placeholder="请输入检索内容" class="search-input" @keyup.enter.native="toSearch"
          ><i slot="prefix" class="el-input__icon el-icon-search"></i
        ></el-input>
        <el-button class="search-btn" type="primary" @click="toSearch">搜索</el-button>
      </div>
    </header> -->
      <main class="content-wrapper">
        <div class="left-column">
          <div class="module module1">
            <list-component name="newRelease"></list-component>
          </div>
          <div class="module module2"><list-component name="newLook"></list-component></div>
        </div>
        <div class="right-column">
          <!-- <div class="my-component module"> -->
          <!-- 顶部标题栏 -->
          <!-- <div class="header">
              <div class="header-left">
                <img :src="point3" alt="" style="margin: 0 10px 0 20px" />
                <span class="header-title">搜索内容</span>
              </div>
            </div>
            <div class="search-bar">
              <el-input
                v-model="searchData"
                placeholder="请输入内容"
                prefix-icon="el-icon-search"
                clearable
                class="custom-input"
                @keyup.enter.native="toSearch"
              ></el-input>
              <el-button class="search" @click="toSearch">搜索</el-button>
            </div> -->
          <!-- <div class="search-container">
            <el-input v-model="searchData" placeholder="请输入检索内容" class="search-input" @keyup.enter.native="toSearch"
              ><i slot="prefix" class="el-input__icon el-icon-search"></i
            ></el-input>
            <el-button class="search-btn" type="primary" @click="toSearch">搜索</el-button>
          </div> -->
          <!-- </div> -->

          <div class="module module3"><quick-link></quick-link></div>
          <div class="module module4"><list-component name="myAttion"></list-component></div>
        </div>
      </main>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import newRelease from './compoent/new-release.vue'
import listComponent from './compoent/list-component.vue'
import QuickLink from './compoent/quick-link.vue'
export default {
  name: 'main-page',
  components: {
    newRelease,
    CardTitleNew,
    listComponent,
    QuickLink
  },
  data() {
    return {
      searchData: '',
      point3: require('@/assets/images/point3.png')
    }
  },
  methods: {
    handleSearch(val) {
      if (val === '') {
        this.$message.warning('请输入检索内容')
        return
      }
      // window.open('/newsCenter/allNews?keyWord=' + this.searchInput, '_blank')
      const query = {
        searchData: val,
        type: 'knowledge'
      }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeSearch',
        query: query
      })
    }
    //跳转事项详情
    // toSearch() {
    //   const query = {
    //     searchData: this.searchData
    //   }
    //   this.$router.push({
    //     path: '/knowledgeCenter/knowledgeSearch',
    //     query: query
    //   })
    // }
  }
}
</script>

<style lang="scss" scoped>
.mainPage {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #faf6f4;
}

.search-header {
  background-color: #3ba8f9;
  padding: 20px;
  text-align: center;
  margin: 0 0 10px 0;
  // height: 150px;
  padding: 20px 30px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.search-container {
  width: 100%;
  display: inline-flex;
  align-items: center;
  height: 200px;
  font-size: 16px;
}

.search-input {
  flex: 1;
  i {
    font-size: 16px;
  }
  &::v-deep .el-input__icon {
    width: 35px;
    line-height: 45px;
  }
  &::v-deep .el-input__inner {
    height: 40px;
    font-size: 16px;
    padding-left: 40px;
  }
}

.search-btn {
  width: 115px;
  height: 40px;
  cursor: pointer;
  font-size: 16px;
}

.content-wrapper {
  display: flex;
  flex: 1;
  overflow: hidden; /* 防止内容溢出 */
  gap: 0 10px;
  min-height: 680px;
}

.left-column,
.right-column {
  width: 50%;
  overflow: hidden; /* 使内容可以滚动 */
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.module {
  padding: 0 10px;
  height: 50% !important;
  flex: 1;
  box-sizing: border-box;
  background-color: #fff;
  border: 1px solid #f2f2f2;
}

.module1,
.module2 {
  flex: 1;
  border: 1px solid #e8e8e8;
  // background-color: #e2e8f0;
}

.module3 {
  border: 1px solid #e8e8e8;
  // background-color: #dfe6e9;
}

.module4 {
  flex: 1; /* 使模块4自适应剩余空间 */
  border: 1px solid #e8e8e8;
  height: 49% !important;
  // background-color: #f7fafc;
}
.my-component {
  width: 100%;
  //height: 220px;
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
.search-bar {
  display: flex;
  padding: 30px;

  justify-content: space-between;
  align-items: center;
  padding-top: 4px;
  position: absolute;
  top: 7px;
  .search {
    border-radius: 25px !important;
    position: absolute;
    right: 34px;
    border: none;
    height: 50px;
    width: 80px;
    font-size: 20px;
  }

  //   background-color: #f5f7fa;
}

::v-deep .custom-input .el-input__suffix {
  right: 90px !important;
}
</style>
