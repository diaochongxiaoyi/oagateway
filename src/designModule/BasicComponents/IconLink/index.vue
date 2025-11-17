<!--
 * @description: 跳转
 * @Date: 2022-09-02 09:32:00
 * @Author: xingheng
-->

<template>
  <div class="design-wrap">
    <div
      class="icons-box-wrap"
      :style="{
        'grid-template-columns':
          config.customize.row > 0 ? 'repeat(' + config.customize.row + ', minmax(90px, 1fr))' : 'repeat(auto-fit, minmax(90px, 1fr))'
      }"
    >
      <div v-for="(link, index) in content" :key="index" class="link-chart-item" @click="goToLink(link)">
        <!-- <div class="icon-wrap" :style="{ 'background-color': link.iconColor }"> -->
        <div class="icon-wrap">
          <el-image lazy style="width: 30px; height: 30px" :src="link.icon ? link.icon : ''" fit="fill" draggable="false" />
        </div>
        <el-tooltip placement="bottom" style="margin-left: 10px; cursor: pointer">
          <div slot="content">{{ link.name }}</div>
          <div class="link-name">
            {{ link.name }}
          </div>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script>
import IconSvg from '@/designModule/SvgIcon'
export default {
  // eslint-disable-next-line vue/multi-word-component-names
  name: 'link',
  components: { IconSvg },
  props: {
    config: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      selectablePortalList: [],
      systemInfo: [],
      allMenu: [],
      content: [],
      defaultIcon: require('@/assets/images/defaultIcon.png')
    }
  },
  computed: {
    pageInfo() {
      return this.$store.state.page.pageInfo
    }
  },
  watch: {
    'config.customize.linkList': {
      async handler(newVal) {
        if (this.systemInfo.length || this.selectablePortalList.length || this.allMenu.length) {
          await this.setImageUrl(newVal)
        }
      },
      immediate: false
    }
  },
  async mounted() {
    if (!window.localStorage.getItem('systemInfo') || window.localStorage.getItem('systemInfo') === '[]') {
      await this.getSystemByUserName()
      window.localStorage.setItem('systemInfo', JSON.stringify(this.systemInfo))
    }

    if (!window.localStorage.getItem('selectablePortalList') || window.localStorage.getItem('selectablePortalList') === '[]') {
      await this.selectablePortal()
      window.localStorage.setItem('selectablePortalList', JSON.stringify(this.selectablePortalList))
    }

    if (!window.localStorage.getItem('allMenu') || window.localStorage.getItem('allMenu') === '[]') {
      await this.queryUserAllMenu()
      window.localStorage.setItem('allMenu', JSON.stringify(this.allMenu))
    }
  },
  methods: {
    async queryUserAllMenu() {
      const res = await this.$commonGet('designManage', 'queryUserAllMenu', { groupTypes: 'oaMenu' })
      if (res.code === 200) {
        console.log(res.result, 1911)
        this.allMenu = res.result
      }
    },
    async selectablePortal() {
      const res = await this.$commonGet('navigation', 'selectablePortal', {
        orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
        pageNum: 1,
        pageSize: 1000
      })
      if (res.code === 200) {
        console.log(res.result, 1922)
        this.selectablePortalList = res.result.rows
      }
    },
    async getSystemByUserName() {
      const res = await this.$commonGet('designManage', 'getSystemByUserName', { username: this.username })
      if (res.code === 200) {
        console.log(res.result, 1933)
        this.systemInfo = res.result
      }
    },
    async setImageUrl(val) {
      console.log('val', val)
      const userId = String(this.$store.state.user.sysuser.id)
      const deptPath = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      const deptIds = typeof deptPath === 'string' ? deptPath.split('_').filter(Boolean) : []

      // 权限码集合
      const systemCodes = (this.systemInfo || []).map(item => String(item.id))
      const portalCodes = (this.selectablePortalList || []).map(item => String(item.code))
      const allMenuCodes = (this.allMenu || []).map(item => String(item))

      // 递归过滤
      const deepFilter = async list => {
        const _content = []
        for (let i = 0; i < (list || []).length; i++) {
          const link = list[i]
          const children = link.children ? await deepFilter(link.children) : []

          const ref = link.referenceBiz ? String(link.referenceBiz) : null
          const selfMatch = ref && (systemCodes.includes(ref) || portalCodes.includes(ref) || allMenuCodes.includes(ref))

          let keep = false

          if (link.moduleType === 2) {
            const refUsers = link.referenceUserIds
              ? Array.isArray(link.referenceUserIds)
                ? link.referenceUserIds
                : String(link.referenceUserIds).split(',').filter(Boolean)
              : []
            const refOrgs = link.referenceOrgIds
              ? Array.isArray(link.referenceOrgIds)
                ? link.referenceOrgIds
                : String(link.referenceOrgIds).split(',').filter(Boolean)
              : []

            if (refUsers.length === 0 && refOrgs.length === 0) {
              keep = true
            } else {
              const userMatch = refUsers.includes(userId)
              const orgMatch = deptIds.some(id => refOrgs.includes(id))
              keep = userMatch || orgMatch
            }
          } else {
            keep = selfMatch || children.length > 0
          }

          if (keep) {
            const temp = { ...link, children }
            // 处理 icon
            if (temp.icon && temp.icon !== '17A发送') {
              try {
                const res = await this.$commonGet(
                  'common',
                  'downloadFile',
                  { file: temp.icon },
                  { responseType: 'blob', timeout: 0, hideLoading: true }
                )
                const blob = new Blob([res.data], { type: 'image/jpeg' })
                temp.icon = window.URL.createObjectURL(blob)
              } catch (e) {
                temp.icon = this.defaultIcon
              }
            } else {
              temp.icon = this.defaultIcon
            }
            _content.push(temp)
          } else {
            console.log('❌ 过滤:', ref, link.name)
          }
        }
        return _content
      }

      this.content = await deepFilter(val)
      console.log('🎯 权限过滤+图标处理后 content:', this.content)
    },
    // 由于静态组件没有混入公共函数，所以需要定义一个changeStyle方法，以免报错
    changeStyle() {},
    goToLink(link) {
      if (link.moduleType === 3 && link.referenceBiz) {
        if (link.referenceBiz == 'myselfTemplate') {
          this.$commonGet('designManage', 'getSelfDesignInfo').then(res => {
            if (res.code === 200) {
              if (res.result && res.result.code) {
                const { href } = this.$router.resolve({
                  path: '/design-manage/net-design/module/preview',
                  query: {
                    code: res.result.code
                  }
                })
                window.open(href, link.target)
              } else {
                this.$store.commit('dashboard/resetStoreData')
                const { href } = this.$router.resolve({
                  path: '/design-manage/net-design/module/index?type=self&&terminal=pc'
                })
                window.open(href, link.target)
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
              code: link.referenceBiz
            }
          })
          window.open(href, link.target)
        }
      } else {
        debugger
        if ((link.url ?? '') !== '') {
          if (link.moduleType === 2) {
            let url = link.url
            if (!/^https?:\/\//.test(url)) {
              url = 'https://' + url
            }
            window.open(url, link.target)
          }
          if (link.moduleType === 1) {
            const url = link.url

            window.open(url, link.target)
          } else {
            const { href } = this.$router.resolve({ path: link.url })
            window.open(href, link.target)
          }
        } else {
          this.$message.error('当前跳转链接为空')
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.design-wrap {
  background: #fff;
  width: 100%;
  height: 100%;
  padding: 10px 0;

  .title {
    font-size: 14px;
    color: #333;
    font-weight: bold;
    border-left: 3px solid #007aff;
    padding-left: 10px;
    &:hover {
      cursor: move;
    }
  }
  .icons-box-wrap {
    overflow: auto;
    height: calc(100% - 20px);
    padding: 16px 16px 0;
    display: grid;
    align-items: center;

    .link-chart-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      .icon-wrap {
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        cursor: pointer;

        .icon-svg {
          width: 17px;
          height: 17px;
        }
      }

      .link-name {
        display: inline-block;
        padding: 10px 0;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 120px;
      }
    }
  }
}
</style>
