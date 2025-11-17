<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">事项分类</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div class="paddinglr30">
      <opreate-btn-list :btn-data="btnData" :btn-id="btnId" @savesuccess="addSuccess" @delclass="delClass"> </opreate-btn-list>
      <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    </div>
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      :is-show-select="true"
      :selection-length="selectionList.length"
      @selection-change="handleSelectionChange"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <add-class-dialog ref="addClassDialog" @savesuccess="loadData"></add-class-dialog>
  </div>
</template>
<script>
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import OpreateBtnList from '../opreate/opreateBtnList.vue'
import AddClassDialog from '../opreate/components/addClassDialog.vue'
import { EventBus } from '@/designModule/js/utils/eventBus'
export default {
  name: 'item-classification-all',
  components: {
    AccessoryUpload,
    OpreateBtnList,
    AddClassDialog
  },
  data() {
    return {
      // //新增编辑弹窗控制
      // calssVisible: false,
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      fileList: [],
      selectionList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 100 // minWidth/width
          }
        },
        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑信息',
            //   icon: 'el-icon-edit',
            func: (row, index, tableData) => {
              this.$refs.addClassDialog.editClass(row)
            }
          }
        ],
        columns: [
          {
            label: '分类名称',
            minWidth: 250,
            align: 'center',
            prop: 'name'
          },
          {
            label: '分类描述',
            align: 'center',
            minWidth: 80,
            prop: 'description'
          },
          {
            label: '下属邮件数',
            align: 'center',
            minWidth: 80,
            prop: 'docexFileNum'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '分类名称',
            prop: 'className',
            type: 'input'
          },
          {
            label: '分类描述',
            prop: 'classDescription',
            type: 'input'
          }
        ]
      },
      btnData: [
        { btnName: '新增', btnCode: 'to-addclass', btnStyle: 'primary' },
        { btnName: '删除', btnCode: 'to-delclass', btnStyle: 'primary' }
      ],
      btnId: null
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    oprate(val) {
      if (val === 'to-addclass') {
        //新增分类
        this.addClass()
      } else if (val === 'to-delclass') {
        //删除分类
        this.delClass()
      }
    },
    addSuccess() {
      this.loadData()
      EventBus.$emit('setEmailClassList')
    },
    //删除分类
    delClass() {
      this.$confirm('是否确定删除此分类?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const idList = this.selectionList.map(i => i.id)
          this.$commonPost('email', 'deleteLabelByIdList', idList).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              this.$message.success('事项分类删除成功')
              this.loadData()
              EventBus.$emit('setEmailClassList')
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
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
    handleClick() {},
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      // EventBus.$emit('setEmailClassList', this.tableOption.table.data)
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        name: this.formOption.formData.className,
        description: this.formOption.formData.classDescription
      }
      this.$commonGet('email', 'itemClassificationAll', params).then(res => {
        if (res.code == 200 && res.result) {
          console.log(res.result)
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
          // EventBus.$emit('setEmailClassList', this.tableOption.table.data)
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    handleSelectionChange(row) {
      console.log(row)
      this.selectionList = row
      this.btnId = row.map(i => i.id)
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
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
</style>
