<template>
  <div class="table-page">
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <el-empty description="暂无权限"></el-empty>
  </div>
</template>
<config>
{
"title": "无权限"
}
</config>
<script>
import BaseUserChoiceAddress from '@/components/base/BaseUserChoiceAddress/BaseUserChoiceAddress.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
export default {
  name: 'index',
  components: { BaseUserChoiceAddress, NavigationBase },
  data() {
    return {
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {}
    }
  }
}
</script>

<style lang="scss" scoped>
.aside__inner {
  padding-left: 10px;
  padding-right: 10px;
}
.el-tree .el-tree-node__expand-icon.expanded {
  -webkit-transform: rotate(0deg);
  transform: rotate(0deg);
}
.el-tree .el-icon-caret-right:before {
  font-size: 18px;
  content: '\e723';
}
.el-tree .el-tree-node__expand-icon.expanded.el-icon-caret-right:before {
  content: '\e722';
  font-size: 18px;
}

.table-page {
  padding: 0px;
  display: flex;
  flex-direction: column;
  // height: 100%;
  width: 100%;
  .header {
    grid-column-start: 1;
    grid-column-end: 3;
    color: #000;
  }
  .bottom {
    border: 10px solid #f1f1f1;
    flex: 1;
    display: flex;
  }
  .leftBox {
    width: 20%;
    display: flex;
    flex-direction: column;
    margin-right: 5px;
    .leftTop {
      padding: 10px;
      height: 700px;
      .boxTitle {
        text-align: center;
        height: 30px;
        line-height: 20px;
        border-bottom: 1px solid #eee;
        font-size: 16px;
        color: #2e6da4;
      }
      .treeBox {
        overflow: auto;
        height: calc(100% - 30px);
      }
      .boxTabs {
        display: flex;
        justify-content: space-between;
        .boxTab.active {
          flex: 1;
          height: 30px;
          line-height: 20px;
          font-size: 14px;
          color: #2e6da4;
          text-align: center;
          cursor: pointer;
        }
        .boxTab {
          flex: 1;
          height: 30px;
          line-height: 20px;
          font-size: 14px;
          color: #656769;
          text-align: center;
          cursor: pointer;
        }
      }
    }
    .leftBottom {
      // margin-top: 10px;
      // border: 1px solid #eee;
      // padding: 10px;
      .groupList {
        overflow: auto;
        // height: calc(100vh - 30px);
        .groupItem {
          height: 30px;
          border-bottom: 1px solid #eeeeee;
          line-height: 30px;
          padding-left: 10px;
          cursor: pointer;
        }
      }
    }
  }
  .mainBox {
    width: 80%;
    border-left: 10px solid #f1f1f1;
    .topMenu {
      // margin-top: 20px;
      display: flex;
      justify-content: space-between;
      .setUserInGroup {
        span {
          margin: 0 10px;
        }
      }
    }
  }
  .settingBox {
    width: 80%;
    border-left: 10px solid #f1f1f1;
  }
}
.boxTabs .boxTab:not(:last-child) {
  border-right: 1px solid #eee;
}
::v-deep {
  .table-edit-cell {
    position: relative;
    top: 10px;
  }
}
.top-title {
  height: 66px;
  width: 100%;
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 10px solid #f1f1f1;
  span {
    padding-left: 25px;
  }
}
</style>
