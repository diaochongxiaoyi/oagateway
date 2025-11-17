<template>
  <div class="db-setting-wrap">
    <!-- <el-tabs>
      <el-tab-pane label="内容"> -->
    <el-form ref="form" :model="config" label-width="90px" label-position="left" class="setting-body">
      <div class="setting-inner-wrap">
        <el-form :model="config.customize" label-position="left" class="setting-body" label-width="90px">
          <setting-title>内容</setting-title>
          <div class="lc-field-body">
            <el-form-item label="显示方式" prop="row">
              <el-input-number v-model="config.customize.row" :min="0"></el-input-number>
            </el-form-item>
            <div v-for="(link, index) in config.customize.linkList" :key="index" class="link-set-item">
              <el-form-item label="名称" :rules="rules.name" :prop="'linkList.' + index + '.name'">
                <el-input v-model="link.name" type="text" />
              </el-form-item>
              <el-form-item label="快捷方式类型" :rules="rules.moduleType" :prop="'linkList.' + index + '.moduleType'">
                <el-input :value="transName(link.moduleType)" readonly>
                  <i slot="suffix" class="el-input__icon el-icon-edit" @click="setLink(index)" />
                </el-input>
              </el-form-item>
              <el-form-item v-if="link.moduleType === 2" label="链接地址" :rules="rules.url" :prop="'linkList.' + index + '.url'">
                <el-input v-model="link.url" type="text" readonly />
              </el-form-item>
              <el-form-item
                v-if="link.moduleType === 0"
                label="对用应用"
                :rules="rules.referenceName"
                :prop="'linkList.' + index + '.referenceName'"
              >
                <el-input v-model="link.referenceName" type="text" readonly />
              </el-form-item>
              <el-form-item
                v-if="link.moduleType === 1"
                label="业务系统"
                :rules="rules.referenceName"
                :prop="'linkList.' + index + '.referenceName'"
              >
                <el-input v-model="link.referenceName" type="text" readonly />
              </el-form-item>
              <el-form-item
                v-if="link.moduleType === 3"
                label="门户界面"
                :rules="rules.referenceName"
                :prop="'linkList.' + index + '.referenceName'"
              >
                <el-input v-model="link.referenceName" type="text" readonly />
              </el-form-item>
              <el-form-item
                v-if="link.moduleType === 4"
                label="指向流程"
                :rules="rules.referenceName"
                :prop="'linkList.' + index + '.referenceName'"
              >
                <el-input v-model="link.referenceName" type="text" readonly />
              </el-form-item>
              <el-form-item label="打开方式">
                <el-select v-model="link.target" class="db-el-select" popper-class="db-el-select" placeholder="请选择打开方式" clearable>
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
              <el-form-item label="图标选择" label-width="100px">
                <el-row v-if="link.icon && link.icon.includes('://')">
                  <el-col>
                    <el-image style="width: 50px; height: 50px" :src="link.icon" fit="cover" />
                  </el-col>
                  <el-col>
                    <el-button type="primary" @click="iconSelect(link, index)">重新选择</el-button>
                  </el-col>
                </el-row>
                <el-button v-else type="primary" @click="iconSelect(link, index)"> 选择图片 </el-button>
              </el-form-item>
              <div class="opt-wrap">
                <el-button type="default" @click="addLinkIcon(index)"> 新增 </el-button>
                <el-button type="default" :disabled="config.customize.linkList.length === 1" @click="delLink(index)"> 删除 </el-button>
                <el-button type="default" icon="el-icon-bottom" @click="down(index)" />
                <el-button type="default" icon="el-icon-top" @click="up(index)" />
              </div>
            </div>
          </div>
        </el-form>
      </div>
    </el-form>
    <bg-img-dialog ref="bgImg" :img="selectImg" type="porlet_icon" img-type="icon" @imgUrl="setImage" />
    <link-select ref="selectLink" @confirm="confirmLink"> </link-select>
    <!-- </el-tab-pane>
    </el-tabs> -->
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import LinkSelect from '@/designModule/LinkSelect/index.vue'
import BgImgDialog from '@/components/BgImgDialog.vue'
export default {
  name: 'bar-setting',
  components: {
    SettingTitle,
    BgImgDialog,
    LinkSelect
  },
  data() {
    return {
      selectIndex: -1,
      selectImg: [],
      rules: {
        // name: [
        //   { required: true, message: '请输入名称', trigger: 'blur' }
        // ],
        // url: [
        //   { required: true, message: '请输入链接地址', trigger: 'blur' },
        //   // { type: 'url', message: '请输入正确的链接地址', trigger: 'blur' }
        // ]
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
  watch: {},
  mounted() {},
  methods: {
    transName(moduleType) {
      if (moduleType === 0) {
        return '内部应用'
      } else if (moduleType === 1) {
        return '业务系统'
      } else if (moduleType === 2) {
        return '第三方链接'
      } else if (moduleType === 3) {
        return '门户页面'
      } else if (moduleType === 4) {
        return '发起流程'
      }
    },
    setLink(index) {
      this.selectIndex = index
      this.$refs.selectLink.show('edit', this.config.customize.linkList[index])
    },
    confirmLink(data) {
      this.config.customize.linkList[this.selectIndex].referenceName = data.referenceName
      this.config.customize.linkList[this.selectIndex].moduleType = data.moduleType
      this.config.customize.linkList[this.selectIndex].referenceBiz = data.referenceBiz
      this.config.customize.linkList[this.selectIndex].url = data.url
      this.config.customize.linkList[this.selectIndex].referenceSys = data.referenceSys
    },
    iconSelect(link, index) {
      this.selectImg = [{ filePath: link.icon }]
      this.selectIndex = index
      this.$nextTick(() => {
        this.$refs['bgImg'].init()
      })
    },
    addLinkIcon(index) {
      this.config.customize.linkList.splice(index + 1, 0, {
        name: '',
        url: '',
        moduleType: 2,
        referenceBiz: '',
        referenceName: '',
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        icon: '17A发送', // 图标
        iconColor: '#007aff' // 图标颜色
      })
    },
    setImage(val) {
      this.config.customize.linkList[this.selectIndex].icon = val.filePath
    },
    delLink(index) {
      this.config.customize.linkList.splice(index, 1)
      this.$forceUpdate()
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
    up(index) {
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
