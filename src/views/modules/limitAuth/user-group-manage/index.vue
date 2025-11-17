<template>
  <div class="table-page">
    <div class="mainBox">
      <tr-search-form
        :form-items="searchFormOps.formItems"
        :list-types="searchFormOps.listTypes"
        :data="searchFormOps.data"
        @reset="handleResetClick"
        @search="handleSearchClick"
      />
      <div class="topButtom">
        <el-button type="primary" @click="addUserGroup()">新建用户组</el-button>
      </div>
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="addDialogOption.addDialogTitle"
        :visible.sync="addDialogOption.addDialogVisible"
        :width="addDialogOption.addDialogWidth"
      >
        <div ref="tr-card" class="container">
          <tr-card-title title="用户组信息" style="margin-top: -8px">
            <div class="top-container">
              <tr-block-form
                ref="addNetDesign"
                class="form-items-wrapper"
                :span-size="2"
                :form-items="addDialogOption.netFormItems"
                :data="addDialogOption.netForm"
              >
                <template #state>
                  <el-switch v-model="addDialogOption.value"> </el-switch>
                </template>
              </tr-block-form>
            </div>
          </tr-card-title>
          <tr-card-title title="成员信息">
            <div class="userChoice">
              <!-- <tr-block-form :span-size="1" :form-items="testItem" :data="testData">
                <template #visibleUser>
                  <base-mut-user-choice
                    v-model="testVisibleUserId"
                    multiple
                    :org-id="testVisibleOrgId"
                    @selectData="setVisibleUser"
                  ></base-mut-user-choice>
                </template>
              </tr-block-form> -->
              <span v-if="textMode && !isButton">{{ addDialogOption.userChoiceOption.showContent }}</span>
              <el-container v-if="!showTag" class="bottom-container">
                <el-aside class="orgTree">
                  <el-input v-model="filterText" class="fliter-input" placeholder="输入关键字进行过滤" />
                  <el-tree
                    ref="orgTree"
                    class="filter-tree"
                    :props="addDialogOption.userChoiceOption.defaultProps"
                    lazy
                    accordion
                    :load="loadNode"
                    node-key="id"
                    :default-expanded-keys="[1]"
                    :filter-node-method="filterNode"
                    :highlight-current="true"
                    @node-click="handleNodeClick"
                  />
                </el-aside>
                <el-main class="user-choice-container">
                  <el-col :span="24" style="height: 360px">
                    <base-transfer
                      :left-props="addDialogOption.userChoiceOption.leftProps"
                      :right-props="addDialogOption.userChoiceOption.rightProps"
                      :left-data="addDialogOption.userChoiceOption.leftData"
                      :right-data="addDialogOption.userChoiceOption.rightData"
                      :multiple="multiple"
                      :show-filter="false"
                      @getDatas="getDatas"
                    />
                  </el-col>
                  <el-col v-if="addDialogOption.userChoiceOption.total && addDialogOption.userChoiceOption.total > 0">
                    <el-pagination
                      style="text-align: left"
                      :current-page="addDialogOption.userChoiceOption.searchData.currentPage"
                      :page-size.sync="addDialogOption.userChoiceOption.searchData.pageSize"
                      :pager-count="5"
                      :page-sizes.sync="addDialogOption.userChoiceOption.pageSizes"
                      layout="total, prev, pager, next"
                      :total="addDialogOption.userChoiceOption.total"
                      @current-change="handleCurrentChange"
                      @size-change="handleSizeChange"
                    />
                  </el-col>
                </el-main>
              </el-container>
            </div>
          </tr-card-title>
          <span slot="footer" class="dialog-footer">
            <el-button
              type="primary"
              @click="
                addDialogOption.addDialogVisible = false
                confirm()
                clickOk()
              "
              >提 交</el-button
            >
            <el-button @click="addDialogOption.addDialogVisible = false">取 消</el-button>
          </span>
        </div>
      </el-dialog>
      <tr-table
        ref="netDesignTable"
        :table="netDesignTableOps"
        :columns="netDesignTableOps.columns"
        :data="netDesignTableOps.data"
        :page-num="netDesignTableOps.pageNum"
        :max-height="netDesignTableOps.maxHeight"
        :page-size="netDesignTableOps.pageSize"
        :total="netDesignTableOps.total"
        :row-buttons="netDesignTableOps.rowButtons"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
        @selection-change="selectionItem"
      >
      </tr-table>
    </div>
  </div>
</template>
<config>
{
"title": "用户组管理"
}
</config>
<script>
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { getDictionaryListFromType } from '@/utils'
import BaseTransfer from '@/components/base/BaseTransfer/BaseTransfer.vue'
export default {
  name: 'index',
  components: {
    BaseTransfer
  },
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 文本模式，只显示描述
    textMode: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '900px'
    },
    isButton: {
      type: Boolean,
      default: false
    },
    // 左侧禁用
    leftKeyDisable: {
      type: Array,
      default: () => []
    },
    // 右侧禁用
    rightKeyDisable: {
      type: Array,
      default: () => []
    },
    adminDeptId: {
      type: [String, Number],
      default: ''
    },
    orgId: {
      type: [String, Number, Array],
      default: ''
    }
  },
  data() {
    return {
      currentOrgId: this.$store.state.user.buss_organ_id,
      currentOrgName: '',
      selectItem: {},
      showTag: true,
      addTag: false,
      filterText: '',
      testItem: [
        {
          label: '选择人员',
          slotName: 'visibleUser',
          rules: [{ required: true, message: '请选择人员' }]
        }
      ],
      testData: [],
      testVisibleUserId: [],
      testVisibleOrgId: [],
      testVisibleUserList: [],
      searchFormOps: {
        data: {},
        listTypes: {
          stateList: getDictionaryListFromType('portal_state')
        },
        formItems: [
          {
            label: '用户组名称: ',
            prop: 'name',
            bind: {
              placeholder: '请输入姓名进行筛选',
              clearable: true
            }
          },
          {
            label: '用户组描述: ',
            prop: 'description',
            bind: {
              placeholder: '请输入姓名进行筛选',
              clearable: true
            }
          },
          {
            label: '启用状态: ',
            prop: 'state',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'stateList',
            bind: {
              placeholder: '请选择',
              clearable: true
            }
          }
        ]
      },
      netDesignTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        inputName: '',
        inputDescription: '',
        value: true,
        columns: [
          {
            label: '用户组名称',
            prop: 'name',
            align: 'center',
            minWidth: '140',
            render: (name, row, index) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.viewDetail(row)
                  }}
                >
                  {name}
                </el-link>
              )
            }
          },
          {
            label: '用户组描述',
            prop: 'description',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '启用状态',
            prop: 'state',
            align: 'center',
            minWidth: '160',
            render: (text, row) => {
              return text === 'enable' ? (
                <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked />}</span>
              ) : (
                <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked disabled />}</span>
              )
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: (row, index) => {
              this.handleEditBtnClick(row)
            }
          },
          {
            name: '删除',
            func: row => {
              this.$confirm('请再次确认是否删除', '删除提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                titleType: 'error'
              })
                .then(res => {
                  this.handleDelete(row)
                })
                .catch(err => {
                  this.$message.info('已取消删除操作')
                })
            }
          }
        ],
        data: [{ name: '牢大', description: 'man!', state: 'enable', id: '1' }],
        rowButtonsConfig: {
          width: 180
        }
      },
      addDialogOption: {
        addDialogTitle: '新建用户组',
        addDialogVisible: false,
        addDialogWidth: '1000px',
        addDialogHeight: '750px',
        spanSize: 1,
        value: true,
        netForm: {},
        listTypes: {
          stateType: getDictionaryListFromType('quote_state')
        },
        netFormItems: [
          {
            label: '用户组名称',
            prop: 'name',
            type: 'input',
            bind: {
              placeholder: '请输入用户组名称'
            },
            rules: [{ required: true, message: '请输入用户组名称' }]
          },
          {
            label: '所属业务实体',
            prop: 'bussEntity',
            type: 'input',
            disabled: true,
            show: () => this.addTag === false
          },
          {
            label: '用户组描述',
            prop: 'description',
            type: 'textarea',
            bind: {
              placeholder: '请输入用户组描述'
            },
            rules: [{ required: false, message: '请输入用户组描述' }]
          },
          {
            label: '应用模块',
            prop: 'module',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'stateType',
            show: () => this.addTag === false
          },
          {
            label: '是否启用',
            slotName: 'state',
            prop: 'state',
            rules: [{ required: true, message: '请选择状态' }]
          }
        ],
        userChoiceOption: {
          selectValue: this.multiple ? [] : '', // select模式下选中的数据
          optionsData: [], // select模式下待选择的数据
          pageSizes: [50, 100, 150, 200],
          showContent: '',
          tabName: 'department',
          defaultProps: {
            children: 'children',
            label: 'snameL2'
          },
          expertProps: {
            children: 'children',
            label: 'expertLibraryName'
          },
          searchData: {
            name: '',
            strid: '',
            currentPage: 1,
            pageSize: 50
          },
          total: 0,
          leftProps: { key: 'id', label: 'name', children: 'children' },
          rightProps: { key: 'id', label: 'name', children: 'children' },
          leftData: [],
          rightKey: [],
          rightData: [],
          userDepartmentInfo: {},
          expertLibraryList: [],
          expertMainId: '',
          selfDeptId: this.adminDeptId === '' ? this.$store.state.user.deptId : this.adminDeptId,
          selfOrgId: this.orgId === '' ? this.$store.state.user.buss_organ_id : this.orgId
        }
      }
    }
  },
  watch: {
    adminDeptId(newValue) {
      this.addDialogOption.userChoiceOption.selfDeptId = newValue
    },
    orgId(newValue) {
      this.addDialogOption.userChoiceOption.selfOrgId = newValue
    },
    value: {
      handler(val) {
        if (val) {
          // console.log('watch监听到数据变化', val)
          this.initShowContent()
        } else {
          this.addDialogOption.userChoiceOption.showContent = ''
          this.addDialogOption.userChoiceOption.rightData = []
        }
      },
      immediate: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    }
  },
  methods: {
    changeSelect(val) {
      this.$emit('input', this.multiple ? val.join(',') : val)
    },
    // setVisibleUser(users) {
    //   const visibleUserList = []
    //   users.map(item => {
    //     const temp =
    //       this.testVisibleUserList &&
    //       this.testVisibleUserList.filter(o => {
    //         return o.userId === item.id
    //       })
    //     // 非新选中的用户则用原数据
    //     if (temp && temp.length > 0) {
    //       visibleUserList.push(temp[0])
    //     } else {
    //       visibleUserList.push({
    //         userId: item.id,
    //         userName: item.name,
    //         visibleOrgId: item.deptId,
    //         visibleOrgName: item.deptName
    //       })
    //     }
    //   })
    //   this.testVisibleUserList = visibleUserList
    // },
    show(dialogType, id) {
      this.addDialogOption.addDialogTitle = dialogType === 'add' ? '新建用户组' : dialogType === 'show' ? '用户组详情' : '编辑用户组'
      if (id) {
        // 根据id拉取详情，复制
        this.fetchDetailById(id)
        // this.$message.success(id)
      }
      this.addDialogOption.addDialogVisible = true
    },
    async fetchDetailById(id) {
      const resp = await trRequestGet().catch(console.log)
      if (resp && resp.result) {
        const respData = resp.result
      }
    },
    confirm() {
      // const params = this.saveModel
      // const apiName = this.dialogType === 'add' ? 'postSave' : 'postUpdateById'
      this.$refs['tr-card'].getFormInstance().validate((valid, err) => {
        if (valid) {
          trRequestPost()
            .then(res => {
              this.addDialogOption.addvisibaddDialog = false
              this.$emit('success')
            })
            .catch(console.log)
        } else {
          this.$message.error('请按要求填写字段！')
        }
      })
    },
    addUserGroup() {
      this.addTag = true
      this.showTag = false
      this.addDialogOption.addDialogVisible = true
      this.show('add')
    },
    handleEditBtnClick(row) {
      this.addTag = false
      this.showTag = false
      this.addDialogOption.addDialogVisible = true
      this.show('edit', row.id)
    },
    viewDetail(row) {
      this.addTag = false
      this.showTag = true
      this.addDialogOption.addDialogVisible = true
      this.show('show', row.id)
    },
    async handleDelete({ id }) {},
    loadNode(node, resolve) {
      if (node.level === 0) {
        // id为多个
        let obj
        if (typeof this.addDialogOption.userChoiceOption.selfOrgId === 'object') {
          if (this.addDialogOption.userChoiceOption.selfOrgId.length === 0) {
            obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000 }
          }
          obj = { id_bus: this.addDialogOption.userChoiceOption.selfOrgId.join(','), pageSize: 1000 }
        } else {
          obj = {
            id: this.addDialogOption.userChoiceOption.selfOrgId
              ? this.addDialogOption.userChoiceOption.selfOrgId
              : this.addDialogOption.userChoiceOption.selfDeptId,
            pageSize: 1000
          }
        }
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
    filterNode(value, data) {
      if (!value) return true
      return this.addDialogOption.userChoiceOption.tabName === 'department'
        ? data[this.addDialogOption.userChoiceOption.defaultProps.label].indexOf(value) !== -1
        : data[this.addDialogOption.userChoiceOption.expertProps.label].indexOf(value) !== -1
    },
    clickSearch() {
      if (!this.addDialogOption.userChoiceOption.searchData.strid) {
        this.addDialogOption.userChoiceOption.searchData.strid = this.addDialogOption.userChoiceOption.selfOrgId
          ? this.addDialogOption.userChoiceOption.selfOrgId
          : this.addDialogOption.userChoiceOption.selfDeptId
      }
      this.addDialogOption.userChoiceOption.searchData.currentPage = 1
      this.getLeftNode(this.addDialogOption.userChoiceOption.searchData)
    },

    handleNodeClick(node) {
      this.addDialogOption.userChoiceOption.userDepartmentInfo.name = node.snameL2
      this.addDialogOption.userChoiceOption.userDepartmentInfo.code = node.id
      this.addDialogOption.userChoiceOption.searchData.strid = this.addDialogOption.userChoiceOption.userDepartmentInfo.code
      this.clickSearch(this.addDialogOption.userChoiceOption.searchData)
    },
    getLeftNode(searchData) {
      const params = { ...searchData }
      params.name = `*${params.name}*`
      params.strid = params.strid === 1 ? '' : params.strid
      this.$commonGet('base', 'getUserByOrg', params).then(res => {
        if (res) {
          const tableData = (res.result && res.result.records) || []
          tableData.forEach(item => {
            item.departmentName = item.deptName
            item.deptName = this.addDialogOption.userChoiceOption.userDepartmentInfo.name
            item.deptId = this.addDialogOption.userChoiceOption.userDepartmentInfo.code
            if (
              (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
              (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
            ) {
              item.isDisabled = true
            }
          })
          this.addDialogOption.userChoiceOption.leftData = tableData
          this.addDialogOption.userChoiceOption.total = res.result && res.result.total
        } else {
          this.addDialogOption.userChoiceOption.leftData = []
        }
      })
    },
    getDatas(dataObj) {
      this.addDialogOption.userChoiceOption.rightData = dataObj.newDatas
      this.addDialogOption.userChoiceOption.rightKey = dataObj.newKeys
    },
    handleSizeChange(val) {
      // console.log(`每页 ${val} 条`)
      this.addDialogOption.userChoiceOption.searchData.currentPage = 1
      this.addDialogOption.userChoiceOption.searchData.pageSize = val
      this.getLeftNode(this.addDialogOption.userChoiceOption.searchData)
    },
    handleCurrentChange(val) {
      // console.log(`当前页: ${val}`)
      this.addDialogOption.userChoiceOption.searchData.currentPage = val
      this.getLeftNode(this.addDialogOption.userChoiceOption.searchData)
    },
    initShowContent() {
      // console.log('this.value', this.value, typeof this.value)
      if (this.value.length !== 0) {
        const obj = { id_bus: this.value, pageSize: 500, currentPage: 1, enabled: 1 }
        const that = this

        this.addDialogOption.userChoiceOption.rightData.splice(0, this.addDialogOption.userChoiceOption.rightData.length)
        // console.log('执行了initShowContent')
        this.$commonGet('base', 'userList', obj).then(resp => {
          if (resp && resp.code === 200) {
            const records = resp.result.records
            const rightKey = []
            records.forEach(item => {
              if (
                (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
                (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
              ) {
                item.isDisabled = true
              }
              if (this.value) {
                let tempValue = this.value
                if (typeof this.value === 'number') {
                  tempValue = tempValue + ''
                }
                if (tempValue.indexOf(item.id) !== -1) {
                  rightKey.push(item.id)
                  this.rightData.push(item)
                }
              }
            })
            // this.rightData = [...records]
            this.addDialogOption.userChoiceOption.rightKey = rightKey
            // console.log(resp)

            this.addDialogOption.userChoiceOption.optionsData.splice(0, this.addDialogOption.userChoiceOption.optionsData.length)
            this.multiple
              ? this.addDialogOption.userChoiceOption.selectValue.splice(0, this.addDialogOption.userChoiceOption.selectValue.length)
              : (this.addDialogOption.userChoiceOption.selectValue = '')

            if (rightKey.length > 0) {
              if (!this.multiple) {
                this.addDialogOption.userChoiceOption.showContent = resp.result.records[0].name
                // select模式，需要给optionsData和selectValue赋值
                this.addDialogOption.userChoiceOption.optionsData.push({
                  value: resp.result.records[0].id,
                  label: resp.result.records[0].name
                })
              } else {
                const arr = []
                resp.result.records.forEach(item => {
                  arr.push(item.name)
                  // select模式，需要给optionsData和selectValue赋值
                  that.addDialogOption.userChoiceOption.optionsData.push({
                    value: item.id,
                    label: item.name
                  })
                })
                this.addDialogOption.userChoiceOption.showContent = arr.join('、')
              }
              this.multiple
                ? (that.addDialogOption.userChoiceOption.selectValue = that.addDialogOption.userChoiceOption.optionsData.map(
                    optionsItem => optionsItem.value
                  ))
                : (that.addDialogOption.userChoiceOption.selectValue = that.addDialogOption.userChoiceOption.optionsData
                    .map(optionsItem => optionsItem.value)
                    .join(','))
            }
            // console.log(this.rightData)
          }
        })
      } else {
        this.showContent = ''
      }
    },
    clickOk() {
      const that = this
      this.addDialogOption.userChoiceOption.optionsData.splice(0, this.addDialogOption.userChoiceOption.optionsData.length)
      this.addDialogOption.userChoiceOption.multiple
        ? this.addDialogOption.userChoiceOption.selectValue.splice(0, this.addDialogOption.userChoiceOption.selectValue.length)
        : (this.addDialogOption.userChoiceOption.selectValue = '')
      if (this.addDialogOption.userChoiceOption.multiple) {
        // console.log('this.rightKey=======>', this.rightKey)

        // select模式，需要给optionsData和selectValue赋值
        this.addDialogOption.userChoiceOption.rightData.forEach(item => {
          that.addDialogOption.userChoiceOption.optionsData.push({
            value: item.id,
            label: item.name
          })
        })

        this.$emit('selectData', this.addDialogOption.userChoiceOption.rightData)
        this.$emit('input', this.addDialogOption.userChoiceOption.rightKey.join(','))
      } else {
        // select模式，需要给optionsData和selectValue赋值
        that.addDialogOption.userChoiceOption.optionsData.push({
          value: this.addDialogOption.userChoiceOption.rightKey[0].id,
          label: this.addDialogOption.userChoiceOption.rightKey[0].name
        })

        // console.log(this.rightKey[0])
        this.addDialogOption.userChoiceOption.showContent =
          this.addDialogOption.userChoiceOption.rightData &&
          this.addDialogOption.userChoiceOption.rightData[0] &&
          this.addDialogOption.userChoiceOption.rightData[0].name
        this.$emit('input', this.addDialogOption.userChoiceOption.rightKey[0])
        this.$emit('selectData', this.addDialogOption.userChoiceOption.rightData[0])
        this.$emit('departmentInfo', this.addDialogOption.userChoiceOption.userDepartmentInfo)
      }

      this.multiple
        ? (that.addDialogOption.userChoiceOption.selectValue = that.addDialogOption.userChoiceOption.optionsData.map(
            optionsItem => optionsItem.value
          ))
        : (that.addDialogOption.userChoiceOption.selectValue = that.addDialogOption.userChoiceOption.optionsData
            .map(optionsItem => optionsItem.value)
            .join(','))
    },
    getList(refresh) {
      const params = this.getQueryParams(refresh)
      this.$commonGet('auth', 'getUserList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.netDesignTableOps.data = JSON.parse(JSON.stringify(res.result.rows))
            this.netDesignTableOps.total = res.result.total
          } else {
            this.netDesignTableOps.data = []
            this.netDesignTableOps.total = 0
          }
        }
      })
    },
    // 搜索框
    handleResetClick() {
      this.searchFormOps.data = {}
      this.getList(true)
    },
    handleSearchClick() {
      this.getList(true)
    },
    handlePageSizeChange(curPageSize) {
      this.netDesignTableOps.pageSize = curPageSize
      this.getList()
    },
    handlePageNumChange(curPageNum) {
      this.netDesignTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.netDesignTableOps
      const { name, description, state } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        name,
        description,
        state
      }
    }
  }
}
</script>

<style scoped lang="scss">
.mainBox {
  .topButtom {
    margin-top: 30px;
  }
  .container {
    .top-container {
    }
    .userChoice {
      .bottom-container {
        height: 350px;
        margin-bottom: 20px;
      }
    }
    .dialog-footer {
      float: right;
    }
  }
}
</style>
