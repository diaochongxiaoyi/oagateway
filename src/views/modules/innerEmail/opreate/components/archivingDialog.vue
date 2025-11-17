<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog title="存档" :visible.sync="archivingVisible">
      <div class="dep-choice">
        <div class="dep-choice-title">
          <div>选择部门</div>
          <div>选择文件夹</div>
          <div>选择目录</div>
        </div>
        <div style="margin: 10px 20px">
          <div class="dep-choice-body">
            <div>
              <el-tree
                ref="depTree"
                class="filter-tree"
                :data="archivingData.department"
                :props="archivingData.defaultProps"
                lazy
                accordion
                :load="loadNode"
                node-key="id"
                :default-expanded-keys="[1]"
                :highlight-current="true"
                @node-click="handleNodeClick"
              />
            </div>
            <div style="border-left: solid 1px; border-right: solid 1px">
              <el-tree
                ref="fileTree"
                class="filter-tree"
                :data="archivingData.department"
                :props="archivingData.defaultProps"
                lazy
                accordion
                :load="loadNode"
                node-key="id"
                :default-expanded-keys="[1]"
                :highlight-current="true"
                @node-click="handleNodeClick"
              />
            </div>
            <div>
              <div>姓名:{{ archivingData.currentOrgName }}</div>
            </div>
          </div>
        </div>

        <div class="dep-choice-footer">
          <el-row>
            <el-col :span="3">转入内容：</el-col>
            <el-col :span="4">
              <el-checkbox-group v-model="archivingData.checkList">
                <el-checkbox
                  v-for="(item, index) in archivingData.contents"
                  :key="index"
                  :label="item.name"
                ></el-checkbox> </el-checkbox-group
            ></el-col>
          </el-row>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="archivingVisible = false">关 闭</el-button>
        <el-button type="primary" @click="saveConfirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'ArchivingDialog',
  props: {},
  data() {
    return {
      //存档弹窗
      archivingVisible: false,
      //存档信息
      archivingData: {
        checkList: [],
        contents: [
          {
            name: '事项内容',
            url: '222'
          },
          {
            name: '文件2',
            url: '3333'
          }
        ],
        department: [],
        defaultProps: {
          label: 'snameL2',
          children: 'children'
        },
        currentOrgId: '',
        currentOrgName: ''
      }
    }
  },
  methods: {
    //打开存档
    showDialog() {
      this.archivingVisible = true
    },
    handleClose() {
      this.archivingVisible = false
    },
    loadNode(node, resolve) {
      if (node.level === 0) {
        // id为多个
        const obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    //saveConfirm
    saveConfirm() {
      this.archivingVisible = false
    },
    handleNodeClick(node) {
      this.archivingData.currentOrgId = node.id
      this.archivingData.currentOrgName = node.snameL2
    }
  }
}
</script>
<style lang="scss" scoped>
.dep-choice {
  .dep-choice-title {
    width: 100%;
    height: 30px;
    background-color: #ecf4ff;
    display: flex;
    justify-content: space-around;
    div {
      color: black;
      font-size: 18px;
      font-weight: 500;
      line-height: 30px;
    }
  }
  .dep-choice-body {
    width: 100%;
    height: 350px;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: auto;
    border: solid 1px;
    > div {
      padding: 15px 20px;
      overflow-y: auto;
    }
  }
  .dep-choice-footer {
    padding: 5px 15px;
  }
}
</style>
