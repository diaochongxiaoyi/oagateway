<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-02-18 16:38:10
-->
<template>
  <div class="card">
    <div class="card-title" :class="{ white: white, 'card-title__title': isTitle }">
      <div class="card-title-start">
        <span style="cursor: pointer" @click="handleClickEvent()">{{ title }}</span> <slot name="card-title-div"></slot>
      </div>
      <span v-if="collapse" :class="{ icon: true, icon__title: isTitle }" @click="open = !open">
        {{ open ? '收起' : '展开' }}
        <i v-if="open" class="el-icon-arrow-up" />
        <i v-else class="el-icon-arrow-down" />
      </span>
    </div>
    <el-collapse-transition>
      <div v-show="open">
        <slot />
      </div>
    </el-collapse-transition>
    <div class="clear" />
  </div>
</template>
<script>
export default {
  name: 'CardTitle',
  props: {
    title: {
      type: String,
      required: false,
      default: ''
    },
    collapse: {
      type: Boolean,
      default: true
    },
    white: {
      type: Boolean,
      default: false
    },
    hide: {
      type: Boolean,
      default: true
    },
    isTitle: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      open: this.hide
    }
  },
  methods: {
    handleClickEvent() {
      this.$emit('cardTitle')
    }
  }
}
</script>
<style lang="scss" scoped>
.clear {
  clear: both;
}
.card-title {
  width: 100%;
  line-height: 36px;
  background: #eaf3ff;
  display: flex;
  align-items: center;
  margin: 18px auto;
  font-size: 16px;
  font-weight: 500;
  border-left: solid 4px #409eff;
  padding-left: 14px;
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
</style>
