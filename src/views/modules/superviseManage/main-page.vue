<template>
  <card-title-new title="督办管理">
    <div class="work-status-box">
      <div class="work-title">
        <span class="titleName">事项总览</span><el-select v-model="searchYear"><el-option>本年度</el-option></el-select>
      </div>
      <div class="work-status-container">
        <div class="work-group">
          <h3><span>年度行政重点工作</span><span>112项</span></h3>
          <el-row>
            <el-col :span="12"> <div class="status-item orange">未反馈: 22</div></el-col>
            <el-col :span="12"> <div class="status-item blue">正常推进: 22</div> </el-col>
          </el-row>
          <el-row>
            <el-col :span="12"> <div class="status-item green">已完成: 22</div></el-col>
            <el-col :span="12"> <div class="status-item red">延期及免办: 22</div> </el-col>
          </el-row>
        </div>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
export default {
  name: 'main-page',
  components: {
    CardTitleNew
  },
  data() {
    return {
      searchData: '',
      point3: require('@/assets/images/point3.png'),
      searchYear: ''
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.mainPage {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #faf6f4;
}
.work-status-box {
  padding: 10px;
  background-color: #fff;
  .work-title {
    display: flex;
    justify-content: space-between;
    .titleName {
      font-size: 16px;
    }
  }
}
.work-status-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  .work-group {
    margin: 10px;
    padding: 10px;
    border-radius: 5px;
    width: 400px;
    .work-group h3 {
      font-size: 16px;
      margin-bottom: 5px;
    }
    .work-group p {
      font-size: 14px;
      margin-bottom: 10px;
    }
    .status-item {
      margin: 5px 0;
      padding: 5px;
      border-radius: 3px;
      color: #fff;
    }
    .orange {
      background-color: orange;
    }
    .blue {
      background-color: skyblue;
    }
    .green {
      background-color: lightgreen;
    }
    .red {
      background-color: lightpink;
    }
  }
}
</style>
