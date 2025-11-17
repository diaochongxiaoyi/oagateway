<template>
  <div id="app" class="overdue">
    <keep-alive>
      <router-view v-if="$route.meta.keepAlive" />
    </keep-alive>
    <router-view v-if="!$route.meta.keepAlive" />
  </div>
</template>

<script>
import qkActions from '@/utils/actions'
import Theme from '@/utils/theme'
import { mapActions, mapState } from 'vuex'
export default {
  name: 'App',
  provide() {
    return {
      reload: this.reload
    }
  },
  data() {
    return {
      isCleared: false,
      isRouterAlive: true,
      red: {
        type: 'red',
        color: '#c03639'
      },
      blue: {
        type: 'blue',
        color: '#409EFF'
      },
      dark: {
        type: 'dark',
        color: '#000000'
      },
      default: {
        type: 'dark',
        color: '#409EFF'
      }
    }
  },
  mounted() {
    console.log(this.$route, 11011)
    // 修改主题色
    this.Theme = new Theme(this.default.color, this.default.theme)

    qkActions.onGlobalStateChange((state, prevState) => {
      console.log('trade的app监听到全局状态变化', state, prevState)
      if (this.isGlobalStateChanged('token', state.token)) {
        console.log('token改变', state.token)
        this.$store.commit('changeToken', state.token)
        if (state.token === '') {
          this.$store.commit('removeStorage')
          this.$store.commit('resetState')
        } else {
          this.initMenuAndUserInfo(state.buss_organ_id)
        }
      }
      if (this.isGlobalStateChanged('userId', state.userId)) {
        const obj = {}
        obj.userId = state.userId
        obj.userName = state.userName
        this.$store.commit('changeUserInfo', obj)
      }
      if (this.isGlobalStateChanged('buss_organ_id', state.buss_organ_id)) {
        console.log('buss_organ_id改变')
        this.$store.commit('changeCurBusOrgId', state.buss_organ_id)
      }
      if (this.isGlobalStateChanged('deptId', state.deptId)) {
        this.$store.commit('changeDeptId', state.deptId)
      }
      if (state.showAside !== undefined) {
        this.$store.commit('changeAsideStatue', state.showAside)
      }
      this.$store.commit('changeGlobalStates', state)
    }, true)
  },
  computed: {
    ...mapState({
      loadMenus: state => state.user.buss_organ_id
    })
  },
  watch: {
    loadMenus: {
      handler(val) {
        if (val) {
          this.getNavConfig()
        }
      },
      immediate: true
    }
  },
  methods: {
    ...mapActions('dashboard', ['initLayout']),
    getNavConfig() {
      if (localStorage.getItem('navConfig') === null) {
        const orgParentIds = this.$store.state.user.sysuser.allDeptId[0].orgPathIds
        this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
          if ((res.code = 200 && res.result && res.result.rows)) {
            const code = res.result.rows[0].code
            const param = {
              code: code
            }
            this.initLayout(param)
          }
        })
      }
    },
    reload() {
      this.isRouterAlive = false
      this.$nextTick(() => {
        this.isRouterAlive = true
      })
    },
    initMenuAndUserInfo() {
      this.$store.commit('SET_LOAD_MENU', true)
      this.$store.dispatch('getDictionaryData')
      this.$router.push('/')
    },
    isGlobalStateChanged(key, value) {
      return value !== undefined && this.$store.state.user.globalStates[key] !== value
    },
    toggleClass(element, className) {
      if (!element || !className) {
        return
      }
      element.className = className
    },
    saveState() {
      sessionStorage.setItem('state', JSON.stringify(this.$store.state.user))
    }
  }
}
</script>
<style lang="scss">
@import './assets/css/reload.css';
//[class^='el-icon-'] {
//  line-height: 28px !important;
//}
</style>
