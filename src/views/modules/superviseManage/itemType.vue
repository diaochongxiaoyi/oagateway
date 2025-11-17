<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <card-title-new title="事项类型管理" :search="true" @handleSearch="handleSearch">
    <div class="table-box">
      <tr-table
        ref="netDesignTable"
        :table="projectDrawOps"
        :columns="projectDrawOps.columns"
        :data="list"
        :row-button-size="6"
        :page-num="projectDrawOps.pageNum"
        :top-buttons="projectDrawOps.topButtons"
        :max-height="projectDrawOps.maxHeight"
        :page-size="projectDrawOps.pageSize"
        :row-buttons="projectDrawOps.rowButtons"
        :total="projectDrawOps.total"
        show-pagination
        @selection-change="selectionChange1"
      >
      </tr-table>
      <el-dialog title="创建督办清单类型" :visible.sync="addDialogOption.addDialogVisible">
        <base-tr-block-form
          ref="itemType"
          :span-size="3"
          :list-types="addDialogOption.listTypes"
          :form-items="addDialogOption.addFormItems"
          :data="addDialogOption.addForm"
        >
          <template #fieldSaveModelList>
            <tr-table
              ref="fieldSaveModelTable"
              :table="fieldSaveTableOpt"
              :columns="fieldSaveTableOpt.columns"
              :data="fieldSaveTableOpt.data"
              @selection-change="selectionChange"
            >
            </tr-table>
          </template>
        </base-tr-block-form>
        <div>
          <el-button @click="addDialogOption.addDialogVisible = false">取消</el-button>
          <el-button @click="saveInfo">保存</el-button>
        </div>
      </el-dialog>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import { getDictionaryListFromType } from '@/utils'
import gatewayBaseTable from '@/components/base/gatewayBaseTable'
export default {
  name: 'main-page',
  components: {
    baseTrBlockForm,
    CardTitleNew,
    gatewayBaseTable
  },
  data() {
    return {
      isEditing: false,
      list: [],
      searchData: '',
      point3: require('@/assets/images/point3.png'),
      projectDrawOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '所属单位',
            prop: 'ownerOrgName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '清单类型名称',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '事项字段',
            prop: 'itemFields',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '排序',
            prop: 'orderNum',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '状态',
            prop: 'stateName',
            align: 'center',
            minWidth: '140'
          }
        ],
        data: [],
        topButtons: [
          {
            name: '创建督办清单类型',
            title: '创建督办清单类型',
            type: 'primary',
            func: row => {
              this.isEditing = false
              this.addDialogOption.addDialogVisible = true
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.addDialogOption.addDialogVisible = true
              this.initEdit(row)
            }
          },
          {
            name: '启用',
            func: row => {
              this.enAbleItem(row)
            },
            show: row => {
              return row.state === 'disable'
            }
          },
          {
            name: '停用',
            func: row => {
              this.disAbleItem(row)
            },
            show: row => {
              return row.state === 'enable'
            }
          },
          {
            name: '删除',
            func: row => {
              this.deleteItemType(row)
            }
          }
        ],
        rowButtonsConfig: {
          width: 180
        },
        firstColumn: {
          type: 'index', // type 类型 index radio selection
          width: '80', // width 对应列的宽度 string
          label: '序号', // label 显示的标题 string
          fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
          align: 'center' // align 对齐方式 string  left/center/right
        }
      },
      addDialogOption: {
        showUserDialog: false,
        //用于判断公司组织选取组件是否可用
        userChoiceDisabled: false,
        addDialogtitle: '新建',
        addDialogVisible: false,
        addDialogWidth: '700px',
        //每行的组件数
        spanSize: 1,
        listTypes: {
          sysCodeList: [],
          ownerOrgList: [],
          feedbackTypeList: getDictionaryListFromType('feedback_type')
        },
        addForm: {
          ownerOrgName: ''
        },
        addFormItems: [
          {
            label: '所属组织',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'ownerOrgList',
            span: 3,
            event: {
              change: value => {
                const _list = this.addDialogOption.listTypes.ownerOrgList.map(item => {
                  if (item.value === value) {
                    return item.label
                  }
                })
                this.addDialogOption.addForm.ownerOrgName = _list[0]
              }
            },
            disabled: () => {
              return this.isEditing
            }
          },
          {
            label: '类型名称',
            prop: 'name',
            type: 'input',
            span: 3
          },
          {
            label: '排序',
            prop: 'orderNum',
            type: 'input',
            span: 3
          },
          {
            label: '目标任务举措分解',
            prop: 'wbsFlag',
            type: 'switch',
            span: 1,
            disabled: () => {
              return this.isEditing
            },
            bind: {
              activeValue: 1,
              inactiveValue: 0
            }
          },
          {
            label: '反馈时完成比例是否必填',
            prop: 'rateFlag',
            type: 'switch',
            span: 1,
            bind: {
              activeValue: 1,
              inactiveValue: 0
            }
          },
          {
            label: '是否动态清单',
            prop: 'dynamicsFlag',
            type: 'switch',
            span: 1,
            disabled: () => {
              return this.isEditing
            },
            bind: {
              activeValue: 1,
              inactiveValue: 0
            }
          },
          {
            label: '反馈机制',
            prop: 'feedbackType',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'feedbackTypeList',
            span: 3
          },
          {
            label: '状态',
            prop: 'state',
            type: 'switch',
            span: 3,
            bind: {
              activeValue: 'enable',
              inactiveValue: 'disable'
            }
          },
          {
            label: '事项字段',
            prop: 'fieldSaveModelList',
            slotName: 'fieldSaveModelList',
            span: 3
          }
        ]
      },
      fieldSaveTableOpt: {
        data: [],
        firstColumn: {
          keyField: 'id',
          type: 'selection', // type 类型 index radio selection
          width: '80', // width 对应列的宽度 string
          label: '序号', // label 显示的标题 string
          fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
          align: 'center' // align 对齐方式 string  left/center/right
        },
        columns: [
          {
            label: '字段名称',
            prop: 'fieldName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '重命名',
            prop: 'renameName',
            align: 'center',
            minWidth: '140',
            canEdit: true
          },
          {
            label: '排序',
            prop: 'sort',
            align: 'center',
            minWidth: '140',
            canEdit: true,
            configEdit: {
              type: 'inputNumber'
            }
          }
        ]
      }
    }
  },
  mounted() {
    this.getOrgList()
    this.getTableList()
  },
  methods: {
    initEdit(row) {
      this.isEditing = true
      this.addDialogOption.addForm = row
      this.fieldSaveTableOpt.data = row.fieldSaveModelList
      this.$nextTick(() => {
        if (row.fieldSaveModelList.length > 0) {
          row.fieldSaveModelList.forEach(item => {
            this.$refs.fieldSaveModelTable.getTableInstance().toggleRowSelection(item, true)
          })
        }
      })
    },
    enAbleItem(row) {
      this.$commonGet('superviseManage', 'itemTypeEnable', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('启用成功')
          this.getTableList()
        }
      })
    },
    disAbleItem(row) {
      this.$commonGet('superviseManage', 'itemTypeDisable', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('禁用成功')
          this.getTableList()
        }
      })
    },
    deleteItemType(row) {
      this.$confirm('请确认是否进行删除操作！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('superviseManage', 'deleteItemTypeById', { id: row.id })
          .then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.getTableList()
            }
          })
          .catch(resp => {
            this.$message.error(resp.msg)
          })
      })
    },
    selectionChange(row, val) {
      this.addDialogOption.addForm.fieldSaveModelList = row
    },
    selectionChange1(row, val) {},
    saveInfo() {
      const params = {
        ...this.addDialogOption.addForm
      }
      this.$commonPost('superviseManage', 'saveItemType', params).then(res => {
        if (res.code === 200) {
          this.addDialogOption.addDialogVisible = false
          this.$message.success('新增成功')
          this.getTableList()
        }
      })
    },
    handleSearch() {},
    getOrgList() {
      const obj = { ext1SplitList: ['inspect_manage'] }
      this.$commonPost('auth', 'roleOriginList', obj).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.addDialogOption.listTypes.ownerOrgList = resp.result.map(item => {
            return {
              label: item.orgName,
              value: item.orgId
            }
          })
          const _itemField = getDictionaryListFromType('item_field')
          this.fieldSaveTableOpt.data = _itemField.map(item => {
            return {
              id: item.id,
              fieldName: item.label,
              fieldCode: item.value,
              renameName: ''
            }
          })
        }
      })
    },
    getTableList() {
      this.$commonGet('superviseManage', 'getItemTypeList').then(res => {
        if (res.code === 200) {
          this.list = res.result?.rows || []
          this.projectDrawOps.total = res.result.total
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.table-box {
  padding: 5px 10px;
}
</style>
