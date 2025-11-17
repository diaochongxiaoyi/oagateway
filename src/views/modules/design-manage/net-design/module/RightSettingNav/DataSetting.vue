<template>
  <div class="db-setting-wrap" @click.stop>
    <el-form ref="form" :model="config" label-width="100px" label-position="left" class="setting-body">
      <div class="data-setting-box">
        <card-title title="菜单配置" style="color: black"
          ><el-button style="margin-left: 10px" @click="$refs.navmenu.open()">菜单管理</el-button></card-title
        >
        <nav-menu-dialog ref="navmenu"></nav-menu-dialog>
      </div>
    </el-form>
  </div>
</template>
<script>
// import { isEmpty, cloneDeep } from 'lodash'
import { mapState } from 'vuex'
import CardTitle from '@/components/CardTitle'
import NavMenuDialog from './NavMenuDialog.vue'
export default {
  name: 'data-setting',
  components: {
    CardTitle,
    NavMenuDialog
  },
  data() {
    return {}
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      config: state => state.dashboard.activeItemConfig
    }),
    appCode: {
      get() {
        return this.$store.state.dashboard.pageInfo.appCode
      }
    },
    pageCode() {
      return this.$route.query.code
    }
  },
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped>
@import '../../../../../../designModule/assets/style/settingWrap.scss';
.add-filter-box {
  position: relative;
  .add-filter {
    margin-left: 100px;
  }
  .add-filter-btn {
    position: absolute;
    top: 0;
  }
}
.form {
  padding: 12px;
}
::v-deep .el-tag__close.el-icon-close::before {
  color: #fff;
}
::v-deep .el-tag__close.el-icon-close {
  top: -1px;
  &:hover {
    background-color: var(--db-el-color-primary);
  }
}
.opt-wrap {
  margin-top: 10px;
}

.link-set-item {
  position: relative;
  border: 1px solid #f5f7fa;
  padding: 30px 16px 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin: 10px;

  .del-icon {
    cursor: pointer;
    position: absolute;
    right: 10px;
    top: 5px;
    font-size: 20px;
    color: #f00;
  }

  .opt-wrap {
    display: flex;
    justify-content: center;
  }
}
// 修改设置面板样式
.data-setting-box {
  .data-setting-data-box {
    .lc-field-head {
      height: 30px;
      background-color: var(--db-el-background-3);
      .lc-field-title {
        position: relative;
        padding-left: 12px;
        line-height: 30px;
        height: 30px;
        &:after {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          content: '';
          width: 4px;
          height: 14px;
          background-color: var(--db-el-color-primary);
        }
      }
    }
  }
}
</style>
