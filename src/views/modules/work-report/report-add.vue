<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <!-- <div class="title">
      <h3>汇报填写</h3>
      <div class="input">
        <el-input v-model="templateName" placeholder="请输入模板名称" clearable> </el-input>
        <el-button size="mini" style="margin-left: 10px" type="primary" @click="listMyFillTemplate()">查询</el-button>
      </div>
    </div> -->
  <card-title-new :search="true" title="汇报填写" @handleSearch="listMyFillTemplate">
    <div class="mainPage">
      <el-row :gutter="20" class="content">
        <el-col v-for="item in reportList" :key="item.id" :span="6">
          <div class="card" @click="pushDetail(item)">
            <el-image class="icon" :src="item.templateIcon ? item.templateIcon : defaultIcon"></el-image>
            <div class="text">
              <el-tooltip class="item" effect="dark" :content="item.templateName" placement="top-start">
                <div class="name">{{ item.templateName }}</div>
              </el-tooltip>
              <div class="org">{{ item.bussOrganName }}</div>
            </div>
            <div>
              <img v-if="item.stopFlag" class="stop" :src="stop" />
            </div>
          </div>
        </el-col>
        <el-empty v-if="reportList.length === 0" description="暂无数据"></el-empty>
      </el-row>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import src from 'vue-contextmenujs/src'
export default {
  name: 'main-page',
  components: {
    CardTitleNew
  },
  data() {
    return {
      searchData: '',
      templateName: '',
      reportList: [],
      defaultIcon: require('./reporeicon/process_icon.png'),
      // icon1: require('./reporeicon/1.png'),
      // icon2: require('./reporeicon/2.png'),
      // icon3: require('./reporeicon/3.png'),
      // icon4: require('./reporeicon/4.png'),
      // icon5: require('./reporeicon/5.png'),
      // icon6: require('./reporeicon/6.png'),
      // icon7: require('./reporeicon/7.png'),
      // icon8: require('./reporeicon/8.png'),
      stop: require('./reporeicon/stop.png')
    }
  },
  created() {
    this.listMyFillTemplate('')
  },
  methods: {
    pushDetail(val) {
      this.$router.push({
        path: '/workReport/reportAddform',
        query: {
          id: val.id,
          type1: 'fill'
        }
      })
    },
    //跳转事项详情
    listMyFillTemplate(val) {
      this.templateName = val
      const param = {
        templateName: this.templateName
      }
      this.$commonGet('workReport', 'listMyFillTemplate', param).then(res => {
        if (res.code === 200 && res.result) {
          // res.result.map(item => {
          //   // item.templateIcon = this[item.templateIcon]
          // })
          this.reportList = res.result
        } else {
          this.reportList = []
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.mainPage {
  // display: flex;
  // flex-direction: column;
  padding: 20px;
  // min-height: 100%;
  // overflow-y: auto;
  // background-color: #faf6f4;
  .title {
    display: flex;
    justify-content: space-between;
  }
  .input {
    width: 300px;
    display: flex;
  }
  .content {
    margin-top: 10px;
    cursor: pointer;
  }

  .card {
    min-width: 250px;
    background: #fff;
    padding: 10px;
    min-width: 250px !important;
    margin: 0px 20px 20px 20px;
    height: 80px;
    display: flex;
    align-items: center;
    border-radius: 5px;
    box-shadow: 0px 0px 5px rgba(0, 0, 0, 0.2);
    .icon {
      min-width: 50px;
      max-width: 50px;
    }
    .stop {
      width: 50px;
      position: relative;
      top: -16px;
      right: -10px;
    }
    .text {
      width: 100%;
      margin-left: 20px;
      position: relative;
      white-space: nowrap; /* 设置内容不换行 */
      overflow: hidden; /* 隐藏超出容器的内容 */
      text-overflow: ellipsis; /* 使用省略号表示超出的内容 */
      .name {
        white-space: nowrap; /* 设置内容不换行 */
        overflow: hidden; /* 隐藏超出容器的内容 */
        text-overflow: ellipsis; /* 使用省略号表示超出的内容 */
        width: 90%;
      }
      .org {
        font-size: 13px;
        color: #7c7c7c;
        margin-top: 10px;
      }
    }
  }
}
</style>
