<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-11 16:28:52
-->
<template>
  <div>
    <!-- menu -->
    <el-menu-item
      v-if="item.children === undefined || item.children === null || item.children.length === 0"
      v-show="item.isCheck == '1'"
      :index="item.sortNum"
      @click="changePage(item)"
      ><el-image v-if="icon && icon !== ''" style="width: 25px; height: 25px" :src="icon ? icon : ''" fit="fill" draggable="false" />
      <span :style="{ marginLeft: icon && icon !== '' ? '5px' : '30px' }">{{ item.name }}</span>
    </el-menu-item>

    <!-- subMenu -->
    <el-submenu v-else v-show="item.isCheck == '1'" :index="item.sortNum">
      <template slot="title">
        <el-image v-if="icon && icon !== ''" style="width: 25px; height: 25px" :src="icon ? icon : ''" fit="fill" draggable="false" />
        <span :style="{ marginLeft: icon && icon !== '' ? '5px' : '30px' }">{{ item.name }}</span>
      </template>

      <el-menu-item
        v-for="child in item.children"
        v-show="child.isCheck == '1'"
        :key="child.sortNum"
        :index="child.sortNum"
        @click="changePage(child)"
        ><span :style="{ marginLeft: '30px' }">{{ child.name }}</span>
      </el-menu-item>
    </el-submenu>
  </div>
</template>

<script>
import menuItem from '../menuBase/menu-item'

export default {
  name: 'menu-group',
  components: { menuItem },
  props: {
    // route object
    item: {
      type: Object,
      required: true
    },
    // 未用
    isNest: {
      type: Boolean,
      default: false
    }
  },
  data() {
    // TODO: refactor with render function
    this.onlyOneChild = null
    return {
      icon: ''
    }
  },
  watch: {
    'item.icon': {
      handler(newVal) {
        this.setImageUrl(newVal)
      },
      immediate: true
    }
  },
  methods: {
    async setImageUrl(val) {
      if (val && val !== '') {
        const res = await this.$commonGet('common', 'downloadFile', { file: val }, { responseType: 'blob', timeout: 0, hideLoading: true })
        //
        const blob = new Blob([res.data], { type: 'image/jpeg' })
        this.icon = window.URL.createObjectURL(blob)
      } else {
        this.icon = ''
      }
    },
    changePage(item) {
      if (item.type !== 0) {
        console.log('menitem', item)
        if (item.moduleType === 3 && item.referenceBiz) {
          if (item.referenceBiz == 'myselfTemplate') {
            this.$commonGet('designManage', 'getSelfDesignInfo').then(res => {
              if (res.code === 200) {
                if (res.result && res.result.code) {
                  const { href } = this.$router.resolve({
                    path: '/design-manage/net-design/module/preview',
                    query: {
                      code: res.result.code
                    }
                  })
                  window.open(href, '_blank')
                } else {
                  this.$store.commit('dashboard/resetStoreData')
                  this.$router.push({
                    path: '/design-manage/net-design/module/index?type=self&&terminal=pc'
                  })
                }
              } else {
                this.$message.warning('获取个人门户失败')
                return
              }
            })
          } else {
            const { href } = this.$router.resolve({
              path: '/design-manage/net-design/module/preview',
              query: {
                code: item.referenceBiz
              }
            })
            window.open(href, '_blank')
          }
        } else {
          window.open(item.linkUrl, '_blank')
        }
      }
    },
    // 未用
    hasOneShowingChild(children = [], parent) {
      const showingChildren = children.filter(item => {
        if (item.isCheck) {
          return false
        } else {
          // Temp set(如果只有一个显示子元素，则使用)
          // console.log(99922, item)
          this.onlyOneChild = item
          return true
        }
      })
      // 当只有一个子路由器时如果在父路由上添加的meta存在时，显示父路由下的子路由器
      if (showingChildren.length === 1 && !parent.meta) {
        return true
      }

      // 如果没有要显示的子路由器，则显示父路由器
      if (showingChildren.length === 0) {
        this.onlyOneChild = { ...parent, path: '', noShowingChildren: true }
        return true
      }
      // console.log('onlyOneChild', this.onlyOneChild)
      return false
    },
    //
    resolvePath(item) {
      return item.linkUrl
    }
  }
}
</script>
<style lang="scss"></style>
