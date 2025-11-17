<template>
  <ul class="process__list">
    <li v-for="item in treeData" v-if="getChildrenRowCount(item)" :key="item.id">
      <!-- 流程分类标题，展开，收起 -->
      <!-- <div class="process__title">
        <i
          style="color: gray"
          :class="{
            caret: true,
            'el-icon-caret-right': !item.extended,
            'el-icon-caret-bottom': item.extended
          }"
          @click="() => toggleExtend(item)"
        ></i>
        <span class="process__title caret" @click="() => toggleExtend(item)">{{ item.label }} </span>
      </div> -->
      <card-title-new :title="item.label">
        <!-- 流程具体数据 -->
        <div style="padding: 0.825em 1.1em">
          <el-row v-for="row in getChildrenRowCount(item)" :key="row" :gutter="20" :class="{ nested: !item.extended }">
            <el-col v-for="col in getCurMaxCol(item, row)" :key="col" :span="8" :offset="0">
              <div class="process__wrapper" @click="() => handleProcessClick(item, row, col)">
                <div style="display: flex; align-items: center">
                  <img
                    :src="getCurDataProcessIcon(item, row, col) ? getCurDataProcessIcon(item, row, col) : defaultIcon"
                    style="width: 22px; height: auto; margin-right: 0.5em"
                  />
                  <span class="process__label">{{ getCurDataLabel(item, row, col) }}</span>
                </div>
                <i style="font-size: 1.4em" :class="getCurDataStarClass(item, row, col)" @click.stop="toggleStar(item, row, col)"></i>
              </div>
            </el-col>
          </el-row>
        </div>

        <div
          v-if="item.extended && item.children && item.children.length > 15"
          class="showMoreWord"
          @click="item.showMore = !item.showMore"
        >
          {{ item.showMore ? '展示更多' : '收起' }}
        </div>
      </card-title-new>
    </li>
  </ul>
</template>
<script>
const API_MODULE = 'workflow-instance'
import { URL } from '../constant.js'
import CardTitleNew from '@/components/CardTitleNew.vue'
const ROW_COUNT = 3
export default {
  name: 'ProcessList',
  components: { CardTitleNew },
  props: {
    treeData: {
      type: Array,
      default: () => []
    },
    type: {
      type: String,
      default: 'all'
    }
  },
  data() {
    return {
      defaultIcon: require('../../../../icons/process_icon.png')
    }
  },
  mounted() {
    this.$nextTick(() => {
      console.log(this.treeData)
    })
  },
  methods: {
    /**
     * @description 获取总共需要多少行
     * */
    getChildrenRowCount(item) {
      if (!item.showMore) {
        const len = (item.children && item.children.length) || 0
        return len ? Math.ceil(len / ROW_COUNT) : 0
      } else {
        const len = 15
        return len ? Math.ceil(len / ROW_COUNT) : 0
      }
    },
    /**
     * @description 获取当前的数据
     */
    getCurrentData(item, row, col) {
      const targetIndex = (row - 1) * ROW_COUNT + col - 1
      const curData = item.children[targetIndex]
      return curData
    },
    /**
     * @description 获取当前行的列数
     * */
    getCurMaxCol(item, row) {
      const total = (item.children && item.children.length) || 0
      const remain = total - (row - 1) * ROW_COUNT
      return remain > ROW_COUNT ? ROW_COUNT : remain
    },
    getCurDataStarClass(item, row, col) {
      if (this.type === 'favorites') {
        return 'el-icon-star-on yellow'
      }
      const curData = this.getCurrentData(item, row, col)
      const res = `el-icon-star-${curData?.isStar ? 'on yellow' : 'off'} my-star`
      return res
    },
    /**
     * @description 收藏和取消收藏
     */
    async toggleStar(item, row, col) {
      const curData = this.getCurrentData(item, row, col)
      debugger
      if (curData) {
        const isStar = curData.isStar
        // 常用流程就只有取消收藏
        if (this.type === 'favorites') {
          await this.doCancelCollect(curData.processId)
          this.$emit('update')
        } else {
          isStar ? await this.doCancelCollect(curData.processId) : await this.doCollect(curData)
          this.$emit('update')
        }
      }
    },
    /**
     * @description 收藏
     */
    async doCollect(data) {
      const resp = await this.$commonPost(API_MODULE, 'postCollect', { ...data }).catch(console.log)
      if (resp && resp.code === 200) {
        this.$message.success('收藏成功！收藏的流程显示在【常用流程】页签中')
      }
    },
    /**
     * @description 取消收藏
     */
    async doCancelCollect(processId) {
      const formData = new FormData()
      formData.append('processId', processId)
      const resp = await this.$commonPost(API_MODULE, 'deleteCancelCollectById', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }).catch(console.log)
      if (resp && resp.code === 200) {
        this.$message.success('已取消收藏!')
      }
    },
    getCurDataLabel(item, row, col) {
      return this.getCurrentData(item, row, col)?.label || ''
    },
    getCurDataProcessIcon(item, row, col) {
      return this.getCurrentData(item, row, col)?.processIcon || ''
    },
    toggleExtend(item) {
      item.extended = !item.extended
    },
    /**
     * @description 点击流程,进入发起页
     */
    async handleProcessClick(item, row, col) {
      const curData = this.getCurrentData(item, row, col)
      let id = ''
      if (this.type === 'all') {
        id = curData.id
      } else {
        console.log('curData = ', curData)
        id = await this.fetchProcessId(curData.processKey)
      }
      if (id) {
        const path = `${URL.starWorkflowURL.url}?id=${id}`
        this.$router.push({ path })
      }
    },
    /**
     *@description 获取当前点击的流程实例id
     * */
    async fetchProcessId(processKey) {
      const resp = await this.$commonGet(API_MODULE, 'getProcessInfoByProcessKey', { processKey }).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      }
    }
  }
}
</script>
<style scoped lang="scss">
.process__wrapper {
  width: 100%;
  display: flex;
  height: 50px;
  justify-content: space-between;
  align-items: center;
  padding: 0.825em 1.1em 0.825em 1.1em;
  border-radius: 5px;
  border: 1px solid #ffffff;
  background-color: #ffffff;
  cursor: pointer;
  line-height: 1.3em;
  .process__label {
    font-size: 0.875em;
  }
}

.process__wrapper:hover {
  border: 1px solid rgba(24, 144, 255, 0.14);
  background-color: rgba(24, 144, 255, 0.05);
  box-sizing: border-box;
  .my-star {
    display: inline-block;
  }
}

.no__text {
  font-size: 0.8em;
  font-weight: normal;
  padding-top: 0.5em;
  padding-bottom: 0.5em;
}
.process__list {
  padding-top: 1em;
  li {
    padding-bottom: 1em;
    .showMoreWord {
      color: #0094ff;
      border-top: 1px solid #f1f1f1;
      padding: 18px 0;
      font-size: 16px;
      text-align: center;
      cursor: pointer;
    }
  }
}

li .process__title {
  color: #409eff;
  padding-bottom: 10px;
}

.log_border {
  border-bottom: 1px solid red;
}
.yellow {
  color: #ff9900;
}

/* 设置默认样式 */
ul,
li {
  list-style-type: none;
  margin: 0;
  padding: 0;
}

/* 隐藏嵌套的列表项 */
.nested {
  display: none;
}

/* 设置三角形图标的样式 */
.caret {
  cursor: pointer;
  user-select: none;
}

.my-star {
  display: none;
}
</style>
