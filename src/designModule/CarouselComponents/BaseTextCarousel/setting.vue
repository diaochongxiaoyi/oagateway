<template>
  <div class="db-setting-wrap">
    <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules" class="setting-body">
      <setting-title>预置内容</setting-title>
      <tr-table
        table-name="TTableDemo"
        :table="baseTableOption.table"
        :data="baseTableOption.data"
        :row-buttons="baseTableOption.rowButtons"
        :top-buttons="baseTableOption.topButtons"
        :columns="baseTableOption.columns"
        :page-size="baseTableOption.pageSize"
        :page-num="baseTableOption.pageNum"
        :total="baseTableOption.total"
        show-pagination
      >
        <template #topButtons> </template>
      </tr-table>
      <setting-title>交互效果</setting-title>
      <el-form-item class="lc-field-body" label="轮播方式">
        <el-radio v-model="config.customize.autoplay" :label="true">自动轮播</el-radio>
        <el-radio v-model="config.customize.autoplay" :label="false">手动轮播</el-radio>
      </el-form-item>
      <el-form-item v-if="config.customize.autoplay" class="lc-field-body" label="轮播间隔">
        <el-radio v-model="config.customize.interval" :label="3">3s</el-radio>
        <el-radio v-model="config.customize.interval" :label="5">5s</el-radio>
        <el-radio v-model="config.customize.interval" :label="8">8s</el-radio>
        <el-radio v-model="config.customize.interval" :label="10">10s</el-radio>
        <el-input-number
          v-model="config.customize.interval"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="1"
          :step="1"
        />
      </el-form-item>
      <el-dialog title="内容" :visible.sync="dialogFormVisible" :close-on-click-modal="false">
        <el-form :disabled="ifEdite">
          <el-form-item label="文字标题：" label-width="80px" prop="customize.textTitleList">
            <el-input v-model="addList.inputTextTitle" placeholder="请输入文本标题"></el-input>
          </el-form-item>
          <el-form-item label="文本内容：" label-width="80px" prop="customize.textList">
            <el-input v-model="addList.inputTextArea" type="textarea" :autosize="{ minRows: 3, maxRows: 10 }" placeholder="请输入文本内容">
            </el-input>
          </el-form-item>
          <el-form-item label="日期选择" label-width="80px" prop="customize.dateList">
            <el-date-picker v-model="addList.dateValue" type="date" placeholder="选择日期" :picker-options="pickerOptions">
            </el-date-picker>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取 消</el-button>
          <el-button v-if="!ifEdite" type="primary" @click="addText">确 定</el-button>
        </div>
      </el-dialog>
    </el-form>
  </div>
</template>
<script>
import _ from 'lodash'
import { formatDate } from '@/utils/filters'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import DataSetting from '@/views/modules/design-manage/net-design/module/RightSetting/DataSetting'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    AccessoryUpload,
    DataSetting,
    IconPicker
  },
  data() {
    return {
      dragIndex: '',
      enterIndex: '',
      dialogFormVisible: false,
      selectValue: -1,
      fileList: [],
      showDateList: [],
      ifEdite: false,
      resetList: {
        dateValue: new Date(),
        inputTextTitle: '',
        inputTextArea: ''
      },
      addList: {
        dateValue: new Date(),
        inputTextTitle: '',
        inputTextArea: ''
      },
      changeList: {
        dateValue: new Date(),
        inputTextTitle: '',
        inputTextArea: ''
      },
      dateValue: new Date(),
      inputTextTitle: '',
      inputTextArea: '',

      pickerOptions: {
        shortcuts: [
          {
            text: '今天',
            onClick(picker) {
              picker.$emit('pick', new Date())
            }
          },
          {
            text: '昨天',
            onClick(picker) {
              const date = new Date()
              date.setTime(date.getTime() - 3600 * 1000 * 24)
              picker.$emit('pick', date)
            }
          },
          {
            text: '一周前',
            onClick(picker) {
              const date = new Date()
              date.setTime(date.getTime() - 3600 * 1000 * 24 * 7)
              picker.$emit('pick', date)
            }
          }
        ]
      },
      rules: {
        // 'customize.url': [
        //   { required: true, message: '请输入URL地址', trigger: 'blur' },
        //   // 地址校验
        //   {
        //     validator: (rule, value, callback) => {
        //       if (value) {
        //         const reg = /^(http|https):\/\/([\w.]+\/?)\S*/
        //         if (!reg.test(value)) {
        //           callback(new Error('请输入正确的URL地址'))
        //         } else {
        //           callback()
        //         }
        //       } else {
        //         callback()
        //       }
        //     },
        //     trigger: 'blur'
        //   }
        // ]
      },
      baseTableOption: {
        pageNum: 1, // 当前页
        pageSize: 10,
        total: 0, // 总数
        data: [],
        table: {
          // 第一列
          firstColumn: {
            keyField: 'id',
            type: 'index', // type 类型 index radio selection
            width: '50', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作栏',
            minWidth: 100 // minWidth/width
          }
        },
        // 行操作按钮
        rowButtons: [
          {
            name: '上移', // 按钮名称
            title: '上移', // 按钮提示
            icon: 'el-icon-top', // 按钮图标
            disabled: row => {
              return row._index == 0 ? true : false
            },
            func: (row, index, tableData) => {
              // 按钮点击事件
              this.clickUp(index)
            }
          },
          {
            name: '下移', // 按钮名称
            title: '下移', // 按钮提示
            icon: 'el-icon-bottom', // 按钮图标
            disabled: row => {
              return row._index == this.config.customize.textList.length - 1 ? true : false
            },
            func: (row, index, tableData) => {
              // 按钮点击事件
              this.clickDown(index)
            }
          },
          {
            name: '查看', // 按钮名称
            title: '查看信息', // 按钮提示
            icon: 'el-icon-view', // 按钮图标
            func: (row, index, tableData) => {
              this.ifEdite = true
              this.changeText(row, index)
            }
          },
          {
            name: '编辑',
            title: '编辑信息',
            icon: 'el-icon-edit',
            func: (row, index, tableData) => {
              this.ifEdite = false
              this.changeText(row, index)
            }
          },
          {
            name: '删除',
            title: '删除信息',
            icon: 'el-icon-delete',
            func: (row, index, tableData) => {
              this.deleteText(index)
            }
          }
        ],
        // 顶部操作按钮
        topButtons: [
          {
            name: '添加文本', // 按钮名称
            title: '新增文本', // 按钮提示
            type: 'primary', // 按钮类型
            func: () => {
              this.ifEdite = false
              this.selectValue = -1
              this.dialogFormVisible = true
              this.addList = this.listReset()
            }
          }
        ],
        // 表头数据
        columns: [
          {
            label: '标题',
            prop: 'title',
            minWidth: '100'
          },
          {
            label: '内容',
            prop: 'text',
            minWidth: '120'
          },
          { prop: 'date', label: '日期', minWidth: '100', sort: true }
        ]
      }
    }
  },
  computed: {
    config: {
      get() {
        return this.$store.state.dashboard.activeItemConfig
      },
      set(val) {
        this.$store.state.dashboard.activeItemConfig = val
      }
    }
    // showDateListNew() {
    //   return this.showDateList
    // }
  },
  watch: {
    'config.customize.textList': {
      handler(val) {
        this.baseTableOption.data = val
      },
      immediate: true, //true就表示会立即执行
      deep: true
    },
    'config.option.data': function (val) {
      console.log('resData', this.config.customize.resData)
      // console.log('data', this.config.opition.data)
    },
    'config.customize.resData': function (val) {
      console.log('config.customize.resData')
      if (this.config.option.data instanceof Array) {
        this.config.customize.showList = [...this.config.option.data, ...this.config.customize.textList]
      } else {
        this.config.customize.showList = [...this.config.customize.textList]
      }
      this.config.customize.showList.forEach((item, index) => {
        item.index = index
        item.delete = false
      })
      console.log('this.config.customize.showList', this.config.customize.showList)
    }
    // 'config.customize.textList': function (val) {
    //   this.config.customize.textTitleList.length = val.length
    // }
    // showDateListNew: {
    //   handler(newVal, oldVal) {
    //     console.log('oldVal', oldVal)
    //     console.log('newVal', newVal)
    //     // if (oldVal.length != 0) {
    //     //   for (const i in newVal) {
    //     //     if (newVal[i] != oldVal[i]) {
    //     //       this.$set(this.showDateListNew, i, newVal[i].getFullYear() + '.' + (newVal[i].getMonth() + 1) + '.' + newVal[i].getDate())
    //     //       this.$set(this.showDateList, i, this.showDateListNew[i])
    //     //       //   this.showDateList[i] = newVal[i]
    //     //       this.config.customize.date[i] = this.showDateList[i]
    //     //     }
    //     //   }
    //     // }
    //   }
    // }
  },
  created() {
    // this.showDateList = this.config.customize.date
  },
  mounted() {
    // this.showChangList(this.selectValue)
  },
  methods: {
    setImage(val) {
      this.config.customize.imageList = val
    },
    addText() {
      if (this.selectValue == -1) {
        this.config.customize.textList.push({
          title: this.addList.inputTextTitle,
          text: this.addList.inputTextArea,
          date:
            this.addList.dateValue.getFullYear() + '.' + (this.addList.dateValue.getMonth() + 1) + '.' + this.addList.dateValue.getDate()
        })
      } else {
        const temp = {
          title: this.addList.inputTextTitle,
          text: this.addList.inputTextArea,
          date:
            this.addList.dateValue.getFullYear() + '.' + (this.addList.dateValue.getMonth() + 1) + '.' + this.addList.dateValue.getDate()
        }
        this.$set(this.config.customize.textList, this.selectValue, temp)
      }

      this.addList = this.listReset()
      this.dialogFormVisible = false
    },
    listReset() {
      return _.cloneDeep(this.resetList)
    },
    // showChangList(val) {
    //   this.changeList.inputTextTitle = this.config.customize.textTitleList[val]
    //   this.changeList.inputTextArea = this.config.customize.textList[val]
    //   this.changeList.dateValue = new Date(this.config.customize.date[val])
    // },
    changeText(val, index) {
      this.dialogFormVisible = true
      this.addList.inputTextTitle = val.title
      this.addList.inputTextArea = val.text
      this.addList.dateValue = new Date(val.date)
      this.selectValue = index
    },
    deleteText(index) {
      this.config.customize.textList.splice(index, 1)
    },
    // changeText() {
    //   console.log(this.changeList)
    //   this.$set(this.config.customize.textTitleList, this.selectValue, this.changeList.inputTextTitle)
    //   this.$set(this.config.customize.textList, this.selectValue, this.changeList.inputTextArea)
    //   this.$set(
    //     this.config.customize.date,
    //     this.selectValue,
    //     this.changeList.dateValue.getFullYear() +
    //       '.' +
    //       (this.changeList.dateValue.getMonth() + 1) +
    //       '.' +
    //       this.changeList.dateValue.getDate()
    //   )
    // },
    dateChange(val, index) {
      this.$set(this.config.customize.date, index, val.getFullYear() + '.' + (val.getMonth() + 1) + '.' + val.getDate())
    },
    // 上移
    clickUp(index) {
      this.config.customize.textList.splice(
        index - 1,
        1,
        ...this.config.customize.textList.splice(index, 1, this.config.customize.textList[index - 1])
      )
    },
    // 下移
    clickDown(index) {
      this.config.customize.textList.splice(
        index,
        1,
        ...this.config.customize.textList.splice(index + 1, 1, this.config.customize.textList[index])
      )
    },
    shuffle() {
      this.config.customize.textList = this.$shuffle(this.config.customize.textList)
    },
    dragstart(index) {
      this.dragIndex = index
    },
    dragenter(e, index) {
      e.preventDefault()
      // 避免源对象触发自身的dragenter事件
      if (this.dragIndex !== index) {
        const moving = this.config.customize.textList[this.dragIndex]
        this.config.customize.textList.splice(this.dragIndex, 1)
        this.config.customize.textList.splice(index, 0, moving)
        // 排序变化后目标对象的索引变成源对象的索引
        this.dragIndex = index
      }
    },
    dragover(e, index) {
      e.preventDefault()
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';
.db-slider {
  .el-input-number__decrease {
    background: var(--db-el-background-1);
    border-right: 1px solid var(--db-background-1);
  }

  .el-input-number__increase {
    background: var(--db-el-background-1);
    border-left: 1px solid var(--db-background-1);
  }
}
.db-setting-wrap {
  padding-top: 16px;
  .el-form-item {
    margin-bottom: 10px !important;
  }
}
.lc-field-body {
}

.text-show-item {
  border: 1px solid #f5f7fa;
  padding: 30px 16px 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  color: #4a4a4a;
}
.text-setting-tabs ::v-deep .el-tabs__content {
  height: auto;
}
.list {
  list-style: none;
  .drag-move {
    transition: transform 0.3s;
  }
  .list-item {
    cursor: pointer;
    width: 100%;
    background: #409eff;
    border-radius: 4px;
    color: #fff;
    margin-bottom: 6px;
    height: 50px;
    line-height: 50px;
    text-align: center;
    &:active {
      cursor: move;
    }
  }
}
</style>
