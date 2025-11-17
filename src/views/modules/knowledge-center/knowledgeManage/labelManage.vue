<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs v-model="activeTab" style="height: 80vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
        <el-input v-model="filterTextAll" placeholder="输入关键字进行过滤" oninput="value=value.replace(/\s+/g, '')"
          ><i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <el-tree
          ref="allTree"
          node-key="id"
          draggable
          class="filter-tree"
          :data="treeData"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          :allow-drop="allowDrop"
          @node-click="checkTree"
          @node-drop="handleNodeDrop"
        >
        </el-tree>
      </el-tabs>
    </div>
    <div class="right">
      <div class="top-title">
        <span class="span-title">标签管理</span>
      </div>
      <div class="padding20" style="display: flex; justify-content: space-between">
        <el-button type="primary" @click="add()">创建下级标签</el-button>
        <div>
          <el-button v-if="parentId != '1'" type="primary" @click="edit()">编辑</el-button>
          <el-button v-if="parentId != '1'" type="primary" @click="del()">删除</el-button>
        </div>
      </div>
      <tr-card-title class="paddinglr20" title="标签基本信息" :collapse="false">
        <tr-block-view
          v-if="parentId != '1'"
          ref="labelInfo"
          :label-width="'100px'"
          :label-position="'right'"
          :span-size="2"
          :data="labelInfo.baseInfo"
          :items="labelInfo.formItems"
        >
        </tr-block-view>
      </tr-card-title>
      <el-dialog :title="type === 'edit' ? '编辑标签' : '新增标签'" :visible.sync="dialogVisit" width="600px" :close-on-click-modal="false">
        <el-form ref="formName" label-position="right" label-width="100px" :rules="rules" :model="form">
          <el-form-item label="标签名称" prop="name">
            <el-input v-model="form.name" style="width: 70%" maxlength="32"></el-input>
          </el-form-item>
          <el-form-item v-show="type === 'edit'" label="标签编码">
            <el-input v-model="form.code" :disabled="true" style="width: 70%" maxlength="32"></el-input>
          </el-form-item>
          <el-form-item v-show="type === 'edit'" label="标签创建时间">
            <el-input v-model="form.createTime" :disabled="true" style="width: 70%" maxlength="32"></el-input>
          </el-form-item>
          <el-form-item label="标签描述">
            <el-input v-model="form.description" maxlength="255" type="textarea" style="width: 70%"></el-input>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="dialogVisit = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">提 交</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>
<config>
    {
        "title": "标签管理",
    }
  </config>
<script>
export default {
  name: 'knowledge-list',
  data() {
    return {
      dialogVisit: false,
      activeTab: 'all',
      parentId: 1,
      form: {},
      type: null,
      rules: {
        name: [{ required: true, message: '请输入标签名称', trigger: 'change' }]
      },
      labelInfo: {
        baseInfo: {},
        formItems: [
          {
            label: '标签名称',
            prop: 'name'
          },
          {
            label: '标签编码',
            prop: 'code'
          },
          {
            label: '标签创建时间',
            prop: 'createTime'
          },
          {
            label: '标签描述',
            prop: 'description'
          }
        ]
      },
      filterTextAll: '',
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name',
        id: 'id'
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    },
    dialogVisit(val) {
      if (val === false) {
        this.form = {}
      }
      this.$nextTick(() => {
        this.$refs.formName.clearValidate()
      })
    }
  },
  mounted() {
    this.getlabelTreeList()
    this.labelGetOneById(1)
  },
  methods: {
    getlabelTreeList() {
      this.$commonGet('knowledge', 'labelTreeList').then(res => {
        if (res.code === 200) {
          this.treeData = res.result
          this.$nextTick(() => {
            this.$refs.allTree.setCurrentKey(this.parentId)
          })
        }
      })
    },
    edit() {
      this.type = 'edit'
      this.$set(this, 'form', this.labelInfo.baseInfo)
      this.dialogVisit = true
    },
    del() {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('knowledge', 'laeblDelete', { id: this.parentId }).then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.getlabelTreeList()
              this.parentId = 1
              this.labelGetOneById(this.parentId)
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    handleClick(tab, event) {
      console.log(tab, event)
    },
    allowDrop(draggingNode, dropNode, type) {
      if (draggingNode.data.level === dropNode.data.level) {
        if (draggingNode.data.parentId === dropNode.data.parentId) {
          return type === 'prev' || type === 'next'
        } else {
          return false
        }
      } else {
        // 不同级进行处理
        return false
      }
    },
    // allowDrag(draggingNode) {
    //   console.log(draggingNode, 1212)
    // },
    add() {
      if (this.parentId === null) {
        this.$message.warning('请先选中左侧标签')
        return
      }
      this.type = 'add'
      this.dialogVisit = true
    },
    submitForm() {
      this.$refs['formName'].validate(valid => {
        if (valid) {
          if (this.type === 'edit') {
            const params = this.labelInfo.baseInfo
            params.name = this.form.name
            params.description = this.form.description
            this.$commonPost('knowledge', 'laeblUpdateById', params).then(res => {
              if (res.code === 200) {
                this.$message.success('修改成功')
                this.dialogVisit = false
                this.labelGetOneById(this.parentId)
                this.getlabelTreeList()
              }
            })
          } else {
            this.form.parentId = this.parentId
            this.$commonPost('knowledge', 'laeblSave', this.form).then(res => {
              if (res.code === 200) {
                this.$message.success('新增成功')
                this.dialogVisit = false
                this.getlabelTreeList()
              }
            })
          }
        }
      })
    },
    handleNodeDrop(draggingNode, dropNode, dropType, ev) {
      console.log(draggingNode, dropNode, dropType, ev, 11111111111)
      const params = {
        beforeId: draggingNode.data.id,
        afterId: dropNode.data.id
      }
      this.$commonPost('knowledge', 'laeblSort', params).then(res => {})
    },
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    checkTree(val) {
      this.parentId = val.id
      this.labelGetOneById(val.id)
    },
    labelGetOneById(val) {
      this.$commonGet('knowledge', 'labelGetOneById', { id: val }).then(res => {
        if (res.code === 200) {
          this.$set(this.labelInfo, 'baseInfo', res.result)
        }
      })
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },

    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  height: 100%;
  overflow: hidden !important;
  display: flex;
  // gap: 20px;
  .actionItem {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 5px;
    &:hover {
      color: #3ba8f9;
      cursor: pointer;
    }
  }
  .left {
    width: 250px;
  }
  .right {
    flex: 1;
    border-top: none;
    border-bottom: none;
  }
  .half {
    width: calc(100vw - 400px - 80px);
  }
  .all {
    width: calc(100vw - 340px);
  }
}
</style>
