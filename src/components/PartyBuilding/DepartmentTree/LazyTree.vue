<template>
  <div style="width: 100%; position: relative; height: 100%">
    <div style="position: relative">
      <p class="triangle-up"></p>
    </div>
    <div class="treeStyle">
      <el-input v-if="showSearch" v-model="filterText" placeholder="输入关键字进行过滤"> </el-input>
      <el-tree
        ref="lazyNode"
        :data="treeData"
        :props="defaultProps"
        node-key="id"
        :default-expanded-keys="[1]"
        highlight-current
        accordion
        :show-checkbox="checkBoxs"
        :expand-on-click-node="true"
        :check-strictly="strictly"
        style="height: calc(100% - 43px); overflow-y: auto; margin-top: 5px"
        :filter-node-method="filterNode"
        @node-click="handleNodeClick"
        @check="handleCheckChange"
      >
        <span slot-scope="{ node, data }" class="slot-t-node">
          <span v-if="data._level == 1">
            <img class="party-icon" src="./asset/leader-party.png" alt="基层党组织" /> <span>{{ node.label }}</span>
          </span>
          <span v-else>
            <img class="party-icon" src="./asset/base-party.png" alt="基层党组织" /> <span>{{ node.label }}</span>
          </span>
        </span>
      </el-tree>
    </div>
    <!--:filter-node-method="filterNode"-->
    <!--当没有选框的时候，点击三角展开，当有选框的时候点击直接展开-->
    <!--<el-button @click="removeNode">删除</el-button>-->
  </div>
</template>
<script>
export default {
  name: 'LazyTree',
  props: {
    // treeType: '', //可能会有几种不同类型的树调的接口不一样，需要判断来赋值接口回来的数据
    treeListData: {
      //树的数组数据
      type: Array,
      default: null
    },
    defaultProps: {
      type: Object,
      default: () => {
        return {
          children: 'children',
          label: 'name',
          isLeaf: 'isLeaf'
        }
      }
    },
    // perCode: '', //默认选中元素
    checkBox: {
      type: Boolean,
      default: false
    }, //是否显示多选框
    showSearch: {
      type: Boolean,
      default: true
    }, //是否显示过滤框
    url: {
      type: String,
      default: ''
    },
    strictly: {
      type: Boolean,
      default: false
    },
    //向上选人，只能选择大于等于自己层级的党组织
    mode: {
      type: String,
      default: undefined
    }
  },
  data() {
    return {
      treeData: [],
      chooseData: '',
      nodes: '',
      perCode2: [],
      checkBoxs: false,
      parentArr: [],
      filterText: '',
      lazyUrl: '/party/member/getOrgTreeNew'
    }
  },
  watch: {
    url(val) {
      //懒加载的时候如果有传入url就用url否则用默认的
      if (val) {
        this.lazyUrl = val
      }
    },
    //获取树的data
    treeListData(val) {
      console.log(val)
      this.treeData = val
    },
    //如果有默认选中项，这是默认选中的
    perCode(val) {
      this.perCode2 = val
    },
    //是否有复选框
    checkBox(val) {
      this.checkBoxs = val
    },
    //过滤框
    //是否显示搜索框
    showSearch(val) {
      this.showSearch = val
    },
    //检测
    filterText(val) {
      this.$refs.lazyNode.filter(val)
    }
  },
  mounted() {
    this.treeData = this.treeListData
    this.perCode2 = this.perCode
    this.checkBoxs = this.checkBox
    this.lazyUrl = this.url ? this.url : '/party/member/getOrgTreeNew'
  },
  methods: {
    //过滤方法
    filterNode(value, data) {
      if (!value) return true
      return data?.name.indexOf(value) !== -1
    },
    //从外部设置节点选中状态的方法
    setCheckedKeysFromOUt(data, status = false) {
      this.$refs.lazyNode.setCheckedKeys(data, status)
    },
    //节点点击方法
    handleNodeClick(data, node) {
      // console.log('getTreeNode: ', data, node)
      this.nodes = node
      this.chooseData = data
      if (!this.checkBoxs) {
        //当没有选框的时候
        this.$emit('getTreeNode', this.chooseData)
      }
    },
    handleCheckChange(data, node) {
      this.$emit('getCheckTreeNode', data, node)
    }
  }
}
</script>
<style scoped>
.treeStyle {
  width: 100%;
  height: 100%;
  overflow-y: hidden;
  background-color: #fff;
}
.party-icon {
  width: 14px;
  height: 14px;
}
</style>
