<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-02 10:24:33
-->
<template>
  <div style="height: 100%">
    <base-design-nav :config="config" :type="type" :menu-list="menuList"></base-design-nav>
  </div>
</template>

<script>
import baseDesignNav from '@/views/modules/navigationManage/modules/navigation-base'
export default {
  name: 'index',
  components: {
    baseDesignNav
  },
  props: {
    // 卡片的属性
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      type: '0',
      menuList: [],
      title: ''
    }
  },
  mounted() {
    this.getInfoById(this.config.navId)
  },
  methods: {
    getInfoById(id) {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonGet('navigation', 'getInfoById', { id, orgParentIds: orgParentIds }).then(res => {
        if (res.code === 200) {
          // if (res.result.menuList) this.menuList = res.result.menuList
          if (res.result.config) {
            const config = JSON.parse(res.result.config)
            this.config.customize = config.customize
          }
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
                console.log('this.menuList', this.menuList)
              }
            }
          })
        }
      })
    }
  }
}
</script>

<style scoped></style>
