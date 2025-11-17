<template>
  <div class="dashboard">
    <div class="head">
      <img src="@/assets/images/logo.png" />
      <div>
        <p class="title">{{ name }}</p>
        <p class="subtitle">用未来思考今天</p>
      </div>
    </div>
  </div>
</template>

<script>
import { name } from '@/settings'
export default {
  name: 'index',
  data() {
    return {
      name,
      todoCount: 0,
      todoList: [],
      doneCount: 0,
      doneList: [],
      announcementCount: 0,
      announcementList: [],
      warningCount: 0,
      warningList: []
    }
  },

  methods: {}
}
</script>

<style scoped lang="scss">
.dashboard {
  .head {
    display: flex;
    padding: 20px;
    background: #fff;
    margin-bottom: 15px;
    img {
      width: 68px;
      height: 68px;
      margin-right: 20px;
    }
    .title {
      font-size: 20px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
      line-height: 20px;
      margin-top: 7px;
    }
    .subtitle {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #999999;
      line-height: 14px;
      margin-top: 20px;
    }
  }
  .card {
    height: 220px;
    display: flex;
    flex-direction: column;
    padding: 20px;
    background: #fff;
    margin-bottom: 15px;
    box-sizing: border-box;
    position: relative;
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 20px;
      border-bottom: 1px solid #e9e9e9;
    }
    .card-title {
      font-size: 16px;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
      line-height: 16px;
      margin: 0 8px;
    }
    .card-content {
      flex: 1;
      overflow: hidden;
      &:hover {
        overflow-y: auto;
      }
    }
    .num-box {
      display: inline-block;
      background: #409eff;
      border-radius: 10px;
      padding: 2px 10px;
      color: #fff;
      font-size: 14px;
    }
    .more {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #999999;
      line-height: 14px;
      cursor: pointer;
    }
    .card-list {
      padding: 15px 0;
      border-bottom: 1px solid #e9e9e9;
    }
    .card-list:last-child {
      border: none;
      padding-bottom: 0;
    }
    .card-flex-list {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 25px;
    }
    .card-table-list {
      height: 22px;
      padding: 4px 0;
      margin-top: 25px;
      box-sizing: border-box;
    }
    .hint {
      display: inline-block;
      width: 56px;
      height: 22px;
      line-height: 22px;
      text-align: center;
      background: #f5f5f5;
      border-radius: 2px;
      font-size: 10px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
      margin-right: 10px;
    }
    .content-title {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      line-height: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      &:hover {
        cursor: pointer;
        color: #409eff;
      }
    }
    .content-title-disabled {
      cursor: not-allowed;
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      line-height: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .content-subtitle {
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #999999;
      line-height: 14px;
      white-space: nowrap;
      span {
        display: inline-block;
        margin-top: 10px;
        margin-right: 40px;
      }
    }
  }
}
.empty_icon {
  width: 130px;
  height: 122px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin-top: 20px;
}
</style>
