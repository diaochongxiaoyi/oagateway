<template>
  <div class="db-setting-wrap">
    <div class="setting-inner-wrap">
      <tr-table
        table-name="TTableDemo"
        :table="baseTableOption.table"
        :data="config.customize.linkList"
        :row-buttons="baseTableOption.rowButtons"
        :top-buttons="baseTableOption.topButtons"
        :columns="baseTableOption.columns"
        :page-size="baseTableOption.pageSize"
        :page-num="baseTableOption.pageNum"
        :total="baseTableOption.total"
        show-pagination
        ><template #topButtons> </template>
      </tr-table>
    </div>
    <el-dialog title="内容" :visible.sync="dialogFormVisible" :close-on-click-modal="false">
      <el-form label-position="left" class="setting-body" label-width="90px">
        <el-form-item label="链接地址">
          <el-input v-model="addForm.url" :disabled="ifView" type="text" />
        </el-form-item>
        <el-form-item label="打开方式">
          <el-select
            v-model="addForm.target"
            :disabled="ifView"
            class="db-el-select"
            popper-class="db-el-select"
            placeholder="请选择打开方式"
            clearable
          >
            <el-option
              v-for="item in [
                { label: '当前窗口', value: '_self' },
                { label: '新窗口', value: '_blank' }
              ]"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="图片" label-width="100px" @click="setIndex(index)">
          <el-button v-if="addForm.src && addForm.src.length === 0" type="primary" @click="$refs.bgImg.init()"> 选择图片 </el-button>
          <el-row v-if="addForm.src && addForm.src.length > 0">
            <el-col>
              <el-image style="width: 200px; height: 100px" :src="addForm.src[0].filePath" fit="cover" />
            </el-col>
            <el-col>
              <el-button v-if="!ifView" type="primary" @click="$refs.bgImg.init()">重新选择</el-button>
            </el-col>
          </el-row>
          <!-- <accessory-upload
            v-model="addForm.src"
            :disabled="ifView"
            title=""
            :limit="1"
            show-upload
            accept=".jpg,.jpeg,.png"
            @updateFileData="setImage"
          ></accessory-upload> -->
        </el-form-item>
      </el-form>
      <bg-img-dialog ref="bgImg" :img="addForm.src" @imgUrl="setImage" />
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="addLink">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import { cloneDeep } from 'lodash'
import BgImgDialog from '@/components/BgImgDialog.vue'
export default {
  name: 'bar-setting',
  components: {
    SettingTitle,
    AccessoryUpload,
    BgImgDialog
  },
  data() {
    return {
      rules: {
        // name: [
        //   { required: true, message: '请输入名称', trigger: 'blur' }
        // ],
        // url: [
        //   { required: true, message: '请输入链接地址', trigger: 'blur' },
        //   // { type: 'url', message: '请输入正确的链接地址', trigger: 'blur' }
        // ]
      },
      ifView: false,
      ifEdite: false,
      selectValue: 0,
      dialogFormVisible: false,
      addForm: {
        url: '',
        target: '_blank',
        src: []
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
              return row._index == this.config.customize.linkList.length - 1 ? true : false
            },
            func: (row, index, tableData) => {
              // 按钮点击事件
              this.down(index)
            }
          },
          {
            name: '查看', // 按钮名称
            title: '查看信息', // 按钮提示
            icon: 'el-icon-view', // 按钮图标
            func: (row, index, tableData) => {
              this.ifEdite = false
              this.ifView = true
              this.changeLink(row)
            }
          },
          {
            name: '编辑',
            title: '编辑信息',
            icon: 'el-icon-edit',
            func: (row, index, tableData) => {
              this.ifEdite = true
              this.ifView = false
              this.changeLink(row, index)
            }
          },
          {
            name: '删除',
            title: '删除信息',
            icon: 'el-icon-delete',
            func: (row, index, tableData) => {
              this.deleteLink(index)
            }
          }
        ],
        // 顶部操作按钮
        topButtons: [
          {
            name: '添加链接', // 按钮名称
            title: '添加链接', // 按钮提示
            type: 'primary', // 按钮类型
            func: () => {
              this.ifEdite = false
              this.ifView = false
              this.selectValue = -1
              this.dialogFormVisible = true
              this.addForm = this.listReset()
            }
          }
        ],
        // 表头数据
        columns: [
          {
            label: '跳转地址',
            prop: 'url',
            minWidth: '100'
          },
          {
            label: '打开方式',
            prop: 'target',
            minWidth: '120',
            render: text => {
              if (text === '_blank') return <span>新窗口</span>
              else return <span>当前窗口</span>
            }
          }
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
  },
  watch: {
    'baseTableOption.data': function (val) {
      this.config.customize.linkList = val
    }
  },
  mounted() {},
  methods: {
    listReset() {
      return {
        url: '',
        target: '_blank',
        src: []
      }
    },
    setImage(val) {
      this.addForm.src = [val]
    },
    addLink() {
      if (this.ifEdite) {
        this.config.customize.linkList.splice(this.selectValue, 1, cloneDeep(this.addForm))
      } else {
        this.config.customize.linkList.push(cloneDeep(this.addForm))
      }
      this.dialogFormVisible = false
      this.addForm = this.listReset
    },
    deleteLink(index) {
      this.config.customize.linkList.splice(index, 1)
      this.$forceUpdate()
    },
    changeLink(row, index) {
      this.dialogFormVisible = true
      this.addForm = {
        url: row.url,
        src: row.src,
        target: row.target
      }
      this.ifEdite = true
      this.selectValue = index
    },
    down(index) {
      if (index === this.config.customize.linkList.length - 1) {
        return
      }
      const temp = this.config.customize.linkList[index]
      this.config.customize.linkList[index] = this.config.customize.linkList[index + 1]
      this.config.customize.linkList[index + 1] = temp
      this.config.customize.linkList.push({ id: 1 })
      this.config.customize.linkList.pop()
      this.$forceUpdate()
    },
    clickUp(index) {
      if (index === 0) {
        return
      }
      const temp = this.config.customize.linkList[index]
      this.config.customize.linkList[index] = this.config.customize.linkList[index - 1]
      this.config.customize.linkList[index - 1] = temp
      this.config.customize.linkList.push({ id: 1 })
      this.config.customize.linkList.pop()
      this.$forceUpdate()
    },
    handleClick(val) {
      this.$set(this, 'activeName', val.name)
    },
    // 取消
    close() {
      this.$emit('closeRightPanel')
    },
    showChooseIcon(link, index) {
      this.$refs.IconSelect[index].init({
        ...link,
        index
      })
    },
    chooseIcon(icon) {
      this.config.customize.linkList[icon.index].icon = icon.icon
      this.config.customize.linkList[icon.index].iconColor = icon.iconColor
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';
.db-setting-wrap {
  ::v-deep .el-form-item {
    margin-bottom: 14px !important;
  }
  .setting-inner-wrap {
    overflow: auto;
    padding: 0 8px;
  }
  .link-set-item {
    // position: relative;
    border: 1px solid #f5f7fa;
    padding: 30px 16px 10px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;

    .del-icon {
      cursor: pointer;
      position: absolute;
      right: 10px;
      top: 5px;
      font-size: 20px;
      color: #f00;
    }

    .opt-wrap {
      display: flex;
      justify-content: center;
    }
  }

  .add-link-btn {
    width: 100%;
  }

  ::v-deep.el-button--primary {
    span {
      margin: 0 auto;
    }
  }
}
</style>
