<!--
 * @Descripttion: 基础平台职位选择移动端
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-10 17:45:00
-->
<template>
  <div>
    <van-field readonly clickable :value="showContent" :placeholder="placeholder" v-bind="$attrs" @click="handleshowPopup">
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-popup v-model="showPopup" position="bottom" :style="{ height: '100%' }" safe-area-inset-bottom>
      <!-- popup顶部 -->
      <van-nav-bar title="职位选择" left-text="取消" left-arrow @click-left="showPopup = false" />
      <!-- 搜索条件 -->
      <van-search v-model="orgname" placeholder="请输入搜索关键词" @input="handleSearch" />
      <!-- 组织路径 -->
      <van-col ref="breadcrumbContainer" span="24" class="breadcrumb">
        <template v-for="(item, index) in organizationBreadcrumbs">
          <span
            :key="index + '' + item.id"
            class="depart-name"
            :class="{ active: index === organizationBreadcrumbs.length - 1 }"
            @click="loadData(item)"
            >{{ item.snameL2 }}</span
          >
          <span v-if="index < organizationBreadcrumbs.length - 1" :key="'tag-' + index" class="breadcrumb-tag">/</span>
        </template>
      </van-col>

      <div class="list-container">
        <van-collapse v-model="activeNames">
          <!-- 当前组织职位 -->
          <van-collapse-item title="部门职位" name="1">
            <van-col span="24" class="subordinate-container">
              <van-list v-if="positionDataList.length" v-model="loading" :finished="true">
                <van-cell v-for="item in positionDataList" :key="item.id" :title="item.positionName">
                  <template #right-icon>
                    <van-icon
                      class="check-icon"
                      color="#1989fa"
                      :name="isSelect(item) ? 'checked' : 'circle'"
                      @click.stop="() => handleSelect(item)"
                    />
                  </template>
                </van-cell>
              </van-list>
              <van-empty v-else description="当前部门暂无职位" />
            </van-col>
          </van-collapse-item>
          <!-- 下级组织 -->
          <van-collapse-item v-if="organizationDataList.length" title="下级部门" name="2">
            <van-col span="24" class="subordinate-container">
              <van-list v-model="loading" :finished="true">
                <van-cell
                  v-for="item in organizationDataList"
                  :key="item.id + item.hideArrow"
                  :icon="item.hideArrow ? '' : 'arrow'"
                  :title="item.snameL2"
                  is-link
                  @click="loadData(item)"
                >
                </van-cell>
              </van-list>
            </van-col>
          </van-collapse-item>
        </van-collapse>
      </div>

      <van-col span="24" class="user-choice-bottom">
        <span class="bottom-text" @click="handleShowSelectPopup">已选择{{ selects.length }}个职位 <van-icon name="arrow-up" /></span>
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
        <van-cell v-for="item in selects" :key="item.id" :title="item.positionName">
          <template #right-icon>
            <van-button type="danger" size="mini" @click="handleRemoveSelect(item)">移除</van-button>
          </template>
        </van-cell>
      </van-list>
    </van-popup>
  </div>
</template>

<script>
import { organizationRootByOrgType, organizationPageList, positionList, positionListByIds } from './api'
export default {
  name: 'PositionChoiceMobile',
  props: {
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 组织类型  采购组织 procure_organ, 团组织 youth_league_organ, 党组织 party_organ, 工会组织 union_organ, 行政组织 administrative_organ
    organType: {
      type: String,
      // 默认行政组织
      default: 'administrative_organ'
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: false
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
    // 文本模式，只显示描述
    textMode: {
      type: Boolean,
      default: false
    },
    // 指定查询的组织id集合  默认为1是为了新增时查询行政组织的组织树根节点 新的接口根据类型查询组织树不需要默认为1
    idBus: {
      type: Array,
      default: () => []
    },
    placeholder: {
      type: String,
      default: '请选择组织'
    }
  },
  data() {
    return {
      showContent: '',
      showPopup: false,
      showSelectPopup: false,
      organizationBreadcrumbs: [
        {
          snameL2: '全部',
          id: 'all'
        }
      ],
      loading: false,
      organizationDataList: [],
      positionDataList: [],
      orgname: '',
      selects: [],
      activeNames: ['1', '2']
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
  methods: {
    handleshowPopup() {
      if (this.disabled) {
        return
      }
      if (this.textMode) {
        return
      }
      this.showPopup = true
      this.loadData(this.organizationBreadcrumbs[0])
    },
    loadData(node) {
      if (node.id == 'all') {
        // 加载第一级数据
        const params = { pageSize: 1000, organType: this.organType }
        if (this.idBus.length) {
          params.id_bus = this.idBus.join(',')
        }
        organizationRootByOrgType(params).then(res => {
          const organizationDataList = res.result?.records ?? []
          if (organizationDataList.length) {
            this.organizationDataList = organizationDataList

            this.addBreadcrumb(node)
          }
          this.positionDataList = []
        })
      } else {
        // 加载下级部门组织
        const params = { sparentid: node.id, pageSize: 1000, organType: this.organType }
        organizationPageList(params).then(res => {
          const organizationDataList = res.result?.records ?? []
          this.organizationDataList = organizationDataList
          this.addBreadcrumb(node)
        })
        // 加载当前部门职位
        positionList({ pageSize: 1000, organType: this.organType, strId: node.id }).then(res => {
          this.positionDataList = res.result?.records ?? []
        })
      }
    },
    addBreadcrumb(node) {
      const index = this.organizationBreadcrumbs.findIndex(it => it.id == node.id)
      if (index != -1) {
        this.organizationBreadcrumbs = this.organizationBreadcrumbs.slice(0, index + 1)
      } else {
        this.organizationBreadcrumbs.push(node)
      }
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
      const ids = this.selects.map(it => it.id).join(',')
      this.$emit('input', ids)
      if (this.multiple) {
        this.$emit('change', { value: ids, obj: this.selects })
      } else {
        this.$emit('change', { value: ids, obj: this.selects })
      }
      this.showContent = this.selects.map(it => it.positionName).join(',')

      this.showPopup = false
    },
    handleShowSelectPopup() {
      this.showSelectPopup = true
    },
    initContent() {
      const ids = Array.isArray(this.value) ? this.value.join(',') : this.value
      if (!String(this.ids).length) {
        return
      }
      const params = { ids: ids, organType: this.organType }
      positionListByIds(params).then(res => {
        this.selects = res?.result ?? []
        this.showContent = this.selects.map(it => it.positionName).join(',')
      })
    }
  }
}
</script>

<style lang="scss" scoped>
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
  width: 100%;
  overflow: hidden auto;
  .user-list {
    overflow: auto;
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
