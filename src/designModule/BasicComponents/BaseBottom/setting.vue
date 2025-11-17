<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-16 14:09:43
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" :model="config" label-width="100px" label-position="left" class="setting-body">
      <div>
        <slot name="top" />
        <el-form :model="config.customize" label-position="left" class="setting-body" label-width="100px">
          <setting-title>基本信息</setting-title>
          <div class="lc-field-body">
            <el-form-item label="字体样式">
              <el-select v-model="config.customize.fontFamily" placeholder="请选择">
                <el-option v-for="item in fontFamilyList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="字体大小">
              <el-input-number
                v-model="config.customize.fontSize"
                class="db-el-input-number"
                controls-position="right"
                :min="5"
                :max="50"
              />
            </el-form-item>
            <el-form-item label="字体粗细">
              <el-input-number
                v-model="config.customize.fontWeight"
                class="db-el-input-number"
                controls-position="right"
                :min="100"
                :max="900"
                :step="100"
              />
            </el-form-item>
            <el-form-item label="字体颜色">
              <div>
                <color-picker v-model="config.customize.fontColor" :predefine="predefineThemeColors" />
              </div>
            </el-form-item>
            <el-form-item label="背景颜色">
              <div>
                <color-picker v-model="config.customize.backgroundColor" :predefine="predefineThemeColors" />
              </div>
            </el-form-item>
            <!-- <el-form-item label="高度：">
              <el-input-number v-model="config.customize.height" class="db-el-input-number" :min="1" :max="960" :step="1"
            /></el-form-item> -->
            <!-- <el-form-item v-for="(item, index) in config.customize.baseInfoList" :key="index" :label="item.name">
              <el-input v-model="config.customize.baseInfoList[index].value" class="db-el-input" clearable />
            </el-form-item> -->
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
            <el-dialog title="内容" :visible.sync="dialogFormVisible" :close-on-click-modal="false">
              <el-form :disabled="ifEdite">
                <el-form-item label="标题：" label-width="80px" prop="customize.textTitleList">
                  <el-input v-model="addList.inputName" placeholder="请输入标题"></el-input>
                </el-form-item>
                <el-form-item label="内容：" label-width="80px" prop="customize.textTitleList">
                  <el-input v-model="addList.inputValue" placeholder="请输入内容"></el-input>
                </el-form-item>
              </el-form>
              <div slot="footer" class="dialog-footer">
                <el-button @click="dialogFormVisible = false">取 消</el-button>
                <el-button v-if="!ifEdite" type="primary" @click="addText">确 定</el-button>
              </div>
            </el-dialog>
          </div>
        </el-form>
      </div>
    </el-form>
  </div>
</template>
<script>
import _ from 'lodash'
import ColorPicker from '@/designModule/ColorPicker/index.vue'
import SettingTitle from '@/designModule/SettingTitle/index.vue'

// import { chartSettingMixins } from '@/designModule/js/mixins/chartSettingMixins'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    ColorPicker
  },
  //   mixins: [chartSettingMixins],
  data() {
    return {
      dialogFormVisible: false,
      ifEdite: false,
      selectValue: -1,
      resetList: {
        inputName: '',
        inputValue: ''
      },
      addList: {
        inputName: '',
        inputValue: ''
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
              return row._index == this.config.customize.baseInfoList.length - 1 ? true : false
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
            prop: 'name',
            minWidth: '100'
          },
          {
            label: '内容',
            prop: 'value',
            minWidth: '120'
          }
        ]
      },
      predefineThemeColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32'],
      fontFamilyList: [
        { label: '宋体', value: 'SimSun' },
        { label: '黑体', value: 'SimHei' },
        { label: '微软雅黑', value: 'Microsoft Yahei' },
        { label: '微软正黑体', value: 'Microsoft JhengHei' },
        { label: '楷体', value: 'KaiTi' },
        { label: '新宋体', value: 'NSimSun' },
        { label: '仿宋', value: 'FangSong' }
      ]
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
    },
    pageCode() {
      return this.$route.query.code
    }
  },
  watch: {
    'config.customize.baseInfoList': {
      handler(val) {
        this.baseTableOption.data = val
      },
      immediate: true, //true就表示会立即执行
      deep: true
    },
    'config.customize.fontColor': {
      handler(val) {
        console.log('color', val)
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    clickUp(index) {
      this.config.customize.baseInfoList.splice(
        index - 1,
        1,
        ...this.config.customize.baseInfoList.splice(index, 1, this.config.customize.baseInfoList[index - 1])
      )
    },
    // 下移
    clickDown(index) {
      this.config.customize.baseInfoList.splice(
        index,
        1,
        ...this.config.customize.baseInfoList.splice(index + 1, 1, this.config.customize.baseInfoList[index])
      )
    },
    addText() {
      if (this.selectValue == -1) {
        this.config.customize.baseInfoList.push({
          name: this.addList.inputName,
          value: this.addList.inputValue
        })
      } else {
        const temp = {
          name: this.addList.inputName,
          value: this.addList.inputValue
        }
        this.$set(this.config.customize.baseInfoList, this.selectValue, temp)
      }

      this.addList = this.listReset()
      this.dialogFormVisible = false
    },
    changeText(val, index) {
      this.dialogFormVisible = true
      this.selectValue = index
      this.addList.inputName = val.name
      this.addList.inputValue = val.value
    },
    deleteText(index) {
      this.config.customize.baseInfoList.splice(index, 1)
    },
    listReset() {
      return _.cloneDeep(this.resetList)
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';

.lc-field-body {
  padding: 12px 16px;
}
</style>
