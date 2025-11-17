<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-03-30 14:19:27
-->
<template>
  <tr-login-from :wx-code="redirect" :sys-code="systemCode" :rest-pwd="false" :mobile="false" @success="connect" />
</template>

<script>
import { systemCode } from '@/settings'
import dayjs from 'dayjs'
import TrLoginFrom from '../components/tr-plugin-login'
import { rsaEncrypt, aesEncrypt, get32RandomNum } from '@/utils/security'
export default {
  name: 'login',
  components: { TrLoginFrom },
  data() {
    return {
      systemCode: systemCode,
      redirect: undefined
    }
  },
  watch: {
    '$route.query.code': {
      immediate: true,
      handler(newCode) {
        if (newCode) {
          this.handleCodeChange(newCode)
        } else {
          this.redirect = undefined
        }
      }
    }
  },
  methods: {
    async connect(resp) {
      await this.$store.commit('SET_TOKEN', resp.result.accessToken)
      await this.$commonGet('common', 'getUserInfoForTech').then(async res => {
        // 根据系统code 获取系统id
        const systemList = res.result.sysuserorg.filter(item => item.syscode === this.systemCode)
        this.$store.commit('SET_SYSTEM_ID', systemList?.[0]?.sysid ?? '')
        this.$store.commit('SAVE_USER', res.result)
        this.$store.dispatch('getDictionaryList')
        await this.$store.dispatch('getAllPublicKey')
        // 允许加载菜单
        this.$store.commit('SET_LOAD_MENU', true)
        // this.getUserRole()
        // await this.getUserMenuRoleOrg()
        this.getPortal()
      })
    },
    async connectWX(resp) {
      await this.$store.commit('SET_TOKEN', resp.result.newToken)
      await this.$commonGet('common', 'getUserInfoForTech').then(async res => {
        // 根据系统code 获取系统id
        const systemList = res.result.sysuserorg.filter(item => item.syscode === this.systemCode)
        this.$store.commit('SET_SYSTEM_ID', systemList?.[0]?.sysid ?? '')
        this.$store.commit('SAVE_USER', res.result)
        this.$store.dispatch('getDictionaryList')
        // 允许加载菜单
        this.$store.commit('SET_LOAD_MENU', true)
        // this.getUserRole()

        this.getPortal()
      })
    },
    async getUserMenuRoleOrg() {
      const res = await this.$commonPost('common', 'getUserMenuRoleOrg')
      if (res.code === 200) {
        this.$store.commit('SAVE_USER_MENU_ROLE_ORG', res.result)
        this.$commonGet('common', 'addUserMenuRoleOrg', { orgId: res.result[0].orgId }).then(res => {})
      }
    },
    getPortal() {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0].orgPathIds
      this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
        if (res.code === 200 && res.result && res.result.rows) {
          const code = res.result.rows[0].code
          this.$router.push({
            path: '/design-manage/net-design/module/preview',
            query: {
              code
            }
          })
        }
      })
    },
    connectMD(val) {
      const param = {
        code: this.$route.query.code || this.$store.state.user.weCode
      }
      if (this.$store.state.user.isWeLogin) {
        return
      }
      const aesKey = get32RandomNum()
      const key = rsaEncrypt(aesKey)
      const _data = {
        username: val.userNo,
        // username: '00045938',
        secret: '3a2b4c9f7d5e2f3b4c5a6e7b8d9c0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8',
        timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss')
      }
      const newData = aesEncrypt(aesKey, JSON.stringify(_data))
      this.$commonPost('base', 'securityLogin', {
        aesKeyByRsa: key,
        data: newData,
        sysCode: 'oaGateway'
      }).then(res => {
        if (res.code === 200) {
          // this.getUserRole()
          this.connectWX(res)
        }
      })
    },
    handleCodeChange(code) {
      // 在这里处理 code 变化时的逻辑
      // 例如，可以调用某个方法
      this.redirect = code
      this.$commonGet('base', 'activeBase', { code }).then(res => {
        if (res.code === 200) {
          this.connectMD(res.result)
        }
      })
    }
  }
}
</script>

<style lang="scss">
@import '@jxcc/tr-plugin-login/lib/index.css';
</style>
