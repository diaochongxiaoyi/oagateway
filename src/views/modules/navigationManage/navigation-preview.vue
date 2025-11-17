<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 15:00:37
-->
<template>
  <card-title :title="title">
    <navigation-base
      :config="config"
      :type="type"
      :menu-list="menuList"
      :style="{
        height:
          (type || String(type) == 0) && config.customize.height
            ? config.customize.height[Number(type)] + 'px'
            : type == 3
            ? '180px'
            : '180px'
      }"
    ></navigation-base>
    <el-container v-if="type === '3'" :style="leftContainerCss" :class="{ leftContainer: type == 3 && config.customize.height }">
      <left-menu
        :style="{ position: 'static', backgroundColor: config.customize.menuColor }"
        class="my-sidebar-container"
        :is-collapse="!config.customize.showAside"
        :menu-list="menuList"
        :background-color="config.customize.menuColor"
        :text-color="config.customize.textColor"
        :active-text-color="config.customize.activeTextColor"
        :first-menu-color="config.customize.firstMenuColor"
        :first-menu-color-select="config.customize.firstMenuColorSelect"
        :second-menu-color="config.customize.secondMenuColor"
        :second-menu-color-select="config.customize.secondMenuColorSelect"
      />
    </el-container>
  </card-title>
</template>
<config>
  {
      "title": "导航设计",
      "hideMenu": true
  }
</config>
<script>
import NavigationBase from './modules/navigation-base'
import CardTitle from '@/components/CardTitle'
import leftMenu from './modules/leftMenu'
export default {
  name: 'navigation-preview',
  components: {
    NavigationBase,
    CardTitle,
    leftMenu
  },
  data() {
    return {
      type: '0',
      config: {
        customize: {
          backgroundColor: '#1a4350',
          backgroundType: 'color',
          backgroundImage: [],
          height: [100, 100, 100, 200],
          showAside: true,
          logo: [],
          title: {
            text: '显示名称',
            fontSize: '24',
            fontWeight: '600',
            color: '#fff'
          },
          welcome: {
            text: '欢迎欢迎',
            fontSize: '12',
            fontWeight: '600',
            color: '#fff'
          }
        }
      },
      menuList: [],
      title: ''
    }
  },
  computed: {
    leftContainerCss() {
      return {
        '--height':
          (this.type || String(this.type) == 0) && this.config.customize.height
            ? this.config.customize.height[Number(this.type)] + 'px'
            : this.type == 3
            ? '180px'
            : '180px'
      }
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.id = this.$route.query.id
      this.title = this.$route.query.title
      // 获取数据
      this.getInfoById(this.id)
    }
  },
  methods: {
    getInfoById(id) {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonGet('navigation', 'getInfoById', { id: id, orgParentIds: orgParentIds }).then(res => {
        if (res.code === 200) {
          // if (res.result.menuList) this.menuList = res.result.menuList
          if (res.result.config) this.config = JSON.parse(res.result.config)
          this.type = String(res.result.type)
          this.$commonGet('navigation', 'navDrapList', { navId: id }).then(res => {
            if (res.code === 200) {
              if (res.result) {
                let list = []
                res.result.forEach(val => {
                  list = [...list, ...val.list]
                })
                list.forEach((val, index) => {
                  val.sortNum = String(index)
                  // val.state = String(val.isCheck) || '1'
                  val.children.forEach(val2 => {
                    val2.sortNum = String(val2.weight)
                    // val2.state = String(val2.isCheck) || '1'
                    val2.linkUrl = val2.referenceUrl
                  })
                })
                this.menuList = list
              }
            }
          })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.leftContainer {
  height: calc(100vh - var(--height) - 72px);
  width: 100%;
}
</style>
