<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-02-18 16:38:10
-->
<template>
  <div class="card">
    <div class="card-title" :class="{ white: white, 'card-title__title': isTitle, 'card-title__border': noBorder }">
      <div class="card-title-start">
        <span style="cursor: pointer" @click="handleClickEvent()">{{ title }}</span> <slot name="card-title-div"></slot>
      </div>
      <div v-if="returnBack" class="return-back">
        <span style="cursor: pointer; font-size: 12px; color: #409eff" @click="handleClickEvent()">&lt; 返回门户</span>
      </div>
      <div v-if="search" class="search-bar">
        <el-input
          v-model="searchInput"
          :placeholder="placeholder"
          prefix-icon="el-icon-search"
          class="custom-input"
          clearable
          @keydown.native.enter="handleSearch"
        ></el-input>
        <el-button class="search" @click="handleSearch">搜索</el-button>
      </div>
      <div v-if="showBtn" class="buttons">
        <slot name="buttons" />
      </div>
    </div>
    <el-collapse-transition>
      <div v-show="open" class="transition">
        <slot />
      </div>
    </el-collapse-transition>
    <div class="clear" />
  </div>
</template>
<script>
export default {
  name: 'CardTitleNewStyle',
  props: {
    title: {
      type: String,
      required: false,
      default: ''
    },
    search: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请输入内容'
    },
    white: {
      type: Boolean,
      default: true
    },

    hide: {
      type: Boolean,
      default: true
    },
    isTitle: {
      type: Boolean,
      default: false
    },
    searchData: {
      type: String,
      default: ''
    },
    noBorder: {
      type: Boolean,
      default: false
    },
    returnBack: {
      type: Boolean,
      default: false
    },
    showBtn: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      open: this.hide,
      searchInput: this.searchData
    }
  },
  watch: {
    searchData(newVal) {
      this.searchInput = newVal
    },
    immediate: true
  },
  methods: {
    handleSearch() {
      this.$emit('handleSearch', this.searchInput)
    },
    handleClickEvent() {
      this.$emit('returnBack')
    }
  }
}
</script>
<style lang="scss" scoped>
.clear {
  clear: both;
}
.card {
  position: relative;
  height: 100%;
}
.card-title {
  width: 100%;
  height: 66px;
  line-height: 36px;
  background: #eaf3ff;
  display: flex;
  align-items: center;
  border-bottom: 10px solid #f1f1f1;
  padding: 18px 25px;
  font-size: 18px;
  font-weight: bold;
  box-sizing: border-box;
  justify-content: space-between;
  &.white {
    background: rgba($color: #000000, $alpha: 0);
    line-height: 20px;
  }
  &__title {
    background-color: #409eff;
    color: #fff;
  }
  &__border {
    border: 0;
  }
  .card-title-start {
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }
}

.icon {
  color: #409eff;
  font-size: 14px;
  margin-right: 20px;
  display: flex;
  align-items: center;
  cursor: pointer;
  i {
    font-size: 18px;
    margin-left: 5px;
  }
  &__title {
    color: #fff;
  }
}
.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 4px;
  margin-top: 15px !important;
  position: absolute;
  right: 12px;
  top: 7px;
  .search {
    border-radius: 25px !important;
    position: absolute;
    right: 8px;
    border: none;
  }

  //   background-color: #f5f7fa;
}
.buttons {
  float: right;
}
.return-back {
  position: absolute;
  right: 280px;
  top: 20px;
}
::v-deep .search-bar .el-input__inner {
  width: 250px; /* 设置输入框的宽度 */
  height: 30px;
  background: #f4f4f4;
  border: none;
  padding-left: 30px !important;
  padding: 16px; /* 设置内边距 */
  border-radius: 25px / 25px !important; /* 水平半径为25px，垂直半径为15px，创建椭圆形效果 */
  outline: none; /* 移除默认的聚焦边框 */
}
.transition {
  height: calc(100% - 66px);
}
::v-deep .custom-input .el-input__suffix {
  right: 60px !important;
  top: 1px;
}
</style>
