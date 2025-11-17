<!--
 * @Descripttion: header
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-31 15:35:44
-->

<template>
  <div style="padding: 0 20px">
    <card-title title="导航栏预览" style="background-color: #ededed">
      <div id="preview">
        <navigation-base :config="config" :type="type" :menu-list="menuList"></navigation-base>

        <!-- 左侧菜单栏 -->
        <el-container v-if="type === '3'" :style="leftContainerCss" :class="{ leftContainer: type == 3 && config.customize.height }">
          <left-menu
            :style="{ position: 'static', backgroundColor: config.customize.menuColor }"
            class="my-sidebar-container"
            :is-collapse="!config.customize.showAside"
            :menu-list="menuList"
            :background-color="config.customize.menuColor"
            :text-color="config.customize.textColor"
            :active-text-color="config.customize.activeTextColor"
            :first-menu-color="config.customize.firstMenuColor"
            :first-menu-color-select="config.customize.firstMenuColorSelect"
            :second-menu-color="config.customize.secondMenuColor"
            :second-menu-color-select="config.customize.secondMenuColorSelect"
          />
        </el-container>
      </div>
    </card-title>
    <card-title title="导航样式">
      <el-row>
        <el-col :span="3" class="my-col">
          <el-radio v-model="type" label="0" border> 样式一（标准） </el-radio>
        </el-col>
        <el-col :span="20">
          <el-image style="height: 200px; width: 100%" :src="require('./images/nav1.png')"> </el-image>
        </el-col>
      </el-row>
      <br />
      <br />
      <el-row>
        <el-col :span="3" class="my-col">
          <el-radio v-model="type" label="1" border> 样式二（左右留白） </el-radio>
        </el-col>
        <el-col :span="20">
          <el-image style="height: 200px; width: 100%" :src="require('./images/nav2.png')"> </el-image>
        </el-col>
      </el-row>
      <br />
      <br />
      <el-row>
        <el-col :span="3" class="my-col">
          <el-radio v-model="type" label="2" border> 样式三（无菜单） </el-radio>
        </el-col>
        <el-col :span="20">
          <el-image style="height: 200px; width: 100%" :src="require('./images/nav3.png')"> </el-image>
        </el-col>
      </el-row>
      <br />
      <br />
      <el-row>
        <el-col :span="3" class="my-col">
          <el-radio v-model="type" label="3" border> 样式四（左侧菜单） </el-radio>
        </el-col>
        <el-col :span="20">
          <el-image style="height: 500px; width: 100%" :src="require('./images/nav4.png')"> </el-image>
        </el-col>
      </el-row>
    </card-title>
    <card-title title="基本信息">
      <tr-block-form :span-size="basicSpanSize" :form-items="basicFormItems" :data="config.customize" style="width: 100%">
        <template #title>
          <el-col :span="8">
            <el-input v-model="config.customize.title.text" maxlength="20" />
          </el-col>
          <el-col :span="6">
            <el-form-item label="字体颜色">
              <color-picker v-model="config.customize.title.color" placeholder="请选择字体颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="字体大小" label-width="100px">
              <el-input-number v-model="config.customize.title.fontSize" placeholder="请输入字体大小" :min="0" :max="80" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="字体权重" label-width="100px">
              <el-input-number v-model="config.customize.title.fontWeight" placeholder="请输入字体权重" :step="50" :min="100" :max="900" />
            </el-form-item>
          </el-col>
        </template>
        <template #welcome>
          <el-col :span="8">
            <el-input v-model="config.customize.welcome.text" maxlength="30" />
          </el-col>
          <el-col :span="6">
            <el-form-item label="字体颜色">
              <color-picker v-model="config.customize.welcome.color" placeholder="请选择字体颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="字体大小" label-width="100px">
              <el-input-number v-model="config.customize.welcome.fontSize" placeholder="请输入字体大小" :min="0" :max="80" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="字体权重" label-width="100px">
              <el-input-number
                v-model="config.customize.welcome.fontWeight"
                placeholder="请输入字体权重"
                :step="50"
                :min="100"
                :max="900"
              />
            </el-form-item>
          </el-col>
        </template>
      </tr-block-form>
    </card-title>
    <card-title title="导航背景">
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
    <card-title title="菜单管理" style="padding-bottom: 20px">
      <el-form>
        <el-row>
          <el-col :span="1">
            <el-form-item label="一级菜单：" label-width="85px" style="width: 85px"></el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="选中" label-width="60px">
              <color-picker v-model="config.customize.firstMenuColorSelect" placeholder="请选择一级菜单选中颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="未选中" label-width="60px">
              <color-picker v-model="config.customize.firstMenuColor" placeholder="请选择一级菜单颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="1">
            <el-form-item label="二级菜单：" label-width="85px" style="width: 85px"></el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="选中" label-width="60px">
              <color-picker v-model="config.customize.secondMenuColorSelect" placeholder="请选择二级菜单选中颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="未选中" label-width="60px">
              <color-picker v-model="config.customize.secondMenuColor" placeholder="请选择二级菜单颜色" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!-- <el-form>
        <el-row>
          <el-col :span="5">
            <el-form-item label="菜单背景色" label-width="100px">
              <color-picker v-model="config.customize.menuColor" placeholder="请选择菜单背景颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="文字色" label-width="100px">
              <color-picker v-model="config.customize.textColor" placeholder="请选择菜单颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="选中文字色" label-width="100px">
              <color-picker v-model="config.customize.activeTextColor" placeholder="请选择被选中菜单颜色" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form> -->
      <el-tabs v-model="activeMenu" class="menu-tab">
        <!-- <el-tab-pane label="集团菜单" name="first">集团菜单</el-tab-pane>
        <el-tab-pane label="公司菜单" name="second">公司菜单</el-tab-pane>
        <el-tab-pane label="部门菜单" name="third">部门菜单</el-tab-pane> -->
        <el-tab-pane v-for="(item, index) in menuSelectList" :key="item.type" :label="item.type" :name="String(index)">
          <transition-group name="drag" class="categoryList" tag="ul">
            <div
              v-for="(item2, indexCategory) in item.list"
              :key="item2.name"
              class="checkboxListBox"
              draggable="true"
              @drop="drop($event, item, indexCategory)"
              @dragover="dragover($event, indexCategory)"
              @dragstart="dragstart($event, item2, indexCategory)"
            >
              <card-title :title="item2.name">
                <transition-group name="drag" class="checkboxList" tag="ul">
                  <el-checkbox
                    v-for="(item3, indexCheck) in item2.moduleList"
                    :key="item3.name"
                    v-model="item3.isCheck"
                    :true-label="1"
                    :false-label="0"
                    class="custom-checkbox"
                    draggable="true"
                    @drop.native="drop($event, item2, indexCheck)"
                    @dragover.native="dragover($event, indexCheck)"
                    @dragstart.native="dragstart($event, item3, indexCheck)"
                    >{{ item3.name }}
                  </el-checkbox>
                </transition-group>
              </card-title>
            </div>
          </transition-group>
        </el-tab-pane>
      </el-tabs>
    </card-title>
    <!-- 旧版菜单管理 -->
    <!-- <card-title title="菜单管理">
      <el-form>
        <el-row>
          <el-col :span="5">
            <el-form-item label="菜单背景色" label-width="100px">
              <color-picker v-model="config.customize.menuColor" placeholder="请选择菜单背景颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="文字色" label-width="100px">
              <color-picker v-model="config.customize.textColor" placeholder="请选择菜单颜色" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="选中文字色" label-width="100px">
              <color-picker v-model="config.customize.activeTextColor" placeholder="请选择被选中菜单颜色" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <br />
      <el-row style="width: 100%">
        <el-button style="margin-left: 85%" icon="el-icon-plus" @click="addMenu()">新增菜单</el-button>
      </el-row>
      <el-table
        :data="menuList"
        style="width: 80%; margin-left: 10%"
        row-key="sortNum"
        border
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column prop="sortNum" label="排序" width="180"> </el-table-column>
        <el-table-column prop="name" label="菜单名称" width="180"> </el-table-column>
        <el-table-column label="菜单类型">
          <template slot-scope="scope">
            <span>{{ getDictName('menu_type', String(scope.row.type)) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="对应应用">
          <template slot-scope="scope">
            <span v-if="Number(scope.row.type) === 1">{{ getDictName('inner_app', scope.row.linkUrl) }}</span>
            <span v-if="Number(scope.row.type) === 2">{{ getSysName(scope.row.linkUrl) }}</span>
            <span v-if="Number(scope.row.type) === 3">{{ scope.row.linkUrl }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button type="text" @click="changeMenu(scope.row)"> 修改</el-button>
            <el-button type="text" @click="changeState(scope.row)"> {{ scope.row.state === '0' ? '启用' : '停用' }}</el-button>
            <el-button type="text" @click="deleteMenu(scope.row.sortNum)"> 删除</el-button>
            <el-button
              v-if="!scope.row.sortNum.includes('.') && Number(scope.row.type) === 0"
              type="text"
              @click="addChildMenu(scope.row.sortNum)"
            >
              新增子菜单</el-button
            >
            <i
              v-if="!isFirst(scope.row.sortNum)"
              class="el-icon-top"
              style="font-size: 20px; margin-left: 10px"
              @click="handleMenuUp(scope.row)"
            />
            <i
              v-if="!isLast(scope.row.sortNum)"
              class="el-icon-bottom"
              style="font-size: 20px; margin-left: 10px"
              @click="handleMenuDown(scope.row)"
            />
          </template>
        </el-table-column>
      </el-table>
      <br />
      <br />
    </card-title> -->
    <el-dialog
      show-close
      :close-on-click-modal="false"
      :title="addDialogOption.addDialogtitle"
      :visible.sync="addDialogOption.addDialogVisible"
      :width="addDialogOption.addDialogWidth"
    >
      <tr-block-form
        :span-size="addDialogOption.spanSize"
        :form-items="addDialogOption.addFormItems"
        :data="addDialogOption.addForm"
        :list-types="addDialogOption.listTypes"
      >
        <template #type>
          <el-radio v-model="addDialogOption.addForm.type" :label="0" :disabled="editIndex > -1">自定义菜单</el-radio>
          <el-radio v-model="addDialogOption.addForm.type" :label="1">内部应用</el-radio>
          <el-radio v-model="addDialogOption.addForm.type" :label="2">业务系统</el-radio>
          <el-radio v-model="addDialogOption.addForm.type" :label="3">第三方链接</el-radio>
        </template>
        <template #icon>
          <el-row v-if="addDialogOption.addForm.icon && addDialogOption.addForm.icon.includes('://')">
            <el-col>
              <el-image style="width: 50px; height: 50px" :src="addDialogOption.addForm.icon" fit="cover" />
            </el-col>
            <el-col>
              <el-button type="primary" @click="$refs['bgImg'].init()">重新选择</el-button>
            </el-col>
          </el-row>
          <el-button v-else type="primary" @click="$refs['bgImg'].init()"> 选择图片 </el-button>
        </template>
      </tr-block-form>
      <bg-img-dialog
        ref="bgImg"
        :img="[{ filePath: addDialogOption.addForm.icon }]"
        type="porlet_icon"
        img-type="icon"
        @imgUrl="setImage"
      />
      <span slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="
            addDialogOption.addDialogVisible = false
            addConfirm()
          "
          >保 存</el-button
        >
      </span>
    </el-dialog>
    <el-button style="margin-left: 38%; width: 8%" type="primary" @click="back"> 返回</el-button>
    <el-button style="margin-left: 5%; width: 8%" type="primary" @click="saveDesign"> 保存设计</el-button>
    <br />
    <br />
  </div>
</template>
<config>
  {
      "title": "导航设计",
      "hideMenu": true
  }
</config>
<script>
import _ from 'loadsh'
import { base64ToFile } from '@/utils'
import { toPng } from 'html-to-image'
import NavigationBase from './modules/navigation-base'
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload'
import { getDictionaryListFromType, getDictName } from '@/utils'
import BgImgDialog from '@/components/BgImgDialog.vue'
import leftMenu from './modules/leftMenu'
export default {
  name: 'navigation-designer',
  components: {
    CardTitle,
    NavigationBase,
    AccessoryUpload,
    leftMenu,
    BgImgDialog
  },
  data() {
    return {
      allSys: [],
      isAdd: true,
      organizationName: '',
      organizationId: null,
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
            fontSize: '24',
            fontWeight: '400',
            color: '#fff'
          },
          welcome: {
            text: '欢迎欢迎',
            fontSize: '14',
            fontWeight: '300',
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
          label: '欢迎语：',
          slotName: 'welcome',
          rules: [{ required: true, message: '请输入' }]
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
      menuList: [
        // {
        //   menuleaf: false,
        //   componenturl: '',
        //   menuurl: '',
        //   sysid: 67,
        //   children: [
        //     {
        //       menuleaf: false,
        //       componenturl: '',
        //       menuurl: '/design-manage/net-design/index',
        //       sysid: 67,
        //       name: '网页门户设计',
        //       icon: '',
        //       id: 6304,
        //       menuShow: true,
        //       requireurl: null
        //     },
        //     {
        //       menuleaf: true,
        //       componenturl: '',
        //       menuurl: '/design-manage/mobile-design/index',
        //       sysid: 67,
        //       name: '移动门户设计',
        //       icon: '',
        //       id: 6309,
        //       menuShow: true,
        //       requireurl: null
        //     }
        //   ],
        //   name: '门户管理',
        //   icon: '',
        //   id: 6303,
        //   menuShow: true,
        //   requireurl: null
        // }
      ],
      menuSelectList: [],
      addDialogOption: {
        addDialogtitle: '新建菜单',
        addDialogVisible: false,
        addDialogWidth: '700px',
        spanSize: 1,
        addForm: {
          type: 0,
          name: '',
          referenceName: '',
          linkUrl: '',
          state: '1',
          systemName: '',
          icon: ''
        },
        listTypes: {
          innerApp: getDictionaryListFromType('inner_app'),
          systemList: []
        },
        addFormItems: [
          {
            label: '菜单类型',
            slotName: 'type',
            rules: [{ required: true, message: '请输入' }]
          },
          {
            label: '菜单名称',
            prop: 'name',
            bind: {
              maxlength: 6
            },
            type: 'input',
            rules: [{ required: true, message: '请输入' }]
          },
          {
            label: '对应应用',
            prop: 'linkUrl',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'innerApp',
            show: () => {
              return this.addDialogOption.addForm.type === 1
            },
            rules: [{ required: false, message: '请选择' }]
          },
          {
            label: '业务系统',
            prop: 'linkUrl',
            type: 'select',
            labelKey: 'sysname',
            valueKey: 'entry',
            listTypeName: 'systemList',
            show: () => {
              return this.addDialogOption.addForm.type === 2
            },
            rules: [{ required: false, message: '请选择' }]
          },
          {
            label: '链接地址',
            prop: 'linkUrl',
            type: 'textarea',
            show: () => {
              return this.addDialogOption.addForm.type === 3
            },
            rules: [{ required: false, message: '请输入' }]
          },
          {
            label: '图标',
            slotName: 'icon',
            show: () => {
              return this.editIndex === -1
            }
          }
        ]
      }
    }
  },
  computed: {
    leftContainerCss() {
      return {
        '--height':
          (this.type || String(this.type) == 0) && this.config.customize.height
            ? this.config.customize.height[Number(this.type)] + 'px'
            : this.type == 3
            ? '150px'
            : '100px'
      }
    }
  },
  watch: {
    menuSelectList: {
      handler(val) {
        //修改模块state
        for (const item of val) {
          if (item.list) {
            for (const item2 of item.list) {
              item2.isCheck = item2.moduleList?.some(i => i.isCheck == 1) ? 1 : 0
            }
          }
        }
        //交换顺序
        // if (this.isInit) {
        //   const tempList = JSON.parse(JSON.stringify(this.menuSelectList))
        //   // console.log('this.isInit', val)
        //   tempList.forEach(item => {
        //     item.children = this.changeSort(item.children)
        //     item.children.forEach(item2 => {
        //       item2.children = this.changeSort(item2.children)
        //     })
        //   })
        //   this.menuSelectList = JSON.parse(JSON.stringify(tempList))
        //   this.isInit = false
        // }
        //menuList
        const list = []
        for (const item of this.menuSelectList) {
          for (const index in item.list) {
            if (item.list[index].isCheck == 1) {
              const temp = JSON.parse(JSON.stringify(item.list[index]))
              temp.sortNum = String(Number(list.length) + 1)
              // temp.menuIndex = index
              temp.state = String(temp.isCheck)
              // temp.moduleList.forEach((val, i) => {
              //   if (val.isCheck == '1') val.menuIndex = i
              // })
              temp.moduleList = temp.moduleList.filter(i => i.isCheck == 1)
              temp.moduleList = temp.moduleList.map((val, i) => ({
                ...val,
                state: String(val.isCheck),
                sortNum: temp.sortNum + '.' + String(i + 1),
                linkUrl: val.referenceUrl
              }))
              temp.children = temp.moduleList
              list.push(temp)
            }
          }
        }

        console.log('list', list)
        this.menuList = list
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.id = this.$route.query.id
      // 获取数据
      this.getAllMenu(this.id)
      // this.getInfoById(this.id)
      // this.getAllSys()
      // this.getMenuList(this.id)
    }
  },
  methods: {
    getDictName,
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
      if (!this.config.code) {
        this.save('isBack')
      }
      this.$store.dispatch('distoryTab', this.$route.fullPath)
      this.$router.push({
        path: '/navigationManage/navigation-list'
      })
    },
    normalizeMenuList(menu) {
      if (Array.isArray(menu) && menu.length && menu[0].type && menu[0].list) {
        return menu
      }
      if (Array.isArray(menu) && menu.length && menu[0].id) {
        const typeName = this.organizationName || ''
        return [
          {
            type: typeName,
            list: menu
          }
        ]
      }
      return []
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
    },
    getInfoById(id) {
      this.$commonGet('navigation', 'getInfoById', { id: id }).then(res => {
        if (res.code === 200) {
          if (res.result.menuList)
            this.menuList = res.result.menuList.map(item => {
              item.children = item.children ? item.children : []
              return item
            })
          // if (res.result.config) this.config = JSON.parse(res.result.config)
          if (res.result.config) {
            const configGet = JSON.parse(res.result.config)
            configGet.customize = { ...this.config.customize, ...configGet.customize }
            this.config = configGet
          }
          console.log('this.config', this.config)
          this.name = res.result.name

          this.type = String(res.result.type)
          this.code = res.result.code
        }
      })
    },
    getAllMenu(id) {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      // this.$commonGet('navigation', 'navDrapList', { navId: id })
      //   .then(resMenu => {
      //     if (resMenu.code === 200) {
      //       if (resMenu.result) {
      //         this.oldMenuList = resMenu.result
      //       }
      //     }
      //   }).finally(() => {
      this.$commonGet('navigation', 'getInfoById', { id: id, orgParentIds: orgParentIds }).then(res => {
        if (res.code === 200) {
          if (res.result) {
            if (res.result.config) {
              const configGet = JSON.parse(res.result.config)
              configGet.customize = { ...this.config.customize, ...configGet.customize }
              this.config = configGet
            }
            // console.log('this.config', this.config)
            this.name = res.result.name
            this.type = String(res.result.type)
            this.code = res.result.code
            this.organizationId = res.result.organizationId
            this.organizationName = res.result.organizationName
            if (res.result.menuList) this.menuSelectList = this.normalizeMenuList(res.result.menuList)
            else {
              this.$commonGet('navigation', 'allMenu', { orgParentIds: orgParentIds }).then(res => {
                if (res.code === 200) {
                  if (res.result) this.menuSelectList = res.result
                  console.log('allMenu', this.menuSelectList)
                }
              })
            }
            this.menuId = res.result.menu?.id ? res.result.menu.id : null
            this.id = res.result.menu?.navId ? res.result.menu.navId : res.result.id
            this.config.customize.secondMenuColorSelect = res.result.menu?.secondCheckColor
              ? res.result.menu.secondCheckColor
              : 'rgba(255,255,255,0)'
            this.config.customize.secondMenuColor = res.result.menu?.secondUncheckColor
              ? res.result.menu.secondUncheckColor
              : 'rgba(255,255,255,0)'
            this.state = res.result.menu?.state ? res.result.menu.state : 0
            this.config.customize.firstMenuColorSelect = res.result.menu?.topCheckColor
              ? res.result.menu.topCheckColor
              : 'rgba(255,255,255,0)'
            this.config.customize.firstMenuColor = res.result.menu?.topUncheckColor
              ? res.result.menu.topUncheckColor
              : 'rgba(255,255,255,0)'
            console.log('getMenuById', res.result)
            console.log('this.menuSelectList', this.menuSelectList)
          }
        }
      })
    },
    addMenu() {
      this.isAdd = true
      //直接新增需至editIndex为-1
      this.editIndex = -1
      this.openAddDialog(0)
    },
    openAddDialog(type) {
      // 还原
      this.addDialogOption.addForm = {
        type: type,
        name: '',
        referenceName: '',
        linkUrl: '',
        state: '1',
        icon: ''
      }
      this.addDialogOption.addDialogVisible = true
    },
    addChildMenu(sortNum) {
      this.editIndex = Number(sortNum) - 1
      this.openAddDialog(1)
      this.isAdd = true
    },
    deleteMenu(sortNum) {
      if (sortNum.includes('.')) {
        // 找到父节点
        const parent = sortNum.split('.')[0]
        const sort = sortNum.split('.')[1]
        console.log(sort)
        this.menuList[Number(parent) - 1].children.splice(Number(sort) - 1, 1)
        // 整理序号
        this.fixSort()
      } else {
        // 直接从menuList删除
        this.menuList.splice(Number(sortNum) - 1, 1)
        this.fixSort()
      }
    },
    isFirst(sortNum) {
      if (sortNum.includes('.')) {
        // 找到父节点
        const parent = sortNum.split('.')[0]
        const sort = sortNum.split('.')[1]
        if (sort === '1') return true
      } else {
        if (sortNum === '1') return true
      }
    },
    isLast(sortNum) {
      if (sortNum.includes('.')) {
        // 找到父节点
        const parent = sortNum.split('.')[0]
        const sort = sortNum.split('.')[1]
        if (Number(sort) === this.menuList[Number(parent) - 1].children.length) return true
      } else {
        if (Number(sortNum) === this.menuList.length) return true
      }
    },
    handleMenuUp(item) {
      const sortNum = item.sortNum
      if (sortNum.includes('.')) {
        // 找到父节点
        const parent = sortNum.split('.')[0]
        const sort = sortNum.split('.')[1]
        console.log(sort)
        this.menuList[Number(parent) - 1].children.splice(Number(sort) - 1, 1)
        this.menuList[Number(parent) - 1].children.splice(Number(sort) - 2, 0, item)
        // 整理序号
        this.fixSort()
      } else {
        this.menuList.splice(Number(sortNum) - 1, 1)
        this.menuList.splice(Number(sortNum) - 2, 0, item)
        this.fixSort()
      }
    },
    handleMenuDown(item) {
      const sortNum = item.sortNum
      if (sortNum.includes('.')) {
        // 找到父节点
        const parent = sortNum.split('.')[0]
        const sort = sortNum.split('.')[1]
        this.handleMenuUp(this.menuList[Number(parent) - 1].children[Number(sort)])
        // 整理序号
        this.fixSort()
      } else {
        this.handleMenuUp(this.menuList[Number(item.sortNum)])
        this.fixSort()
      }
    },
    fixSort() {
      this.menuList.map((item, index) => {
        item.sortNum = String(index + 1)
        if (item.children instanceof Array) {
          item.children.map((child, childIndex) => {
            child.sortNum = item.sortNum + '.' + String(childIndex + 1)
          })
        }
      })
    },
    addConfirm() {
      if (this.isAdd) {
        if (this.editIndex === -1) {
          this.menuList.push({ ...this.addDialogOption.addForm, sortNum: String(this.menuList.length + 1), children: [] })
        } else {
          const temp = this.menuList[this.editIndex].children
          temp.push({
            ...this.addDialogOption.addForm,
            sortNum: String(this.editIndex + 1) + '.' + String(temp.length + 1),
            children: []
          })
        }
      }
      this.addDialogOption.addDialogVisible = false
    },
    // save() {
    //   const config = {
    //     ...this.config,
    //     code: this.code,
    //     type: 'DH',
    //     id: this.id
    //   }
    //   this.$commonPost('navigation', 'design', {
    //     config: JSON.stringify(config),
    //     id: this.id,
    //     type: this.type,
    //     menuList: this.menuList,
    //     logoUrl: this.logoUrl
    //   }).then(resp => {
    //     if (resp.code === 200) {
    //       this.$router.push({
    //         path: '/navigationManage/navigation-list'
    //       })
    //     }
    //   })
    // },
    save(val) {
      const config = {
        ...this.config,
        code: this.code,
        type: 'DH',
        id: this.id
      }
      let menuParam = {
        config: JSON.stringify(config),
        code: this.code,
        id: this.id,
        logoUrl: this.logoUrl,
        type: this.type,
        menu: {
          secondCheckColor: this.config.customize.secondMenuColorSelect,
          secondUncheckColor: this.config.customize.secondMenuColor,
          state: this.state,
          topCheckColor: this.config.customize.firstMenuColorSelect,
          topUncheckColor: this.config.customize.firstMenuColor,
          menuList: this.menuSelectList
        }
      }
      if (this.menuId) {
        menuParam.menu.id = this.menuId
      }
      if (val && val == 'isBack') {
        menuParam = {
          config: JSON.stringify(config),
          code: this.code,
          id: this.id,
          logoUrl: this.logoUrl,
          type: this.type,
          menu: null,
          organizationId: this.organizationId,
          organizationName: this.organizationName
        }
      }
      this.$commonPost('navigation', 'saveNav', menuParam).then(resp => {
        if (resp.code === 200) {
          this.$router.push({
            path: '/navigationManage/navigation-list'
          })
        }
      })
    },
    //单个菜单转化为string传递给后端
    // menuToString(list) {
    //   const idsArray = []
    //   list = list.filter(item => item.state == '1')
    //   list.map(val => {
    //     idsArray.push(val.id)
    //     val.moduleList.filter(item => item.state == '1').map(val => idsArray.push(val.id))
    //   })
    //   const idsString = idsArray.join(',')

    //   // 去掉最后一个逗号
    //   const stringWithoutTrailingComma = idsString.endsWith(',') ? idsString.slice(0, -1) : idsString

    //   console.log(stringWithoutTrailingComma) // "1,2,3,4"
    //   return idsString
    // },
    saveDesign() {
      const node = document.getElementById('preview')
      toPng(node)
        .then(async dataUrl => {
          this.logoUrl = dataUrl
          const file = base64ToFile(dataUrl, this.name)
          const fileData = new FormData()
          fileData.append('file', file)
          const res = await this.$commonPost('common', 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
          if (res.code === 200) {
            this.logoUrl = res.result.filePath
            this.save()
          } else {
            this.save()
          }
        })
        .catch(() => {
          this.$message.warning('出现未知错误，请重试')
        })
    },
    //初始化menulist
    // initMenuList(menuListGet) {
    //   const that = this
    //   this.isInit = true
    //   // console.log('this.menuList', this.menuList)
    //   this.menuSelectList.forEach((item, index) => {
    //     item.list.forEach(item2 => {
    //       const temp = menuListGet[index].find(i => i == item2.id)
    //       if (temp) {
    //         // item2.state = '1'
    //         //手动添加v-model的绑定值，4否则无法变成响应式
    //         that.$set(item2, 'isCheck', 1)
    //         item2.moduleList.forEach(i => {
    //           const temp2 = menuListGet[index].find(val => val == i.id)
    //           if (temp2) {
    //             that.$set(i, 'isCheck', 1)
    //           }
    //         })
    //       }
    //     })
    //   })
    //   // const list = []
    //   // for (const item of this.menuSelectList) {
    //   //   for (const index in item.children) {
    //   //     if (item.children[index].state == '1') {
    //   //       const temp = JSON.parse(JSON.stringify(item.children[index]))
    //   //       temp.sortNum = String(Number(list.length) + 1)
    //   //       temp.children = temp.children.filter(i => i.state == '1')
    //   //       temp.children = temp.children.map((val, i) => ({ ...val, sortNum: temp.sortNum + '.' + String(i + 1) }))
    //   //       list.push(temp)
    //   //     }
    //   //   }
    //   // }
    //   // console.log(list)
    //   // this.menuList = list
    // },
    changeSort(list) {
      // debugger
      // 第一步：拆分数组
      const arrayWithSortNum = []
      const arrayWithoutSortNum = []

      list.forEach(item => {
        if (typeof item === 'object' && item.hasOwnProperty('sortNum')) {
          arrayWithSortNum.push(item)
        } else {
          arrayWithoutSortNum.push(item)
        }
      })

      // 第二步：对含有sortNum属性的数组进行排序
      arrayWithSortNum.sort((a, b) => a.sortNum - b.sortNum)
      const outList = []
      for (let i = 0; i < list.length; i++) {
        if (arrayWithoutSortNum.length > 0 && arrayWithoutSortNum[0].sortNum && i + 1 == arrayWithSortNum[0].sortNum) {
          outList.push(arrayWithSortNum.shift())
        } else {
          if (arrayWithoutSortNum.length > 0) outList.push(arrayWithoutSortNum.shift())
          else outList.push(arrayWithSortNum.shift())
        }
      }
      return outList
    },
    shuffle(Pitem) {
      Pitem = _.shuffle(Pitem)
    },
    dragstart(e, item, index) {
      e.stopPropagation()
      this.dragIndex = index
      this.dragItem = item
      // console.log('this.dragIndex', this.dragIndex)
      // console.log('this.dragItem', this.dragItem)
    },
    drop(e, Pitem, index) {
      e.preventDefault()
      e.stopPropagation()
      // console.log('Pitem', Pitem)
      // console.log('index', index)
      // 避免源对象触发自身的dragenter事件
      const children = Pitem.list ? Pitem.list : Pitem.moduleList
      if (this.dragIndex !== index && children.find(i => i.name == this.dragItem.name)) {
        this.shuffle(Pitem)
        const moving = children[this.dragIndex]
        children.splice(this.dragIndex, 1)
        children.splice(index, 0, moving)
        // 排序变化后目标对象的索引变成源对象的索引
        this.dragIndex = index
      }
    },
    dragover(e, index) {
      e.preventDefault()
      e.stopPropagation()
    }
  }
}
</script>
<style lang="scss" scoped>
// ::v-deep .el-radio__label {
//   font-size: 24px !important;
// }
::v-deep .menu-tab .el-tabs__nav {
  transform: translateX(-50%) !important;
  left: 50%;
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
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}
.checkboxList {
  list-style: none;
  .drag-move {
    transition: transform 0.3s;
  }
  .custom-checkbox {
    cursor: move;
  }
}
.categoryList {
  list-style: none;
  .drag-move {
    transition: transform 0.3s;
  }
  .checkboxListBox {
    cursor: move;
  }
}
</style>
