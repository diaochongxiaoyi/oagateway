<template>
  <!--行政组织结构树-->
  <div class="chooseOrg">
    <el-popover ref="popover2" placement="bottom-start" trigger="click" visible-arrow="true" popper-class="org-popoverClass">
      <div style="min-width: 400px; height: 100%; overflow-y: hidden">
        <lazy-tree
          ref="lazyTree"
          :show-tree="true"
          :show-search="true"
          :per-code="[]"
          :check-box="checkboxs"
          :tree-list-data="treeData"
          :strictly="strictly"
          @showTreeAction="treeStatusChange"
          @getTreeNode="treeChange"
          @getCheckTreeNode="treeCheckChange"
        >
        </lazy-tree>
      </div>
    </el-popover>
    <el-button v-popover:popover2 class="btn-zteer">
      <span class="line"></span>
      <span class="line"></span>
      <span class="line"></span>
    </el-button>
    <el-tooltip class="item" effect="dark" :content="ztreeOrgName" placement="top-start">
      <span class="orgName"> {{ ztreeOrgName }}</span>
    </el-tooltip>
    <!-- <span class="orgName"> {{ ztreeOrgName }}</span> -->
  </div>
</template>
<script>
import lazyTree from './LazyTree.vue'
export default {
  name: 'Index',
  components: {
    lazyTree
  },
  props: {
    immediate: {
      type: Boolean,
      default: false
    },
    checkboxs: {
      type: Boolean,
      default: false
    },
    defaultData: {
      type: Object,
      default: null
    },
    strictly: {
      type: Boolean,
      default: false
    },
    orgId: {
      type: String,
      default: ''
    },
    orgUrl: {
      type: String,
      default: 'getPartyTree'
    },
    params: {
      type: Object,
      default: () => {}
    },
    /**
     * 判断是否展示集团本部 以及默认选中 规则如下
     * 江铜集团组织下 默认选中集团本部
     * 其他组织下    默认选中当前组织
     */
    showTopOrg: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      ztreeOrgName: '',
      ztreeOrgId: '',
      ztreeOrgIds: null,
      beSet: false, //是否被设置了id和name
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name'
      }
    }
  },
  watch: {
    //defaultData已经被改出问题了，后面的不要再用了，传orgId
    defaultData(val) {
      if (val) {
        this.setCheckedKeys(val)
      }
    },
    orgId: {
      handler() {
        this.orgTree()
      }
    }
  },
  mounted() {
    this.orgTree()
  },
  methods: {
    //===============党组织结构树===============
    orgTree() {
      //不应传defaultData来修改默认值，建议传orgId
      // const params = { orgId: 117 } //暂时由前端传id，后端完成根据账号获取信息之后就删除掉
      this.$commonGet('common', 'getDepartmentTree', {
        organType: 'administrative_organ',
        sysId: this.$store.state.user.systemId
      }).then(res => {
        // const fullTree = this.treeDataTranslate(res.result)
        let treeData = res.result
        const { orgName } = this.$store.state.user.patryOrgInfo
        if (orgName != '江铜集团') {
          treeData = [
            {
              ...res.result[0],
              children: res.result[0].children.filter(d => d.name == orgName || (this.showTopOrg && d.name == '集团本部'))
            }
          ]
        }
        this.treeData = treeData

        this.beSet ? '' : (this.ztreeOrgName = res.result[0].name)
        if (this.immediate && !this.defaultData) {
          this.treeChange()
          this.treeCheckChange()
        }
      })
    },
    // 树形数据转化 （封装公共方法 我这是在vue里写的）
    // data 原数组, id 子id, pid 父id
    treeDataTranslate(data, id = 'id', pid = 'pid') {
      const res = []
      const temp = {}
      for (let i = 0; i < data.length; i++) {
        temp[data[i][id]] = data[i]
      }
      for (let k = 0; k < data.length; k++) {
        if (temp[data[k][pid]] && data[[k][id]] !== data[k][pid]) {
          if (!temp[data[k][pid]]['children']) {
            temp[data[k][pid]]['children'] = []
          }
          if (!temp[data[k][pid]]['_level']) {
            temp[data[k][pid]]['_level'] = 1
          }
          data[k]['_level'] = temp[data[k][pid]]._level + 1
          temp[data[k][pid]]['children'].push(data[k])
        } else {
          res.push(data[k])
        }
      }
      return res
    },
    setChooseParty(partyName, partyId) {
      this.beSet = true
      this.ztreeOrgName = partyName
      if (typeof partyId === 'string') {
        this.ztreeOrgId = partyId
      } else {
        this.ztreeOrgIds = partyId
      }
    },
    treeStatusChange() {
      console.log('treeStatusChange')
    },
    getDefaultKey() {
      const { orgName } = this.$store.state.user.patryOrgInfo
      const treeData = this.treeData
      let orgData = {}
      console.log(this.$store.state.user, 999)
      if (this.showTopOrg) {
        // 选中
        if (orgName == '江铜集团') {
          orgData = treeData[0].children.find(d => d.name == '集团本部')
        } else {
          orgData = treeData[0].children.find(d => d.name == orgName)
        }
      } else {
        orgData = treeData[0]
      }
      return orgData
    },
    treeChange(data, type = null) {
      let params = {}
      const orgData = data || this.getDefaultKey()
      if (this.showTopOrg && !orgData) {
        this.$message.error('组织异常,请切换行政组织在查询')
        return
      }
      // TODO tree中不包含当前组织会导致界面报错
      const { name, meta } = orgData
      console.log(orgData, 'change')
      this.ztreeOrgName = name
      this.ztreeOrgId = meta.orgId
      const id = meta.orgId
      params = {
        name,
        id,
        code: meta.organCode
      }
      type != 'reset' ? this.$emit('nodeChange', params) : ''
    },
    treeCheckChange(data, node) {
      const orgData = data || this.getDefaultKey()
      const { name, meta } = orgData
      this.ztreeOrgName = name
      this.ztreeOrgId = meta.orgId
      const id = meta.orgId
      const params = {
        name,
        id,
        code: meta.organCode
      }
      this.$refs.lazyTree.setCheckedKeysFromOUt(!node ? [id] : node.checkedKeys)
      if (!node) {
        this.$emit('nodeCheckChange', [id], { checkedKeys: [id], checkedNodes: [orgData] })
      } else {
        this.ztreeOrgName = node.checkedNodes.map(item => item.name).join('，')
        this.ztreeOrgIds = node.checkedKeys
        this.$emit('nodeCheckChange', this.ztreeOrgIds, node)
      }
    },
    //重置
    reset() {
      let data = {}
      if (this.defaultData) {
        data = this.defaultData
        this.setCheckedKeys('reset', this.defaultData)
      } else {
        data = this.treeData[0]
        if (this.immediate) {
          this.setCheckedKeys('reset')
        }
      }
      return data
    },
    //设置选择key
    setCheckedKeys(type, data = null) {
      if (!data) {
        this.$refs.lazyTree.$refs.lazyNode.setCheckedKeys([])
        const orgData = this.getDefaultKey()
        const { name, meta } = orgData
        const id = meta.orgId
        this.ztreeOrgName = name
        this.ztreeOrgId = id
        const params = {
          name,
          id,
          code: meta.organCode
        }
        this.$emit('nodeChange', params)
        return
      }
      const { self, label } = data || {}
      this.ztreeOrgId = self || this.treeData[0].self
      this.ztreeOrgIds = [self]
      this.ztreeOrgName = label
      this.$refs.lazyTree.$refs.lazyNode.setCheckedKeys([self])
      this.treeChange(data, type)
    }
  }
}
</script>
<style lang="scss" scoped>
.chooseOrg {
  position: relative;
  max-height: 60%;
  font-size: 14px;
  height: 28px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  .btn-zteer {
    width: 22px;
    height: 18px;
    display: inline-block;
    border: 1px solid #e4e4e4;
    border-radius: 4px;
    padding: 3px 0;
    .line {
      width: 12px;
      height: 2px;
      background: #c00;
      display: block;
      margin: 0 auto 2px;
      border: none;
    }
  }
  .orgName {
    color: #c00;
  }
}
</style>
<style lang="scss">
.el-popover.org-popoverClass {
  height: 60%;
  .el-tree-node__content {
    height: 36px;
    line-height: 36px;
    color: #000;
  }
}
</style>
