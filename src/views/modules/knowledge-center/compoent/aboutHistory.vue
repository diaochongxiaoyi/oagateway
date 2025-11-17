<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-21 10:54:25
-->
<template>
  <div class="container">
    <div class="title">
      <span>相关记录</span>
    </div>
    <el-tabs v-model="activeTab" @tab-click="handleClick">
      <el-tab-pane label="发布权限" name="first"></el-tab-pane>
      <el-tab-pane label="审批记录" name="second"></el-tab-pane>
      <el-tab-pane label="阅读记录" name="third"></el-tab-pane>
      <el-tab-pane label="下载记录" name="fourth"></el-tab-pane>
    </el-tabs>
    <div v-if="activeTab == 'first'" class="authorityLand">
      <!-- 自定义权限 -->
      <el-radio v-model="authorityRadio" label="1" disabled>跟随目录权限</el-radio>
      <div v-show="authorityRadio == '1'" class="content">
        <div>文章所属目录：{{ catalogueAuthority.catalogue }}</div>
        <div>
          人员权限：<el-radio v-model="catalogueAuthority.userAuthority" label="all" disabled>所有人员</el-radio>
          <el-radio v-model="catalogueAuthority.userAuthority" label="some" disabled>部分人员</el-radio>
          <div v-if="catalogueAuthority.userAuthority == 'some'" style="margin: 10px 0">
            <div style="margin: 10px 0; display: flex; align-items: center; gap: 10px">
              指定部门:<span class="someSpan">{{ catalogueAuthority.viewOrgNameList }}</span>
            </div>
            <div style="margin: 10px 0; display: flex; align-items: center; gap: 10px">
              指定人员:<span class="someSpan"> {{ catalogueAuthority.viewUserNameList }}</span>
            </div>
          </div>
        </div>
        <div class="operationControl">
          操作控制：
          <el-checkbox-group v-model="catalogueAuthority.operationControl">
            <el-checkbox label="download" disabled>可下载</el-checkbox>
            <el-checkbox label="share" disabled>可分享</el-checkbox>
            <el-checkbox label="borrow" disabled>可借阅</el-checkbox>
          </el-checkbox-group>
        </div>
        <!-- <div>
          目录借阅权限： <el-radio v-model="catalogueAuthority.catalogueLoanAuthority" label="can" disabled>可借阅</el-radio>
          <el-radio v-model="catalogueAuthority.catalogueLoanAuthority" label="not" disabled>不可借阅</el-radio>
        </div> -->
      </div>
      <!-- 自定义权限 -->
      <el-radio v-model="authorityRadio" label="2" disabled>自定义权限</el-radio>
      <div v-show="authorityRadio == '2'" class="content">
        <div>
          人员权限：<el-radio v-model="customAuthority.userAuthority" label="all" disabled>所有人员</el-radio>
          <el-radio v-model="customAuthority.userAuthority" label="some" disabled>部分人员</el-radio>
          <div v-if="customAuthority.userAuthority == 'some'" style="margin: 10px 0">
            <div style="margin: 10px 0; display: flex; align-items: center; gap: 10px">
              指定部门:<span class="someSpan">{{ customAuthority.viewOrgNameList }}</span>
            </div>
            <div style="margin: 10px 0; display: flex; align-items: center; gap: 10px">
              指定人员:<span class="someSpan"> {{ customAuthority.viewUserNameList }}</span>
            </div>
          </div>
        </div>
        <div class="operationControl">
          操作控制：
          <el-checkbox-group v-model="customAuthority.operationControl">
            <el-checkbox label="download" disabled>可下载</el-checkbox>
            <el-checkbox label="share" disabled>可分享</el-checkbox>
            <el-checkbox label="borrow" disabled>可借阅</el-checkbox>
          </el-checkbox-group>
        </div>
        <!-- <div>
          目录借阅权限： <el-radio v-model="customAuthority.catalogueLoanAuthority" label="can" disabled>可借阅</el-radio>
          <el-radio v-model="customAuthority.catalogueLoanAuthority" label="not" disabled>不可借阅</el-radio>
        </div> -->
      </div>
    </div>
    <div v-if="activeTab !== 'first'">
      <tr-table
        :class="$parent.isCollapse ? 'all' : 'half'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="activeColumns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'about-history',
  props: {
    viewType: {
      require: true,
      default: 'preview',
      type: String
    },
    textData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      activeTab: 'first',
      authorityRadio: '1',
      catalogueAuthority: {
        catalogue: '',
        userAuthority: 'all',
        viewUserNameList: '',
        viewOrgNameList: '',
        operationControl: []
        // catalogueLoanAuthority: 'can'
      },
      customAuthority: {
        operationControl: [],
        // catalogueLoanAuthority: 'can',
        userAuthority: 'all',
        viewUserNameList: '',
        viewOrgNameList: ''
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [
            {
              title: '测试',
              knowState: 0,
              loanState: 0,
              operationAuthority: 1
            },
            {
              title: '测试1',
              knowState: 1,
              loanState: 0,
              operationAuthority: 0
            },
            {
              title: '测试2',
              knowState: 2,
              loanState: 1,
              operationAuthority: 2
            }
          ],
          pageNum: 1,
          pageSize: 10
        },
        columns: [],
        columns1: [
          {
            label: '审批人',
            minWidth: 200,
            align: 'center',
            prop: 'approveUserName'
          },
          {
            label: '审批意见',
            minWidth: 200,
            align: 'center',
            prop: 'approveContent'
          },
          {
            label: '审批时间',
            minWidth: 200,
            align: 'center',
            prop: 'approveTime'
          }
        ],
        columns2: [
          {
            label: '阅读者',
            minWidth: 200,
            align: 'center',
            prop: 'readUserName'
          },
          {
            label: '阅读者部门',
            minWidth: 200,
            align: 'center',
            prop: 'readDeptName'
          },
          {
            label: '阅读时间',
            minWidth: 200,
            align: 'center',
            prop: 'readTime'
          }
        ],
        columns3: [
          {
            label: '操作人',
            minWidth: 200,
            align: 'center',
            prop: 'downloadUserName'
          },
          {
            label: '下载内容',
            minWidth: 200,
            align: 'center',
            prop: 'attachFileName'
          },
          {
            label: '下载时间',
            minWidth: 200,
            align: 'center',
            prop: 'downloadTime'
          }
        ]
      }
    }
  },
  computed: {
    activeColumns() {
      if (this.activeTab === 'second') {
        return this.tableOption.columns1
      } else if (this.activeTab === 'third') {
        return this.tableOption.columns2
      } else if (this.activeTab === 'fourth') {
        return this.tableOption.columns3
      } else {
        return this.tableOption.columns
      }
    }
  },
  watch: {
    activeTab: {
      handler(val) {
        if (this.activeTab !== 'first') {
          this.loadData()
        }
      },
      immediate: true
    },
    textData: {
      handler(val) {
        if (val) {
          this.authorityRadio = val.inheritFlag ? '1' : '2'
          if (this.authorityRadio == '1') {
            this.catalogueAuthority.catalogue = val.catalogyIsnName
            this.catalogueAuthority.userAuthority = val.viewType ? 'some' : 'all'
            this.catalogueAuthority.operationControl = val.operateTypeList
            if (val.viewType) {
              this.catalogueAuthority.viewUserNameList = val.viewUserNameList
              this.catalogueAuthority.viewOrgNameList =
                val.viewOrgNameList && Array.isArray(val.viewOrgNameList) ? val.viewOrgNameList.join(',') : ''
            }
          } else {
            this.customAuthority.userAuthority = val.viewType ? 'some' : 'all'
            this.customAuthority.operationControl = val.operateTypeList
            if (val.viewType) {
              this.customAuthority.viewUserNameList = val.viewUserNameList
              this.customAuthority.viewOrgNameList =
                val.viewOrgNameList && Array.isArray(val.viewOrgNameList) ? val.viewOrgNameList.join(',') : ''
            }
          }
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    handleClick(tab, event) {
      console.log(tab, event)
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
      this.countMaxHeight()
    },
    loadData() {
      let path = null
      if (this.activeTab === 'second') {
        path = 'approveHistoryPageQuery'
      } else if (this.activeTab === 'third') {
        path = 'readPageQuery'
      } else if (this.activeTab === 'fourth') {
        path = 'attachDownloadPageQuery'
      }
      if (!this.textData || !this.textData.code) {
        this.$message.warning('未获取详情code')
        return false
      }
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        knowledgeCode: this.textData.code
      }
      if (path) {
        if (path == 'approveHistoryPageQuery') {
          params.stateList = ['approve', 'not_approve']
          this.$commonPost('knowledge', path, params).then(res => {
            if (res.code == 200) {
              let data = res?.result?.rows ?? []
              if (data && Array.isArray(data) && data.length) data = data.filter(i => i.type === 0)
              this.tableOption.table.data = data
            }
          })
        } else {
          this.$commonGet('knowledge', path, params).then(res => {
            if (res.code == 200) {
              this.tableOption.table.data = res?.result?.rows ?? []
            }
          })
        }
      }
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
  text-align: center;
  margin: 50px 20px;
  position: relative;
  .title {
    display: flex;
    height: 16px;
    &:before {
      content: ''; /* 伪元素必须有内容，即使是空的 */
      display: block; /* 确保伪元素作为块级元素显示 */
      width: 3px; /* 设置伪元素的宽度为2px */
      height: 100%; /* 伪元素的高度为100%，即与元素高度相同 */
      margin-right: 8px; /* 与元素本身保持5px的右间距 */
      background-color: #3ba8f9; /* 伪元素的背景颜色，可以根据需要更改 */
    }
  }
  .authorityLand {
    display: flex;
    flex-direction: column;
    text-align: left;
    .operationControl {
      display: flex;
    }
    .content {
      margin-left: 20px;
      font-size: 14px;
      .someSpan {
        margin-left: 5px;
        color: #c0c4cc;
      }
      & > div {
        margin: 5px 0;
      }
    }
  }
}
</style>
