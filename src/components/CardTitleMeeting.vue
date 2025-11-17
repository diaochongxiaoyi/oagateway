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
        <span style="cursor: pointer" @click="handleClickEvent()">
          <div class="description">
            <span class="description-item">会议室: {{ meetingroomName }}</span>
            <span class="description-item">所属组织: {{ orgName }}</span>
            <span class="description-item">建议人数: {{ number }}</span>
          </div>
          <div class="description">
            <span class="description-item1">介绍: {{ introduce }}</span>
          </div>
        </span>
        <slot name="card-title-div"></slot>
      </div>
      <span v-if="collapse" :class="{ icon: true, icon__title: isTitle }" @click="open = !open">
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
  name: 'CardTitleMeeting',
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
    },
    meetingroomName: {
      type: String,
      default: ''
    },
    orgName: {
      type: String,
      default: ''
    },
    number: {
      type: Number,
      default: null
    },
    introduce: {
      type: String,
      default: ''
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
.description {
  width: 100%;
  display: flex;
  margin-left: 30px;
  .description-item {
    width: 330px;
    font-size: 16px;
  }
  .description-item1 {
    font-size: 16px;
  }
}
.clear {
  clear: both;
}
.card {
  padding: 0 30px;
}
.card-title {
  width: 100%;
  line-height: 48px;
  background: #eaf3ff;
  display: flex;
  align-items: center;
  margin: 18px auto;
  font-size: 16px;
  font-weight: 500;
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
