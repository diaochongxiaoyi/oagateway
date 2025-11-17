<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div>
      <div class="top-title">
        <span class="span-title">汇报查看</span>
      </div>
      <div class="paddinglr30">
        <el-tabs v-model="activeName" @tab-click="handleClick">
          <el-tab-pane label="我收到的" name="first"></el-tab-pane>
          <el-tab-pane label="我填写的" name="second"></el-tab-pane>
        </el-tabs>
        <div style="display: flex">
          <div class="leftReport">
            <el-tabs style="width: 250px; height: 80vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
              <el-input v-model="filterTextAll" oninput="value=value.replace(/\s+/g, '')" placeholder="输入关键字进行过滤"
                ><i slot="suffix" class="el-input__icon el-icon-search"></i>
              </el-input>
              <el-tree
                ref="allTree"
                node-key="id"
                class="filter-tree"
                :data="treeData"
                highlight-current
                :props="defaultProps"
                default-expand-all
                :filter-node-method="filterNode"
                :expand-on-click-node="false"
                @node-click="checkTree"
              >
                <template #default="{ node, data }">
                  <div style="font-size: 14px; margin-top: 5px">
                    <img
                      :src="data.templateIcon ? data.templateIcon : defaultIcon"
                      style="margin-top: -1px; margin-right: 5px; width: 16px; height: 16px; vertical-align: top"
                    />
                    <el-tooltip
                      v-if="(data.templateState === 'disable' ? '(已停用)' : '') + node.label.length > 9"
                      class="item"
                      effect="dark"
                      :content="(data.templateState === 'disable' ? '(已停用)' : '') + node.label"
                      placement="top-start"
                    >
                      <span class="ellipsis-label"> <span v-if="data.templateState === 'disable'">(已停用)</span>{{ node.label }} </span>
                    </el-tooltip>
                    <span v-else class="ellipsis-label">
                      <span v-if="data.templateState === 'disable'">(已停用)</span>{{ node.label }}
                    </span>
                  </div>
                </template>
              </el-tree>
            </el-tabs>
          </div>
          <div class="rightReport">
            <tr-search-form
              ref="searchForm"
              label-width="100px"
              :form-items="activeName === 'first' ? formOption.formItems : formOption.formItems1"
              :data="formOption.formData"
              :list-types="formOption.listTypes"
              @reset="formResetClick"
              @search="formSearchClick"
            >
            </tr-search-form>
            <tr-table
              v-show="tableshow"
              :table="tableOption.table"
              :data="tableOption.table.data"
              :columns="activeName === 'first' ? tableOption.columns : tableOption.columns1"
              :top-buttons="activeName === 'first' ? tableOption.topButtons : tableOption.topButtons1"
              :row-buttons="activeName === 'first' ? tableOption.rowButtons : tableOption.rowButtons1"
              :page-size="tableOption.table.pageSize"
              :page-num="tableOption.table.pageNum"
              show-pagination
              :total="tableOption.table.total"
              :selection-length="selectionList.length"
              :is-show-select="true"
              @selection-change="handleSelectionChange"
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
            />
          </div>
        </div>
      </div>
    </div>
    <base-mut-user-choice-email
      v-show="false"
      :id="$store.state.user.buss_organ_id"
      ref="choiceUse"
      v-model="fillUserIdList"
      :is-button="true"
      :org-list="orgList"
      :back-array="true"
      :organ-id-list="organIdList"
      :org-id="orgList && Array.isArray(orgList) && orgList.length > 0 ? orgList.map(i => i.id) : $store.state.user.buss_organ_id"
      multiple
      @selectData="selectData"
    ></base-mut-user-choice-email>
    <el-dialog title="提示" :visible.sync="dialogVisible" width="40%" :before-close="handleClose">
      <el-form ref="formData" :model="backobj" label-width="100px" class="demo-ruleForm">
        <el-form-item label="退回原因" prop="reason" :rules="[{ required: true, message: '原因不能为空' }]">
          <el-input v-model="backobj.reason" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" placeholder="请输入内容"> </el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="backSubmit()">确 定</el-button>
      </span>
    </el-dialog>

    <!-- <article-loan ref="articleLoanRef"></article-loan> -->
  </div>
</template>

<script>
import { downloadFn, doDownloadTemplate } from '@/utils/filters'
import { getDictionaryListFromType } from '@/utils'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
export default {
  name: 'knowledge-list',
  components: {
    BaseMutUserChoiceEmail
  },
  data() {
    const _state = Object.assign(
      ...getDictionaryListFromType('ReportRecordState').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      activeName: 'first',
      backobj: {
        reason: ''
      },
      fillUserIdList: null,
      defaultIcon: require('./reporeicon/process_icon.png'),
      fillDeptIdList: [],
      tableshow: false,
      filterTextAll: '',
      stopFlag: false,
      candown: false,
      organIdList: [],
      rowDta: false,
      formConfig: {},
      optionList: [],
      dialogVisible: false,
      orgList: [],
      selectionList: [],
      checkload: false,
      treeData: [],
      icon1: require('./reporeicon/1.png'),
      icon2: require('./reporeicon/2.png'),
      icon3: require('./reporeicon/3.png'),
      icon4: require('./reporeicon/4.png'),
      icon5: require('./reporeicon/5.png'),
      icon6: require('./reporeicon/6.png'),
      icon7: require('./reporeicon/7.png'),
      parentId: null,
      favorList: [],
      defaultProps: {
        children: 'children',
        label: 'templateName'
      },
      tableOption: {
        maxHeight: 500,
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '50', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作',
            minWidth: 220 // minWidth/width
          }
        },
        topButtons1: [
          {
            name: '批量导出',
            title: '批量导出',
            type: 'primary', // 按钮类型
            func: () => {
              this.batchReport('tx')
            }
          }
        ],
        // 顶部操作按钮
        topButtons: [
          {
            name: '批量导出',
            title: '批量导出',
            type: 'primary', // 按钮类型
            func: () => {
              this.batchReport('sd')
            }
          },
          {
            name: '批量附件下载',
            title: '批量附件下载',
            type: 'primary', // 按钮类型
            func: () => {
              this.down()
            }
          },
          {
            name: '批量退回',
            title: '批量退回',
            type: 'primary', // 按钮类型
            func: () => {
              this.back()
            }
          },
          {
            name: '批量转发',
            title: '批量转发',
            type: 'primary', // 按钮类型
            func: () => {
              this.forward()
            }
          }
        ],
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            func: (row, index, tableData) => {
              this.detail(row)
            }
          },
          {
            name: '数据导出',
            title: '数据导出',
            func: (row, index, tableData) => {
              this.batchReport('sd', row)
            }
          },
          {
            name: '附件下载',
            title: '附件下载',
            show: (row, index, tableData) => {
              return row.downloadFileFlag
            },
            func: (row, index, tableData) => {
              this.down(row)
            }
          },
          {
            name: '退回',
            title: '退回',
            func: (row, index, tableData) => {
              this.back(row)
            }
          }
        ],
        rowButtons1: [
          {
            name: '查看',
            title: '查看',

            func: (row, index, tableData) => {
              this.detail(row)
            }
          },
          {
            name: '编辑',
            title: '编辑',

            func: (row, index, tableData) => {
              this.edit(row)
            }
          },
          {
            name: '数据导出',
            title: '数据导出',

            func: (row, index, tableData) => {
              this.batchReport('tx', row)
            }
          },
          {
            name: '删除',
            title: '删除',
            func: (row, index, tableData) => {
              this.delFlagById(row)
            }
          }
        ],
        columns: [
          {
            label: '填报人',
            align: 'center',
            prop: 'userName',
            width: '100px'
          },
          {
            label: '填报人单位',
            align: 'center',
            prop: 'userDeptName'
          },
          {
            label: '填报时间',
            align: 'center',
            prop: 'fillTime'
          },

          {
            label: '填报内容',
            align: 'center',
            prop: 'tbnr'
          }
        ],
        columns1: [
          {
            label: '填报时间',
            align: 'center',
            prop: 'fillTime',
            width: '100px'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'recordStateName'
          },
          {
            label: '截止填报时间',
            align: 'center',
            prop: 'fillDeadline'
          },
          {
            label: '退回原因',
            align: 'center',
            prop: 'backReason'
          },
          {
            label: '填报内容',
            align: 'center',
            prop: 'tbnr'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '填报人',
            prop: 'userName',
            type: 'input'
          },
          {
            label: '填报时间段',
            prop: 'fillTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems1: [
          {
            label: '填报时间段',
            prop: 'fillTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '填报状态',
            prop: 'recordState',
            type: 'select',
            listTypeName: 'stateList'
          }
        ],
        listTypes: {
          stateList: getDictionaryListFromType('ReportRecordState')
        }
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    },

    dialogVisible(val) {
      if (val) {
        this.backobj = {
          reason: ''
        }
      }
    }
  },
  created() {},
  mounted() {
    this.loadTree()
    this.getOrganList()
  },
  methods: {
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
      this.candown = false
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? []
          }
        })
      }
    },
    batchReport(type, val = '') {
      if (!this.parentId) {
        this.$message.warning('请选择模板')
        return
      }
      let param = {
        reportTemplateId: this.parentId,
        reportRecordIdList: val ? val.id : this.selectionList ? this.selectionList.toString() : null
      }
      param = Object.assign(param, this.formOption.formData)
      delete param.pageNum
      delete param.pageSize
      const api = type === 'sd' ? 'exportMyReceiveReportRecord' : 'exportMyFillReportRecord'
      this.$commonGet('workReport', api, param, {
        isToken: true,
        responseType: 'blob'
      }).then(res => {
        downloadFn(res.data, this.templateName + '的下载数据.xlsx')
      })
    },

    down(val = '') {
      if (!this.parentId) {
        this.$message.warning('请选择模板')
        return
      }
      let param = {
        reportTemplateId: this.parentId,
        reportRecordIdList: val ? [val.id] : this.selectionList
      }
      param = Object.assign(param, this.formOption.formData)
      delete param.pageNum
      delete param.pageSize
      this.$commonPost('workReport', 'batchDownloadFileOfMyReceive', param, {
        responseType: 'blob'
      }).then(res => {
        // 如果需要，可以对code进行处理
        if (res && res.type === 'application/json') {
          return
        } else {
          //获取后端报错信息 判断下载
          const reader = new FileReader()
          reader.readAsText(res.data, 'utf-8')
          console.log(reader, reader.onload, JSON.parse(reader.result))
          reader.onload = () => {
            if (JSON.parse(reader.result)) {
              this.$message.warning(JSON.parse(reader.result).message)
              this.candown = true
            }
          }
          setTimeout(() => {
            if (!this.candown) {
              downloadFn(res.data, this.templateName + '的下载数据.zip')
            }
          }, 1000)
        }
      })
    },
    loadTree(val) {
      const api = this.activeName === 'first' ? 'listMyReceiveTemplate' : 'listMyFilledTemplate'
      this.$commonGet('workReport', api).then(res => {
        if (res.code == 200) {
          this.treeData = res?.result ?? []
        }
      })
    },
    selectData(val) {
      const param = {
        idList: this.selectionList,
        userIdList: val.map(item => item.id)
      }
      this.$commonPost('workReport', 'transferReportRecord', param).then(res => {
        if (res.code == 200) {
          this.$message.success('转发成功')
        }
      })
    },
    handleClose() {
      this.dialogVisible = false
    },
    back(val = false) {
      if (!val && !this.selectionList.length) {
        this.$message.warning('至少选择一条数据')
        return
      }
      this.rowDta = val
      this.dialogVisible = true
      this.$refs['formData'].clearValidate()
    },
    backSubmit() {
      this.$refs['formData'].validate(valid => {
        if (valid) {
          const param = {
            backReason: this.backobj.reason,
            idList: this.rowDta ? [this.rowDta.id] : this.selectionList
          }
          this.$commonPost('workReport', 'backReportRecord', param).then(res => {
            if (res.code == 200) {
              this.$message.success('退回成功')
              this.dialogVisible = false
              this.loadData(this.parentId)
            }
          })
        }
      })
    },
    detail(val) {
      this.$router.push({
        path: '/workReport/reportAddform',
        query: {
          type: 'view',
          id: val.reportTemplateId,
          reportTemplateId: val.id,
          revice: this.activeName === 'first' ? 'sd' : 'tx'
        }
      })
    },
    setDept() {},
    findLabel(data, match) {
      // if (typeof match === 'object') {
      //   console.log(match, 12)
      //   if (Array.isArray(match) && match.every(item => item === Object(item))) {
      //     match = match.toString()
      //   }
      // }

      // 获取 match 对象的键和对应的值
      // 获取 match 对象的键和对应的值
      const [matchKey] = Object.keys(match)
      const matchValue = match[matchKey]

      // 确保 matchValue 是一个字符串
      const matchValues = typeof matchValue === 'string' ? (matchValue.includes(',') ? matchValue.split(',') : [matchValue]) : [] // 如果 matchValue 不是字符串，返回空数组

      // 查找匹配的 labels
      const resultLabels = data.flatMap(item => {
        const options = item[matchKey]
        return options ? options.filter(option => matchValues.includes(option.value)).map(option => option.label) : []
      })

      // 使用 Set 去重
      const uniqueLabels = [...new Set(resultLabels)]

      return uniqueLabels.length > 0 ? uniqueLabels.join(',') : false
    },
    forward() {
      if (!this.selectionList.length) {
        this.$message.warning('至少选择一条数据')
        return
      }
      this.$refs.choiceUse.clickSelect()
    },
    checkTree(val) {
      this.candown = false
      this.tableshow = true
      if (val.formConfig) {
        const formConfig = JSON.parse(val.formConfig)
        const arr = []
        const obj = {}
        const arr1 = []
        const obj1 = {}
        this.tableOption.columns = [
          {
            label: '填报人',
            align: 'center',
            prop: 'userName',
            width: '100px'
          },
          {
            label: '填报人单位',
            align: 'center',
            prop: 'userDeptName'
          },
          {
            label: '填报时间',
            align: 'center',
            prop: 'fillTime'
          },

          {
            label: '填报内容',
            align: 'center',
            prop: 'tbnr'
          }
        ]
        this.tableOption.columns1 = [
          {
            label: '填报时间',
            align: 'center',
            prop: 'fillTime'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'recordStateName'
          },
          {
            label: '截止填报时间',
            align: 'center',
            prop: 'fillDeadline'
          },
          {
            label: '退回原因',
            align: 'center',
            prop: 'backReason'
          },
          {
            label: '填报内容',
            align: 'center',
            prop: 'tbnr'
          }
        ]
        this.tableOption.columns.map(item => {
          if (item.prop === 'tbnr') {
            console.log(formConfig.schemas[0].children, 123)
            formConfig.schemas[0].children = formConfig.schemas[0].children.filter(item => item.type != 'title-layout')
            //判断类型是无法直接显示需要转换的就吧option存起来
            formConfig.schemas[0].children.forEach(i => {
              if (i.type === 'radio' || i.type === 'select' || i.type === 'checkbox') {
                obj[i.fieldCode] = i.componentProps.options
              }
              arr.push({ label: i.fieldName, prop: i.fieldCode })
            })
            this.optionList.push(obj)
            item.children = arr
          }
        })
        this.tableOption.columns1.map(item => {
          if (item.prop === 'tbnr') {
            //判断类型是无法直接显示需要转换的就吧option存起来
            formConfig.schemas[0].children.forEach(i => {
              if (i.type === 'radio' || i.type === 'select' || i.type === 'checkbox') {
                obj1[i.fieldCode] = i.componentProps.options
              }
              arr1.push({ label: i.fieldName, prop: i.fieldCode })
            })
            this.optionList.push(obj1)
            item.children = arr1
          }
        })
      }

      this.parentId = val.id
      this.stopFlag = val.stopFlag
      this.templateName = val.templateName
      this.loadData(val.id)
    },
    timestampToTime(timestamp) {
      const date = new Date(timestamp)
      // 格式化为 YYYY-MM-DD HH:mm:ss
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    },
    loadData() {
      if (!this.parentId) {
        this.$message.warning('请选择模板')
        return
      }
      const formData = this.getParam()
      const api = this.activeName === 'first' ? 'pageMyReceiveReportRecord' : 'pageMyFillReportRecord'
      this.$commonGet('workReport', api, formData).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          const data = this.tableOption.table.data
          this.checkload = false
          data.map(item => {
            for (const key in item.data) {
              if (item.data.hasOwnProperty(key)) {
                // 确保属性是 obj 自身的，而不是继承的
                //遍历对象把对象的值拿去和之前存起来的option比对 取到label
                if (this.findLabel(this.optionList, { [key]: item.data[key] })) {
                  item[key] = this.findLabel(this.optionList, { [key]: item.data[key] })
                } else if (this.findLabel(this.optionList, { [key]: item.data[key].toString() })) {
                  //下拉多选传的也是数组 特殊处理
                  item[key] = this.findLabel(this.optionList, { [key]: item.data[key].toString() })
                } else if (typeof item.data[key] === 'object') {
                  //文件或者图片上传就显示文件名
                  item[key] = item.data[key].map(item => item.fileName).toString()
                } else if (typeof item.data[key] === 'number' && item.data[key] >= 0 && new Date(item.data[key]) !== 'Invalid Date') {
                  //判断是时间戳
                  item[key] = this.timestampToTime(item.data[key])
                } else {
                  item[key] = item.data[key]
                }
              }
            }
          })

          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    getParam() {
      let params = {}
      params = Object.assign(params, this.formOption.formData)
      params.reportTemplateId = this.parentId
      params.pageNum = this.tableOption.table.pageNum
      params.pageSize = this.tableOption.table.pageSize
      delete params.fillTime
      return params
    },
    handleClick(tab, event) {
      this.loadTree()
      this.tableshow = false
      // this.checkload = true
      // this.loadData(this.parentId)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.templateName.indexOf(value) !== -1
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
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

    //编辑
    edit(val) {
      this.$router.push({
        path: '/workReport/reportAddform',
        query: {
          type: 'edit',
          id: val.reportTemplateId,
          reportTemplateId: val.id
        }
      })
    },
    //删除
    delFlagById(row) {
      this.$confirm('是否确定删除该数据?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('workReport', 'deleteById', { id: row.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
              this.loadData(this.parentId)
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
    findAndModifyNode(treeData, id) {
      for (let i = 0; i < treeData.length; i++) {
        if (treeData[i].id === id) {
          // 找到目标节点，编辑其属性
          treeData[i].favorFlag = false
          // 如果需要，这里可以结束递归
          return
        } else if (treeData[i].children && treeData[i].children.length > 0) {
          // 如果当前节点有子节点，则递归查找子节点
          this.findAndModifyNode(treeData[i].children, id)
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
  display: flex;
  .actionItem {
    display: flex;
    gap: 5px;
    justify-content: space-between;
    align-items: center;
    padding: 6px 5px;
    &:hover {
      background-color: #f5f7fa;
      cursor: pointer;
      .actionItemRemove {
        display: inline;
      }
    }
    .actionItemRemove {
      font-size: 12px;
      min-width: 60px;
      color: #409eff;
      display: none;
    }
    .actionItemLabel {
      flex: 1;
      font-size: 14px;
      color: #606266;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
  }
  .selected {
    background-color: #f0f7ff;
  }
  .leftReport {
    width: 250px;
    margin-right: 15px;
    // font-size: 14px;
    ::v-deep.el-tabs__content {
      overflow: auto;
      overflow-x: hidden;
    }
  }
  .rightReport {
    padding-bottom: 0 !important;
    flex: 1;
    border-top: none;
    height: 100%;
    width: calc(100vw - 550px);
    border-bottom: none;
    border-right: none;
  }
  .half {
    width: calc(100vw - 400px - 120px);
  }
  .all {
    width: calc(100vw - 380px);
  }
  .item-title {
    color: #3ba8f9;
    cursor: pointer;
  }
  .custom-tree-node {
    flex: 1;
    // display: flex;
    display: grid;
    grid-template-columns: 1fr 0px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    gap: 5px;
    align-items: center;
    justify-content: space-between;
    position: relative;
    width: calc(100% - 30px);
    &:hover {
      grid-template-columns: 1fr 50px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    }
    .labelSpan {
      // flex: 1;
      // max-width: calc(100% - 70px);
      font-size: 14px;
      line-height: 20px;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
    .buttonSpan {
      display: none;
      width: 50px;
      text-align: end;
    }
    &:hover {
      .buttonSpan {
        display: inline;
      }
    }
  }
}
.border-card {
  min-height: calc(100vh - 180px);
}
::v-deep .el-icon-caret-right {
  display: none;
}
.ellipsis-label {
  display: inline-block;
  max-width: 220px; /* 根据实际宽度调整 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
::v-deep .tr-search-form {
  padding-top: 0;
}
</style>
