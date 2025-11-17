<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2023-10-17 16:32:22
-->
<template>
  <div>
    <preview-net></preview-net>
  </div>
</template>
<config>
{
"title": "网页门户预览",
"hideMenu": true
}
</config>
<script>
import previewNet from '@/designModule/DashboardRun'
import permission from '../../../../../store/modules/permission'
export default {
  name: 'preview',
  components: {
    previewNet
  },
  mounted() {
    this.$store.dispatch('pageSetting/getPageSetting')
  },
  created() {
    this.$store.commit('dashboard/changeLayout', [])
    this.getUserRole()
    // 为打开wps做的配置
    window.sessionStorage.setItem('accessToken', JSON.stringify(this.$store.state.user.token))
    if (!this.$route.query.code && !this.$route.query.id) {
      this.getPortal()
    }
  },
  methods: {
    getUserRole() {
      const params = {
        userId: this.$store.state.user.sysuser.id,
        sysId: this.$store.state.user.systemId,
        orgId: this.$store.state.user.buss_organ_id
      }
      this.$commonGet('auth', 'userrole2', params).then(res => {
        if (res.code === 200) {
          window.sessionStorage.setItem('userRole', JSON.stringify(res.result.records))
          const orgIdListPromises = res.result.records.map(async (item, index) => {
            const resp = await this.$commonGet('auth', 'rolemeper', { id: item.roleId, sysid: this.$store.state.user.systemId })
            if (resp.code === 200) {
              resp.result[0].roleIndex = index
              return resp.result[0]
            }
          })
          Promise.all(orgIdListPromises).then(permission => {
            window.sessionStorage.setItem('userRolePermission', JSON.stringify(permission))
          })
        }
      })
    },
    getPortal() {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonGet('navigation', 'selectablePortal', { pageSize: 100, pageNum: 1, orgParentIds: orgParentIds }).then(res => {
        if ((res.code = 200 && res.result && res.result.rows)) {
          const code = res.result.rows[0].code
          this.$router.push({
            path: '/design-manage/net-design/module/preview',
            query: {
              code
            }
          })
        } else {
          this.$router.push('/404')
        }
      })
    }
  }
}
</script>

<style scoped></style>
