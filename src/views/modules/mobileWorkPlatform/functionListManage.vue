<template>
  <div style="padding: 0">
    <div class="top-title">
      <span class="span-title">功能清单管理</span>
    </div>
    <div style="padding: 20px 20px 0">
      所属组织：
      <el-select v-model="ownerOrganId" @change="changeOwerOrgan">
        <el-option v-for="item in searchFormOps.listTypes.sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId">
        </el-option>
      </el-select>
    </div>
    <div class="padding20">
      <tr-table
        ref="netDesignTable"
        :table="classTableOps"
        :columns="classTableOps.columns"
        :data="classTableOps.data"
        :page-num="classTableOps.pageNum"
        :top-buttons="classTableOps.topButtons"
        :max-height="classTableOps.maxHeight"
        :page-size="classTableOps.pageSize"
        :total="classTableOps.total"
        :row-buttons="classTableOps.rowButtons"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
        @selection-change="selectionItem"
        @row-click="handleRowClick"
      >
      </tr-table>
    </div>
    <el-dialog title="新增/编辑分类" :visible.sync="categoryVisible" width="600px" :close-on-click-modal="false" @closed="closeDialog">
      <el-form ref="formName" label-position="right" label-width="120px" :rules="rules" :model="form">
        <el-form-item label="功能名称" prop="name">
          <el-input v-model="form.name" style="width: 80%" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <accessory-upload
            v-model="form.icon"
            accept=".jpg,.jpeg,.png"
            :tips="false"
            title=""
            :limit="1"
            @updateFileData="setFile"
          ></accessory-upload>
        </el-form-item>
        <el-form-item label="功能分类" prop="categoryId">
          <el-select v-model="form.categoryId" style="width: 80%" @change="changeCategory">
            <el-option v-for="item in classificationList" :key="item.id" :label="item.name" :value="item.id"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="是否启用" prop="state"
          ><el-radio v-model="form.state" label="enable">启用</el-radio>
          <el-radio v-model="form.state" label="disable">停用</el-radio>
        </el-form-item>
        <el-form-item label="对应功能" prop="input1">
          <el-input v-model="form.input1" placeholder="请选择功能" class="cursorPointer" style="width: 80%" readonly @focus="getapp()">
            <i slot="suffix" class="el-icon-search" @click="getapp()"></i>
          </el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input v-model="form.sort" style="width: 80%" maxlength="8" @input="handleSortInput"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="categoryVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
    <el-dialog
      show-close
      :close-on-click-modal="false"
      :title="appDialogOption.appDialogtitle"
      :visible.sync="appDialogOption.appDialogVisible"
      :width="appDialogOption.appDialogWidth"
    >
      <div class="tr-comm-list-tree-table" style="height: 450px">
        <div class="bottom-container">
          <div class="treeBox">
            <!-- 新增：搜索框固定容器 -->
            <div class="tree-header">
              <el-input v-model="systemFilter" clearable placeholder="搜索系统..."></el-input>
            </div>
            <!-- 新增：树的滚动容器 -->
            <div class="tree-scroll">
              <el-tree
                ref="treeRef"
                node-key="id"
                :data="treeData"
                :props="appDialogOption.treeOption.props"
                :show-checkbox="false"
                :highlight-current="true"
                :filter-node-method="filterAppNode"
                @node-click="getLeftAndRightTree"
              >
              </el-tree>
            </div>
          </div>
          <div style="width: 700px; margin-bottom: 50px; overflow-y: auto; height: 390px">
            <div class="tree-header" style="margin-top: 21px">
              <el-input v-model="menuInfoFilter" clearable placeholder="搜索菜单..."></el-input>
            </div>
            <el-tree
              ref="menuTree"
              node-key="id"
              :data="alltreeData"
              show-checkbox
              highlight-current
              check-strictly
              :default-expanded-keys="defaultExpandedKeys"
              :filter-node-method="filterNode"
              :props="{
                key: 'id',
                label: 'name',
                children: 'children',
                disabled: data => {
                  if (data.name !== '所有' && data.menuurl) {
                    return false
                  } else {
                    return true
                  }
                }
              }"
              @check-change="handleNodeClick"
            ></el-tree>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="addApp()">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
{
"title":"功能清单管理"
}
</config>

<script>
import AccessoryUpload from '@/components/AccessoryUpload'
import appdialog from '@/views/modules/mobileWorkPlatform/component/appdialog'

export default {
  name: 'function-list-manage',
  components: { AccessoryUpload },
  mixins: [appdialog],
  data() {
    return {
      menuInfoFilter: '',
      systemFilter: '',
      organIdList: this.$store.state.user.buss_organ_id,
      orgList: null,
      searchFormOps: {
        data: {},
        listTypes: {
          needApprovalFlagList: [
            {
              label: '是',
              value: 1
            },
            {
              label: '否',
              value: 0
            }
          ],
          sysCodeList: []
        }
      },
      classTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '排序',
            prop: 'sort',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '功能名称',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '图标',
            prop: 'icon',
            align: 'center',
            minWidth: '140',
            render: (icon, row) => {
              const _imgUrl = icon && icon[0].filePath
              return <img src={_imgUrl} alt="" style="width: 70px;margin-top: 10px" />
            }
          },
          {
            label: '功能分类',
            prop: 'categoryName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '是否启用',
            prop: 'state',
            align: 'center',
            minWidth: '140',
            render: (text, row) => {
              return text === 'enable' ? <span>{<el-checkbox checked />}</span> : <span>{<el-checkbox checked disabled />}</span>
            }
          },
          {
            label: '所属系统',
            prop: 'sysName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '对应功能',
            prop: 'functionName',
            align: 'center',
            minWidth: '140'
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.categoryVisible = true
              debugger
              this.form = row
              this.form.input1 = row.sysName + '/' + row.functionName
              this.form.menuInfo = {
                id: row.menuId,
                menuurl: row.menuUrl,
                name: row.functionName
              }
              this.form.systemInfo = {
                syscode: row.sysCode,
                id: row.sysId,
                sysname: row.sysName
              }
            }
          },
          {
            name: '删除',
            func: row => {
              this.deleteCategoryItem(row)
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '新建',
            title: '新建',
            type: 'primary',
            func: () => {
              this.categoryVisible = true
              this.form = {
                state: '',
                sort: '',
                name: '',
                systemInfo: {},
                menuInfo: {}
                // 其他默认值
              }
              setTimeout(() => {
                this.$refs['formName'].clearValidate()
              }, 300)
            }
          }
        ],
        rowButtonsConfig: {
          width: 120
        }
      },
      ownerOrganId: '',
      categoryVisible: false,
      form: {
        state: '',
        sort: '',
        name: '',
        systemInfo: {},
        menuInfo: {}
      },
      classificationList: [],
      rules: {
        name: [{ required: true, message: '请输入分类名称', trigger: 'change' }],
        sort: [{ required: true, message: '请输入排序', trigger: 'change' }],
        state: [{ required: true, message: '请选择是否启用', trigger: ['blur', 'change'] }],
        icon: [{ type: 'array', required: true, message: '请上传图标', trigger: ['blur', 'change'] }],
        categoryId: [{ required: true, message: '请选择功能分类', trigger: 'change' }],
        input1: [{ required: true, message: '请选择对应功能', trigger: 'change' }]
      },
      selectItem: []
    }
  },
  computed: {
    treeData() {
      if (this.systemFilter) {
        const _arr = []
        this.appDialogOption.treeOption.treeData.forEach(item => {
          if (item.sysname.includes(this.systemFilter)) {
            _arr.push(item)
          }
        })
        return _arr
      } else {
        return this.appDialogOption.treeOption.treeData
      }
    }
  },
  watch: {
    menuInfoFilter(val) {
      this.$refs.menuTree.filter(val)
    }
  },
  created() {
    this.getListBySysCodeList()
    this.getClassList()
  },
  mounted() {},
  methods: {
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    changeOwerOrgan(data) {
      this.ownerOrganId = data
      this.getList(true)
    },
    getClassList() {
      this.$commonGet('appFunction', 'getAppFunctionList', { pageNum: 1, pageSize: 100 }).then(res => {
        if (res && res.code === 200) {
          this.classificationList = res.result?.rows || []
        }
      })
    },
    setFile(file) {
      this.form.icon = file || []
    },
    changeCategory(data) {
      debugger
      const _categoryInfo = this.classificationList.find(item => data === item.id)
      this.form.categoryName = _categoryInfo.name
    },
    handleRowClick() {},
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['portal'] }).then(res => {
        if (res.code === 200) {
          this.searchFormOps.listTypes.sysCodeList = res.result
          this.ownerOrganId = res.result[0].orgId
          this.getList(true)
        }
      })
    },
    handleSortInput(val) {
      // 只保留数字
      this.form.sort = val.replace(/[^0-9]/g, '')
    },
    closeAppDialog() {
      // 清空弹窗相关缓存和选中状态
      this.appDialogOption.treeOption.treeData = []
      this.alltreeData = []
      this.defaultExpandedKeys = []
      // 清空选中节点
      this.$nextTick(() => {
        if (this.$refs.menuTree) {
          this.$refs.menuTree.setCheckedKeys([])
          this.$refs.menuTree.setCurrentKey('')
        }
      })
      // 不清空form.input1
      if (this.form) {
        this.form.systemInfo = {}
        this.form.menuInfo = {}
        // this.form.input1 = '' // 注释掉这一行
      }
    },
    deleteCategoryItem(row) {
      const param = {}
      param.id = row.id
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('appFunction', 'deleteAppFunctionById', param).then(res => {
          this.$message.success('删除成功')
          this.getList(true)
        })
      })
    },
    closeDialog() {
      this.form = {
        groupCategoryFlag: 0,
        categoryIcon: null
      }
      this.closeAppDialog()
    },
    submitForm() {
      this.$refs['formName'].validate(res => {
        if (res) {
          const param = {
            ...this.form
          }
          debugger
          param.menuId = this.form.menuInfo.id
          param.menuUrl = this.form.menuInfo.menuurl
          param.functionName = this.form.menuInfo.name
          param.sysCode = this.form.systemInfo.syscode
          param.sysId = this.form.systemInfo.id
          param.sysName = this.form.systemInfo.sysname
          param.ownerOrganId = this.ownerOrganId
          const _ownerOrganInfo = this.searchFormOps.listTypes.sysCodeList.find(item => this.ownerOrganId === item.orgId)
          if (_ownerOrganInfo) {
            param.ownerOrganName = _ownerOrganInfo.orgName
          }
          let _api = 'saveFunctionInfo'
          if (this.form.id) {
            _api = 'updateFunctionInfo'
          }
          this.$commonPost('appFunction', _api, param).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.categoryVisible = false
              this.getList()
            }
          })
        }
      })
    },
    handleResetClick() {
      this.searchFormOps.data = {}
      this.classTableOps.pageNum = 1
      this.getList(true)
    },
    handleSearchClick() {
      this.getList()
    },
    handlePageSizeChange(curPageSize) {
      this.classTableOps.pageSize = curPageSize
      this.classTableOps.pageNum = 1
      this.getList()
    },
    setDept(val) {},
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params
      }
      this.$commonGet('appFunction', 'getFunctionList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.classTableOps.data = res.result.rows
            this.classTableOps.total = res.result.total
          } else {
            this.classTableOps.data = []
            this.classTableOps.total = 0
          }
        }
      })
    },
    handlePageNumChange(curPageNum) {
      this.classTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.classTableOps
      // const { categoryName, needApprovalFlag, ownerOrgId } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        ownerOrganId: this.ownerOrganId
      }
    }
  }
}
</script>

<style scoped lang="scss">
.top-title {
  height: 66px;
  width: 100%;
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 10px solid #f1f1f1;
  span {
    padding-left: 25px;
  }
}
.bottom-container {
  display: flex;
  .treeBox {
    margin-top: 10px;
    margin-right: 10px;
    height: 390px;
    overflow: auto;
    padding: 10px;
    width: 250px;
    border: 1px solid #eee;
  }
}
</style>
<style scoped lang="scss">
/* 原有 .treeBox 样式保留，补充下面的新样式 */
.treeBox {
  margin-top: 10px;
  margin-right: 10px;
  height: 390px; /* 原高度不变，作为整个树区域的总高度 */
  overflow: hidden; /* 隐藏内部溢出，避免出现外层滚动条 */
  padding: 10px;
  width: 250px;
  border: 1px solid #eee;
}

/* 搜索框固定容器：吸顶在 .treeBox 顶部 */
.tree-header {
  position: sticky;
  top: 0; /* 距离顶部0距离，固定在头部 */
  z-index: 1; /* 确保搜索框在树节点上方，不被遮挡 */
  background: #fff; /* 背景色覆盖树节点，避免透底 */
  margin-bottom: 8px; /* 和树之间留一点间距 */
}

/* 树的滚动容器：高度 = 总高度 - 搜索框高度 - 间距，只内部滚动 */
.tree-scroll {
  height: calc(100% - 40px); /* 40px 是搜索框+间距的大概高度，可根据实际调整 */
  overflow-y: auto; /* 只显示垂直滚动条，水平滚动隐藏 */
}

/* 可选：优化搜索框样式，让它和树宽度匹配 */
.tree-header .el-input {
  width: 100%;
}
</style>
