<template>
  <div style="padding: 0">
    <div class="top-title">
      <span class="span-title">公告管理</span>
    </div>
    <div class="padding20">
      <tr-search-form
        :form-items="searchFormOps.formItems"
        :list-types="searchFormOps.listTypes"
        :data="searchFormOps.data"
        @reset="handleResetClick"
        @search="handleSearchClick"
      />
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
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="form.categoryName" style="width: 80%" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="分类排序" prop="categorySort">
          <el-input v-model="form.categorySort" oninput="value=value.replace(/[^0-9]/g,'')" style="width: 80%" maxlength="8"></el-input>
        </el-form-item>
        <el-form-item label="是否审核" prop="needApprovalFlag">
          <el-radio-group v-model="form.needApprovalFlag">
            <el-radio :label="1">是</el-radio>
            <el-radio :label="0">否</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属组织" prop="ownerOrgId">
          <el-select v-model="form.ownerOrgId" placeholder="请选择" @change="handleOrgChange">
            <el-option v-for="item in searchFormOps.listTypes.sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId">
            </el-option> </el-select
        ></el-form-item>
        <el-form-item label="公告发布人" prop="visibleUserIdList">
          <gateway-user-choice
            v-model="form.visibleUserIdList"
            :back-string="false"
            style="width: 80%"
            :org-id="1"
            title="选择人员"
            multiple
          >
          </gateway-user-choice>
          <gateway-organ-choice
            v-model="form.visibleOrgIdList"
            title="选择部门"
            multiple
            :back-string="false"
            style="width: 80%"
            @selectData="setDept"
          ></gateway-organ-choice>
        </el-form-item>
        <el-form-item v-if="categoryVisible" label="图标" prop="categoryIcon">
          <icon-picker v-model="form.categoryIcon" />
        </el-form-item>
        <el-form-item label="图标颜色">
          <color-picker
            v-model="form.categoryColor"
            :placeholder="form.categoryColor ? '' : '请选择图标颜色'"
            :predefine-colors="predefineColors"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="categoryVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<config>
{
"title": "分类管理"
}
</config>
<script>
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import { getDictionaryListFromType } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'

export default {
  name: 'index',
  components: { GatewayOrganChoice, IconPicker, GatewayUserChoice, AccessoryUpload },
  data() {
    return {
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
        },
        formItems: [
          {
            label: '分类名称：',
            prop: 'categoryName',
            bind: {
              placeholder: '请输入分类名称',
              clearable: true
            }
          },
          {
            label: '是否审核：',
            prop: 'needApprovalFlag',
            type: 'select',
            listTypeName: 'needApprovalFlagList',
            bind: {
              placeholder: '是否审核',
              clearable: true
            }
          },
          {
            label: '所属组织：',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          }
        ]
      },
      classTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '公告分类名称',
            prop: 'categoryName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '分类排序',
            prop: 'categorySort',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '是否需要审核',
            prop: 'needApprovalFlag',
            align: 'center',
            minWidth: '140',
            render: (needApprovalFlag, params) => {
              return <span>{needApprovalFlag === 0 ? '否' : '是'}</span>
            }
          },
          {
            label: '所属组织',
            prop: 'ownerOrgName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '创建时间',
            prop: 'createTime',
            align: 'center',
            minWidth: '140'
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.categoryVisible = true

              row.visibleOrgIdList = row.visibleOrgIdList && row.visibleOrgIdList.toString()
              row.visibleUserIdList = row.visibleUserIdList && row.visibleUserIdList.toString()
              this.form = JSON.parse(JSON.stringify(row))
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
                groupCategoryFlag: 0,
                visibleUserIdList: [],
                visibleOrgIdList: []
                // 其他默认值
              }
              this.getCurrentOrgId()
              // this.$refs['formName'].clearValidate()
            }
          },
          {
            name: '批量删除',
            title: '删除',
            type: 'primary',
            func: row => {
              this.deleteCategoryItem()
            }
          }
        ],
        firstColumn: {
          type: 'selection',
          width: '80',
          label: '',
          fixed: true
        },
        rowButtonsConfig: {
          width: 120
        }
      },
      currentOrgId: this.$store.state.user.buss_organ_id,
      categoryVisible: false,
      form: {
        groupCategoryFlag: 0,
        ownerOrgId: null,
        ownerOrgName: ''
      },
      rules: {
        visibleUserIdList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              // this 指向 window，需要用箭头函数或外部变量
              // 这里假设 form 是你的表单数据对象
              if ((value && value.length > 0) || (this.form.visibleOrgIdList && this.form.visibleOrgIdList.length > 0)) {
                callback()
              } else {
                callback(new Error('公告发布人或所属组织至少选一个'))
              }
            },
            trigger: 'change'
          }
        ],
        ownerOrgId: [{ required: true, message: '请选择所属组织', trigger: 'change' }],
        categoryName: [{ required: true, message: '请输入分类名称', trigger: ['blur', 'change'] }],
        categorySort: [{ required: true, message: '请输入分类顺序', trigger: ['blur', 'change'] }],
        needApprovalFlag: [{ required: true, message: '请选择是否审核', trigger: 'change' }],
        groupCategoryFlag: [{ required: true, message: '请输入分类名称', trigger: 'change' }]
      },
      selectItem: [],
      predefineColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32']
    }
  },
  mounted() {
    this.getListBySysCodeList()

    this.getList(true)
  },
  methods: {
    handleRowClick() {},
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['notice_center'] }).then(res => {
        if (res.code === 200) {
          this.searchFormOps.listTypes.sysCodeList = res.result
        }
      })
    },
    getCurrentOrgId() {
      if (this.searchFormOps.listTypes.sysCodeList && this.searchFormOps.listTypes.sysCodeList.length === 1) {
        this.form.ownerOrgId = this.searchFormOps.listTypes.sysCodeList[0].orgId
        this.form.ownerOrgName = this.searchFormOps.listTypes.sysCodeList[0].orgName
      }
    },
    deleteCategoryItem(row) {
      let param = []
      if (row) {
        param = [row.id]
      } else {
        if (this.selectItem.length === 0) {
          this.$message.warning('请选择需要删除的模板')
          return
        }
        param = this.selectItem.map(item => item.id)
      }
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('innerNotice', 'deleteCategoryInfo', param).then(res => {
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
    },
    submitForm() {
      const param = {
        ownerOrgId: this.currentOrgId,
        ...this.form
      }
      param.visibleUserIdList =
        this.form.visibleUserIdList && this.form.visibleUserIdList.length ? this.form.visibleUserIdList.split(',') : []
      param.visibleOrgIdList = this.form.visibleOrgIdList && this.form.visibleOrgIdList.length ? this.form.visibleOrgIdList.split(',') : []
      this.$refs['formName'].validate(res => {
        if (res) {
          this.$commonPost('innerNotice', 'saveNoticeCategoryInfo', param).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.categoryVisible = false
              this.getList()
            }
          })
        }
      })
    },
    handleOrgChange(val) {
      const org = this.searchFormOps.listTypes.sysCodeList.find(item => item.orgId === val)
      this.form.ownerOrgName = org ? org.orgName : ''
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
      this.$commonGet('innerNotice', 'getNoticeCategoryList', params).then(res => {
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
      const { categoryName, needApprovalFlag, ownerOrgId } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        categoryName,
        needApprovalFlag,
        ownerOrgId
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
</style>
