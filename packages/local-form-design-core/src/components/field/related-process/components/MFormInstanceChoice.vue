<template>
  <div>
    <van-field readonly clickable :value="showContent" :placeholder="placeholder" v-bind="$attrs" @click="handleshowPopup">
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-popup v-model="showPopup" position="bottom" :style="{ height: '100%' }" safe-area-inset-bottom>
      <!-- popup顶部 -->
      <van-nav-bar title="表单选择" left-text="取消" left-arrow @click-left="showPopup = false" />
      <!-- 搜索条件 -->
      <van-search v-model="orgname" placeholder="请输入搜索表单名称" @input="handleSearch" />
      <!-- 组织路径 -->
      <van-col span="24" class="list-container">
        <van-list v-model="loading" :finished="true" class="user-list">
          <van-cell
            v-for="item in dataList"
            :key="item.id + item.hideArrow"
            class="van-wrapper"
            :icon="item.hideArrow ? '' : 'arrow'"
            :title="item.processInstanceTitle"
            is-link
            @click.native="handleSelect(item)"
          >
            <template #right-icon>
              <div class="icon-wrapper">
                <p class="update-time">{{ item.updateTime }}</p>
                <van-icon
                  class="check-icon"
                  color="#1989fa"
                  :name="isSelect(item) ? 'checked' : 'circle'"
                  @click.stop="() => handleSelect(item)"
                />
              </div>
            </template>
          </van-cell>
        </van-list>
      </van-col>
      <van-col span="24" class="user-choice-bottom">
        <span class="bottom-text" @click="handleShowSelectPopup">已选择{{ selects.length }}个表单<van-icon name="arrow-up" /></span>
        <van-button type="info" native-type="button" class="check-btn" @click="handleConfirm">确定</van-button>
      </van-col>
    </van-popup>
    <!-- 已选列表 -->
    <van-popup v-model="showSelectPopup" position="bottom" :style="{ height: '70%' }">
      <van-col span="24" class="select-pop-header">
        <span class="header-text">已选择列表</span>
        <van-icon name="cross" @click="showSelectPopup = false" />
      </van-col>
      <van-list :finished="true">
        <van-cell v-for="item in selects" :key="item.id" :title="`${item.processInstanceTitle}(${item.updateTime})`">
          <template #right-icon>
            <van-button type="danger" size="mini" @click="handleRemoveSelect(item)">移除</van-button>
          </template>
        </van-cell>
      </van-list>
    </van-popup>
  </div>
</template>

<script>
import workflowApi from '../../../../apis/workflow'
import { trRequestGet } from '@jxcc/tr-plugin-request'
export default {
  name: 'MFormInstanceChoice',
  props: {
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 多选返回是否join操作 不操作返回数组对象
    join: {
      type: Boolean,
      default: false
    },
    // 展示组织名称全路径
    fullName: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    multiple: {
      type: Boolean,
      default: false
    },
    // 文本模式，只显示描述
    textMode: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请选择组织'
    },
    sysId: {
      type: String,
      default: ''
    },
    relatedCode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showContent: '',
      showPopup: false,
      showSelectPopup: false,
      loading: false,
      dataList: [],
      orgname: '',
      selects: []
    }
  },
  watch: {
    value: {
      handler(nVal, oVal) {
        if (nVal) {
          this.initContent()
        }
      },
      immediate: true
    }
  },
  mounted() {
    console.log('asdasdasdasd', this.$attrs)
  },
  methods: {
    handleshowPopup() {
      if (this.disabled) {
        return
      }
      if (this.textMode) {
        return
      }
      this.showPopup = true
      this.loadData()
    },
    loadData() {
      this.loading = true
      const querParams = {
        sysId: this.sysId,
        formCode: this.relatedCode,
        processInstanceState: 'finish',
        // 当前登入人的ID
        processStartUserId: this.$store.state?.user?.userId || ''
      }
      trRequestGet(workflowApi.getFormInstance, querParams).then(res => {
        this.dataList = res.result?.rows ?? []
        this.total = res.result?.total ?? 0
      })
    },
    handleSelect(node) {
      if (this.multiple) {
        const index = this.selects.findIndex(it => it.id == node.id)
        if (index != -1) {
          this.selects.splice(index, index + 1)
        } else {
          this.selects.push(node)
        }
      } else {
        this.selects = [node]
      }
    },
    isSelect(node) {
      const index = this.selects.findIndex(it => it.id == node.id)
      if (index != -1) {
        return true
      } else {
        return false
      }
    },
    handleRemoveSelect(node) {
      const index = this.selects.findIndex(it => it.id == node.id)
      if (index != -1) {
        this.selects.splice(index, index + 1)
      }
    },
    handleSearch(val) {
      console.log('handleSearch', val)
    },
    handleConfirm() {
      const val = this.selects[0] || {}
      this.$emit('result', {
        name: val.processInstanceTitle + ' ' + val.updateTime
      })
      this.showPopup = false
    },
    handleShowSelectPopup() {
      this.showSelectPopup = true
    },
    initContent() {
      this.showContent = this.value
    }
  }
}
</script>

<style lang="scss" scoped>
.van-wrapper {
  display: flex;
  align-items: center;
  box-shadow: rgba(9, 30, 66, 0.25) 0px 1px 1px, rgba(9, 30, 66, 0.13) 0px 0px 1px 1px;
  padding-bottom: 5px;
}
.icon-wrapper {
  display: flex;
  padding: 5px;
  align-items: center;
  .update-time {
    padding-right: 10px;
  }
}
.breadcrumb {
  padding: 5px 20px;
  white-space: nowrap;
  overflow: auto;
  font-size: 14px;

  .depart-name {
    color: #1989fa;

    &.active {
      color: #aaa;
    }
  }

  .breadcrumb-tag {
    padding: 0 5px;
  }
}
.list-container {
  height: calc(100% - 175px);

  .user-list {
    overflow: auto;
    height: 100%;
  }

  .van-pull-refresh {
    height: 100%;
  }
}
.user-choice-bottom {
  position: fixed;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 0.5px solid #ebedf0;
  padding: 5px 20px;

  .bottom-text {
    color: #1989fa;
  }

  .check-btn {
    width: 70px;
    height: 30px;
    color: #fff;
  }
}
.select-pop-header {
  border-bottom: 0.5px solid #ebedf0;
  text-align: center;
  padding: 12px 20px;
  position: relative;
  color: #333;
  font-weight: bold;

  .header-text {
    color: #1989fa;
  }

  .van-icon {
    position: absolute;
    right: 20px;
    font-size: 18px;
  }
}
</style>
