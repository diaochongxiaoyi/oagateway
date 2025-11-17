<template>
  <div class="db-setting-wrap" @click.stop>
    <el-form ref="form" :model="config" label-width="100px" label-position="left" class="setting-body">
      <div class="data-setting-box">
        <card-title title="导航样式" style="color: black">
          <el-row>
            <el-col :span="24" class="my-col">
              <el-radio v-model="type" label="0" border> 样式一（标准） </el-radio>
            </el-col>
          </el-row>
          <br />
          <br />
          <el-row>
            <el-col :span="24" class="my-col">
              <el-radio v-model="type" label="1" border> 样式二（左右留白） </el-radio>
            </el-col>
          </el-row>
          <br />
          <br />
          <el-row>
            <el-col :span="24" class="my-col">
              <el-radio v-model="type" label="2" border> 样式三（无菜单） </el-radio>
            </el-col>
          </el-row>
          <br />
          <br />
          <el-row>
            <el-col :span="24" class="my-col">
              <el-radio v-model="type" label="3" border> 样式四（左侧菜单） </el-radio>
            </el-col>
          </el-row>
        </card-title>
        <card-title title="基本信息" style="color: black">
          <tr-block-form :span-size="basicSpanSize" :form-items="basicFormItems" :data="config.customize" style="width: 100%">
            <template #title>
              <el-col :span="24">
                <el-input v-model="config.customize.title.text" maxlength="20" />
              </el-col>
            </template>
            <template #fontColor>
              <el-col :span="24">
                <color-picker v-model="config.customize.title.color" placeholder="请选择字体颜色" />
              </el-col>
            </template>
            <template #fontSize>
              <el-col :span="24">
                <el-input-number v-model="config.customize.title.fontSize" placeholder="请输入字体大小" :min="0" :max="80" />
              </el-col>
            </template>
            <template #fontWeight>
              <el-col :span="24">
                <el-input-number
                  v-model="config.customize.title.fontWeight"
                  placeholder="请输入字体权重"
                  :step="50"
                  :min="100"
                  :max="900"
                />
              </el-col>
            </template>
            <template #welcome>
              <el-col :span="24">
                <el-input v-model="config.customize.welcome.text" maxlength="30" />
              </el-col>
            </template>
            <template #fontColorWel>
              <el-col :span="24">
                <color-picker v-model="config.customize.welcome.color" placeholder="请选择字体颜色" />
              </el-col>
            </template>
            <template #fontSizeWel>
              <el-col :span="24">
                <el-input-number v-model="config.customize.welcome.fontSize" placeholder="请输入字体大小" :min="0" :max="80" />
              </el-col>
            </template>
            <template #fontWeightWel>
              <el-col :span="24">
                <el-input-number
                  v-model="config.customize.welcome.fontWeight"
                  placeholder="请输入字体权重"
                  :step="50"
                  :min="100"
                  :max="900"
                />
              </el-col>
            </template>
          </tr-block-form>
        </card-title>
        <card-title title="导航背景" style="color: black">
          <div>
            <el-form>
              <el-row>
                <el-col>
                  <el-form-item
                    v-for="(item, index) in config.customize.height"
                    v-show="type == index"
                    :key="index"
                    label="导航高度:"
                    label-width="100px"
                  >
                    <el-input-number v-model="config.customize.height[index]" placeholder="请输入导航高度" :step="1" :min="1" :max="960" />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
          <div style="margin-left: 30px">
            <el-radio-group v-model="config.customize.backgroundType">
              <el-radio label="color">背景色</el-radio>
              <el-radio label="image">自定义背景图</el-radio>
            </el-radio-group>
            <template v-if="config.customize.backgroundType === 'color'">
              <br />
              <br />
              <color-picker v-model="config.customize.backgroundColor" placeholder="请导航背景颜色" />
            </template>
            <template v-else>
              <br />
              <br />
              <p class="tip"><span>1、建议上传尺寸1920*180px，且不超过1M大小的JPG或PNG图片；</span></p>
              <p class="tip"><span>2、为保证展示效果，当浏览器窗口缩小时，背景图两边会被裁切，建议将重要内容放置于安全区内。</span></p>
              <br />
              <el-form>
                <accessory-upload
                  v-model="config.customize.backgroundImage"
                  title=""
                  :limit="1"
                  show-upload
                  accept=".jpg,.jpeg,.png"
                  @updateFileData="setBackgroundImage"
                ></accessory-upload>
              </el-form>
            </template>
          </div>
        </card-title>
        <card-title title="菜单管理" style="padding-bottom: 20px; color: black">
          <tr-block-form :span-size="basicSpanSize" :form-items="menuFormItems" :data="config.customize">
            <template #firstMenu>
              <el-col :span="24">
                <el-form-item label="选中" label-width="60px">
                  <color-picker v-model="config.customize.firstMenuColorSelect" placeholder="请选择一级菜单选中颜色" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="未选中" label-width="60px">
                  <color-picker v-model="config.customize.firstMenuColor" placeholder="请选择一级菜单颜色" />
                </el-form-item>
              </el-col>
            </template>
            <template #secondMenu>
              <el-col :span="24">
                <el-form-item label="选中" label-width="60px">
                  <color-picker v-model="config.customize.secondMenuColorSelect" placeholder="请选择二级菜单选中颜色" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="未选中" label-width="60px">
                  <color-picker v-model="config.customize.secondMenuColor" placeholder="请选择二级菜单颜色" />
                </el-form-item>
              </el-col>
            </template>
            <!-- <el-row>
              <el-col :span="4">
                <el-form-item label="一级菜单：" label-width="85px" style="width: 85px"></el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item label="选中" label-width="60px">
                  <color-picker v-model="config.customize.firstMenuColorSelect" placeholder="请选择一级菜单选中颜色" />
                </el-form-item>
              </el-col>
              <el-col :span="4"> </el-col>
              <el-col :span="20">
                <el-form-item label="未选中" label-width="60px">
                  <color-picker v-model="config.customize.firstMenuColor" placeholder="请选择一级菜单颜色" />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="二级菜单：" label-width="85px" style="width: 85px"></el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item label="选中" label-width="60px">
                  <color-picker v-model="config.customize.secondMenuColorSelect" placeholder="请选择二级菜单选中颜色" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="未选中" label-width="60px">
                  <color-picker v-model="config.customize.secondMenuColor" placeholder="请选择二级菜单颜色" />
                </el-form-item>
              </el-col>
            </el-row> -->
          </tr-block-form>
        </card-title>
        <!-- <el-button style="margin-left: 20%; width: 25%" type="primary" @click="back"> 返回</el-button> -->
        <!-- <el-button style="margin-left: 35%; width: 30%" type="primary" @click="saveDesign"> 保存设计</el-button> -->
      </div>
    </el-form>
  </div>
</template>
<script>
// import { isEmpty, cloneDeep } from 'lodash'
import { mapState } from 'vuex'
import CardTitle from '@/components/CardTitle'
import NavMenuDialog from './NavMenuDialog.vue'
import _ from 'loadsh'
import { base64ToFile } from '@/utils'
import { toPng } from 'html-to-image'
import AccessoryUpload from '@/components/AccessoryUpload'
import { getDictionaryListFromType, getDictName } from '@/utils'
import BgImgDialog from '@/components/BgImgDialog.vue'
export default {
  name: 'style-setting',
  components: {
    CardTitle,
    AccessoryUpload,
    BgImgDialog
  },
  data() {
    return {
      allSys: [],
      isAdd: true,
      logoUrl: '',
      name: '',
      id: '',
      code: '',
      // 预设文字色
      predefineColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32'],
      editIndex: -1,
      basicSpanSize: 1,
      type: '0',
      activeMenu: '0',
      dragIndex: '',
      dragItem: '',
      isInit: false,
      state: 0,
      menuId: null,
      oldMenuList: null,
      config: {
        customize: {
          backgroundColor: 'rgba(46, 145, 249, 1)',
          backgroundType: 'color',
          backgroundImage: [],
          height: [180, 180, 180, 180],
          showAside: true,
          logo: [],
          title: {
            text: '显示名称',
            fontSize: 24,
            fontWeight: 400,
            color: '#fff'
          },
          welcome: {
            text: '欢迎欢迎',
            fontSize: 14,
            fontWeight: 300,
            color: 'rgba(255, 255, 255, 1)'
          },
          textColor: 'rgba(255, 255, 255, 0.8)',
          menuColor: 'rgba(84, 92, 100, 1)',
          activeTextColor: 'rgba(255, 255, 255, 1)',
          firstMenuColor: 'rgba(255,255,255,0)',
          firstMenuColorSelect: 'rgba(255,255,255,0)',
          secondMenuColor: 'rgba(255,255,255,0)',
          secondMenuColorSelect: 'rgba(255,255,255,0)'
        }
      },
      basicFormItems: [
        {
          label: '显示名称：',
          slotName: 'title',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '字体颜色：',
          slotName: 'fontColor',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '字体大小：',
          slotName: 'fontSize',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '字体权重：',
          slotName: 'fontWeight',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '欢迎语：',
          slotName: 'welcome',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '字体颜色：',
          slotName: 'fontColorWel',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '字体大小：',
          slotName: 'fontSizeWel',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '字体权重：',
          slotName: 'fontWeightWel',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '上传LOGO：',
          component: AccessoryUpload,
          prop: 'logo',
          bind: {
            title: '',
            limit: 1,
            showUpload: this.type !== 'view',
            accept: '.jpg,.jpeg,.png'
          },
          //x
          event: {
            updateFileData: val => {
              this.config.customize.logo = val
            }
          },
          span: 3
        }
      ],
      menuFormItems: [
        {
          label: '一级菜单：',
          slotName: 'firstMenu',
          rules: [{ required: false }]
        },
        {
          label: '二级菜单：',
          slotName: 'secondMenu',
          rules: [{ required: false }]
        }
      ]
    }
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      navConfig: state => state.dashboard.activeItemConfig
    }),
    appCode: {
      get() {
        return this.$store.state.dashboard.pageInfo.appCode
      }
    },
    pageCode() {
      return this.$route.query.code
    }
  },
  watch: {
    'config.customize': {
      handler(val) {
        this.save()
      },
      deep: true
    },
    type: {
      handler(val) {
        this.save()
      },
      deep: true
    }
  },
  mounted() {
    if (this.pageInfo.pageConfig.navConfig && this.pageInfo.pageConfig.navConfig.config) {
      const config = JSON.parse(this.pageInfo.pageConfig.navConfig.config)
      if (config) {
        this.config.customize = config.config.customize
        this.type = String(config.type)
      } else {
        this.config.customize = this.navConfig.config.customize
        this.type = String(this.navConfig.type)
      }
    } else {
      this.config.customize = this.navConfig.config.customize
      this.type = String(this.navConfig.type)
    }
  },
  methods: {
    setImage(val) {
      this.addDialogOption.addForm.icon = val.filePath
    },
    // 获取全部系统
    getAllSys() {
      this.$commonGet('base', 'getAllSys').then(res => {
        this.addDialogOption.listTypes.systemList = res.result
      })
    },
    back() {
      this.$emit('updateRightVisiable', false)
    },
    save() {
      let config = JSON.parse(this.pageInfo.pageConfig.navConfig.config)
      if (config && config !== 'null') {
        config.config.customize = this.config.customize
        config.type = String(this.type)
      } else {
        config = _.clone(this.navConfig)
        config.config.customize = this.config.customize
        config.type = String(this.type)
      }
      console.log('backConfig', config)
      // this.$store.state.dashboard.pageInfo.pageConfig.navConfig.config = _.cloneDeep(JSON.stringify(config))
      // this.$store.state.dashboard.pageInfo.pageConfig.navConfig.config = _.cloneDeep(JSON.stringify(config))
      this.$store.state.dashboard.pageInfo.pageConfig.navConfig.config = JSON.stringify(config)
    },
    saveDesign() {
      this.save()
      // const file = base64ToFile(this.config.customize.backgroundImage, this.name)
      // const fileData = new FormData()
      // fileData.append('file', file)
      // const res = this.$commonPost('common', 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
      // if (res.code === 200) {
      //   this.logoUrl = res.result.filePath
      //   this.save()
      // } else {
      //   this.save()
      // }
    },
    getSysName(url) {
      const temp = this.addDialogOption.listTypes.systemList.filter(o => o.entry === url)
      if (temp.length > 0) {
        return temp[0].sysname
      } else {
        return ''
      }
    },
    setBackgroundImage(val) {
      this.config.customize.backgroundImage = val
    },
    changeState(row) {
      if (row.state === '1') {
        row.state = '0'
      } else {
        row.state = '1'
      }
    },
    changeMenu(row) {
      this.isAdd = false
      if (row.sortNum.includes('.')) {
        this.editIndex = Number(row.sortNum.split('.')[0])
      } else {
        this.editIndex = -1
      }
      this.addDialogOption.addForm = row
      this.addDialogOption.addDialogVisible = true
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../../../../../designModule/assets/style/settingWrap.scss';
.add-filter-box {
  position: relative;
  .add-filter {
    margin-left: 100px;
  }
  .add-filter-btn {
    position: absolute;
    top: 0;
  }
}
.form {
  padding: 12px;
}
::v-deep .el-tag__close.el-icon-close::before {
  color: #fff;
}
::v-deep .el-tag__close.el-icon-close {
  top: -1px;
  &:hover {
    background-color: var(--db-el-color-primary);
  }
}
.opt-wrap {
  margin-top: 10px;
}

.link-set-item {
  position: relative;
  border: 1px solid #f5f7fa;
  padding: 30px 16px 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin: 10px;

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
// 修改设置面板样式
.data-setting-box {
  .data-setting-data-box {
    .lc-field-head {
      height: 30px;
      background-color: var(--db-el-background-3);
      .lc-field-title {
        position: relative;
        padding-left: 12px;
        line-height: 30px;
        height: 30px;
        &:after {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          content: '';
          width: 4px;
          height: 14px;
          background-color: var(--db-el-color-primary);
        }
      }
    }
  }
}
/* 修改el-checkbox整体样式 */
.custom-checkbox .el-checkbox__inner {
  border-radius: 50%;
  width: 20px;
  height: 20px;
}

/* 修改选中状态下内部复选标记样式 */
.custom-checkbox .el-checkbox__original > .el-checkbox__input:checked + .el-checkbox__label .el-checkbox__inner::after {
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
}
.leftContainer {
  height: calc(100vh - var(--height));
  width: 100%;
}
.tip {
  visibility: inherit;
  font-family: 'Arial', sans-serif;
  font-weight: 400;
  font-style: normal;
  font-size: 13px;
  letter-spacing: normal;
  line-height: normal;
  text-align: left;
  color: #606266;
  word-wrap: break-word;
  text-transform: none;
  margin: 0px;
  text-rendering: optimizeLegibility;
  -webkit-font-feature-settings: 'kern';
  font-kerning: normal;
}
.my-col {
  width: 100%;
  padding: 0 20px;
  .el-radio {
    width: 100%;
  }
}
</style>
