import { getDictionaryListFromType } from '@/utils'
import * as treeUtils from '@/utils/lib/tree'

export default {
  data() {
    return {
      defaultExpandedKeys: [],
      alltreeData: [],
      appDialogOption: {
        appDialogtitle: '应用选择',
        appDialogVisible: false,
        appDialogWidth: '1000px',
        spanSize: 1,
        checkData: '',
        input1: [],
        names: [],
        searchFormOps: {
          data: {},
          formItems: [
            {
              label: '系统名称',
              prop: 'system',
              bind: {
                placeholder: '请选择系统名称',
                clearable: true
              }
            },
            {
              label: '应用名称',
              prop: 'application',
              bind: {
                placeholder: '请选择应用名称',
                clearable: true
              }
            },
            {
              label: '功能名称',
              prop: 'function',
              bind: {
                placeholder: '请选择功能名称',
                clearable: true
              }
            }
          ]
        },
        treeOption: {
          treeData: [],
          props: {
            label: 'sysname',
            children: 'child'
          }
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            filteredList: [],
            backupData: [],
            pageNum: 1,
            pageSize: 10,
            firstColumn: {
              type: 'radio',
              width: '80',
              label: '',
              fixed: true
            }
          },
          columns: [
            {
              label: '系统',
              prop: 'system',
              align: 'center',
              minWidth: 150
            },
            {
              label: '应用',
              prop: 'application',
              align: 'center',
              minWidth: 150
            },
            {
              label: '功能名称',
              prop: 'function',
              align: 'center',
              minWidth: 150
            }
          ]
        }
      }
    }
  },
  methods: {
    addApp() {
      if (!this.form.systemInfo || !this.form.menuInfo) {
        this.$message.warning('请选择系统和功能')
        return
      }
      this.form.input1 = this.form.systemInfo.sysname + '/' + this.form.menuInfo.name
      this.appDialogOption.appDialogVisible = false
      debugger
    },
    handleNodeClick(data, checked) {
      if (checked) {
        this.form.menuInfo = data
        // 更新当前选中节点为最新点击的节点
        this.selectedKey = data.id
        this.$refs['menuTree'].setCheckedKeys([data.id]) // 仅选中当前节点
        this.$refs['menuTree'].setCurrentKey(data.id) // 高亮显示当前节点
      }
    },
    getapp() {
      this.appDialogOption.appDialogVisible = true
      this.$commonGet('base', 'getAllSys').then(res => {
        res.result.map(item => {
          item.id = String(item.id)
        })
        this.appDialogOption.treeOption.treeData = res.result
        // 树数据赋值后再回显选中
        this.$nextTick(() => {
          // 系统树选中
          if (this.$refs.treeRef && this.form && this.form.systemInfo && this.form.systemInfo.id) {
            this.$refs.treeRef.setCurrentKey(this.form.systemInfo.id)
          }
          // 菜单树选中
          if (this.$refs.menuTree && this.form && this.form.menuInfo && this.form.menuInfo.id) {
            this.$refs.menuTree.setCheckedKeys([this.form.menuInfo.id])
            this.$refs.menuTree.setCurrentKey(this.form.menuInfo.id)
          }
        })
      })
    },
    filterAppNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    async getLeftAndRightTree(row) {
      this.form.systemInfo = row
      this.$commonGet('auth', 'mepermisonlist', { enabled: 1, sysid: row.id, sysCode: row.syscode, platform: 'mobile' }).then(res => {
        this.alltreeData = res.result.all
        //默认展开对应系统层级菜单
        const expandKey = this.alltreeData[0].children[0]?.id
        this.defaultExpandedKeys = [expandKey]
      })
    }
  }
}
