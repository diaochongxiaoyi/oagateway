<template>
  <div class="tr-card-title-p">
    <!-- title -->
    <div class="card-title" :class="{ white: white }" :style="customStyle">
      <div>
        <span>{{ title }}</span>
        <!-- title 的tips 插槽-->
        <slot name="tips" />
      </div>
      <!-- title 其他按钮 插槽-->
      <slot name="otherButton" />
      <span v-if="collapse" class="icon" @click="open = !open">
        {{ open ? '收起' : '展开' }}
        <i v-if="open" class="el-icon-arrow-up" />
        <i v-else class="el-icon-arrow-down" />
      </span>
    </div>
    <!-- content -->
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
    openBtn: {
      type: Boolean,
      default: true
    },
    customStyle: {
      type: [String, Object],
      required: false,
      default: ''
    }
  },
  data() {
    return {
      open: this.openBtn
    }
  },
  watch: {
    openBtn(val) {
      this.open = val
      console.log(val)
    }
  }
}
</script>
<style lang="scss" scoped>
.tr-card-title-p {
  .card-title {
    width: 100%;
    background: mix(#409eff, #fff, 10%);
    display: flex;
    align-items: center;
    margin: 15px 0 15px;
    font-size: 14px;
    min-height: 28px;
    font-weight: bold;
    border-left: solid 4px #409eff;
    padding-left: 14px;
    box-sizing: border-box;
    justify-content: space-between;
    &.white {
      background: rgba($color: #000000, $alpha: 0);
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
  }

  .clear {
    clear: both;
  }
}
</style>
