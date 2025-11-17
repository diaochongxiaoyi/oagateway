<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-06-07 13:38:32
-->
<template>
  <el-dialog
    title="选择职位"
    append-to-body
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    modal-append-to-body
    :width="dialogWidth"
    @before-close="close"
  >
    <div class="tr-position-choice-container">
      <div class="left" style="width: 36%">
        <el-select v-model="currentOrgType">
          <el-option v-for="org in orgTypeList" :key="org.id" :value="org.code" :label="org.value"></el-option>
        </el-select>
        <el-input v-model="organizationfilterText" placeholder="输入关键字进行过滤" />
        <div class="tree-container">
          <el-tree
            ref="orgTree"
            :key="treeKey"
            :data="organizationList"
            :props="{ children: 'children', label: 'snameL2' }"
            lazy
            node-key="id"
            :expand-on-click-node="false"
            :load="loadNode"
            :filter-node-method="filterNode"
            @node-click="handleNodeClick"
          />
        </div>
      </div>
      <div class="mid">
        <div class="header">
          <el-input v-model="leftPositionfilterText" placeholder="输入关键字进行过滤" />
        </div>

        <div class="tree-container">
          <el-tree
            ref="leftPositionTree"
            :key="treeKey"
            show-checkbox
            check-on-click-node
            :data="leftPositionList"
            :filter-node-method="filterNode2"
            :props="{ key: 'id', label: 'positionName', children: 'children' }"
            node-key="id"
            @check="leftCheck"
          >
            <span slot-scope="{ data }">
              <span :title="data.deptName">{{ data.positionName }}</span>
            </span>
          </el-tree>
        </div>
      </div>
      <div class="right">
        <div class="tip">已选</div>
        <div class="tree-container">
          <el-tree
            ref="rightPositionTree"
            :data="rightPositionList"
            :props="{ key: 'id', label: 'positionName', children: 'children' }"
            node-key="id"
          >
            <span slot-scope="{ data }" style="flex: 1; display: flex; align-items: center; justify-content: space-between">
              <span :title="data.deptName">{{ data.positionName }}</span>
              <div style="display: flex; align-items: center; padding: 0 5px">
                <el-button type="text" title="删除" icon="el-icon-delete" @click="() => removeRightPosition(data)" />
              </div>
            </span>
          </el-tree>
        </div>
      </div>
    </div>
    <span slot="footer">
      <el-button @click="close">取 消</el-button>
      <el-button type="primary" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import apis from './api'
import { trRequestCacheGet, trRequestGet } from '@jxcc/tr-plugin-request'
export default {
  name: 'PositionChoiceDialog',
  props: {
    // 是否多选，默认否
    multiple: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '900px'
    },
    // 指定查询的组织id集合 兼容之前的为1的情况
    idBus: {
      type: Array,
      default: () => []
    },
    // 组织类型
    organType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      currentOrgType: 'administrative_organ',
      orgTypeList: [],
      treeKey: this.organType,
      dialogVisible: false,
      // 组织过滤字段
      organizationfilterText: '',
      // 职位过滤字段
      leftPositionfilterText: '',
      // 组织树
      organizationList: [],
      // 职位集合
      leftPositionList: [],
      // 已选职位集合
      rightPositionList: []
    }
  },
  watch: {
    organizationfilterText(val) {
      this.$refs.orgTree.filter(val)
    },
    leftPositionfilterText(val) {
      this.$refs.leftPositionTree.filter(val)
    },
    //通过修改 organizationList/treeKey 数据来触发 el-tree 的重新加载
    organType(val) {
      this.treeKey = val
    },
    currentOrgType(val) {
      if (val) {
        this.treeKey = val
      }
    }
  },
  created() {
    this.fetchOrgTypeList()
  },
  methods: {
    /**
     * @description: 获取组织类型列表
     */
    fetchOrgTypeList() {
      const sysId = this.$store.state.systemId
      const params = { sysId, pageSize: 1000 }
      trRequestCacheGet(apis.systemOrgType, params).then(res => {
        if (res.code === 200) {
          //新政组织默认加载
          this.orgTypeList = res.result ?? []
        }
      })
    },
    // 部门树加载
    loadNode(node, resolve) {
      if (node.level === 0) {
        const params = { id_bus: this.idBus.join(','), pageSize: 1000, organType: this.currentOrgType }
        trRequestCacheGet(apis.organizationRootByOrgType, params).then(res => {
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const params = { sparentid: node.data.id, pageSize: 1000, organType: this.currentOrgType }
        trRequestCacheGet(apis.organizationPageList, params).then(res => {
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    filterNode2(value, data) {
      if (!value) return true
      return data.positionName.indexOf(value) !== -1
    },
    // 职位选中操作
    leftCheck(data, { checkedKeys, checkedNodes }) {
      const checked = checkedKeys.includes(data.id)
      if (checked) {
        if (!this.multiple) {
          this.rightPositionList = []
          this.syncLeftChecks()
        }
        this.rightPositionList.push(data)
      } else {
        this.rightPositionList = this.rightPositionList.filter(item => {
          return item.id !== data.id
        })
      }
    },
    // 删除选中职位
    removeRightPosition(data) {
      this.rightPositionList = this.rightPositionList.filter(item => {
        return item.id !== data.id
      })
      this.syncLeftChecks()
    },
    // 同步部门列表的选中状态
    syncLeftChecks() {
      this.$nextTick(() => {
        this.$refs.leftPositionTree.setCheckedKeys(this.rightPositionList.map(it => it.id))
      })
    },
    handleNodeClick(node) {
      // 获取部门对饮的职位列表
      const params = {
        pageSize: 1000,
        organType: this.organType,
        strId: node.id
      }
      trRequestGet(apis.positionList, params).then(res => {
        this.leftPositionList = res.result?.records ?? []
        this.syncLeftChecks()
      })
    },
    show(ids) {
      // 已选数据回显
      if (ids) {
        const params = Array.isArray(ids) ? ids.join(',') : ids
        if (String(params).length) {
          trRequestCacheGet(apis.positionListByIds, { ids: params }).then(res => {
            this.rightPositionList = res?.result ?? []
          })
        }
      } else {
        this.rightPositionList = []
      }
      this.dialogVisible = true
    },
    close() {
      this.dialogVisible = false
      this.organizationfilterText = ''
      this.leftPositionfilterText = ''
      this.leftPositionList = []
      this.rightPositionList = []
    },
    confirm() {
      this.$emit('success', {
        rightPositionList: this.rightPositionList,
        organType: this.currentOrgType
      })
      this.close()
    }
  }
}
</script>

<style lang="scss"></style>
