<template>
  <div>
    <el-dialog title="菜单选择" :visible.sync="dialogVisible" width="80%" append-to-body center>
      <el-tabs v-model="activeMenu" class="menu-tab" style="overflow: auto; height: 500px">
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
      <el-button style="margin-left: 45%; width: 10%" @click="getAllMenu">获取全部菜单</el-button>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="saveMenu">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'
import _ from 'lodash'
import CardTitle from '@/components/CardTitle'
export default {
  name: 'nav-menu-dialog',
  components: {
    CardTitle
  },
  data() {
    return {
      dialogVisible: false,
      activeMenu: '0',
      dragIndex: '',
      dragItem: '',
      menuList: [],
      menuSelectList: [],
      organizationId: null
    }
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      navConfig: state => state.dashboard.activeItemConfig,
      navConfigInfo: state => state.dashboard.pageInfo.pageConfig.navConfig.config
    })
  },
  watch: {
    dialogVisible: {
      handler(val) {
        if (val) {
          const pageNavConfig = JSON.parse(this.pageInfo.pageConfig.navConfig.config)
          // 优先使用组件内部保存的organizationId，其次使用路由参数
          const orgParentIds = this.$route.query.orgId || localStorage.getItem('organizationIdDH')
          this.$commonGet('menuManage', 'adminMenu', { orgId: orgParentIds }).then(res => {
            if (res.code === 200) {
              if (res.result) {
                this.menuSelectList = [
                  {
                    type: this.$route.query.orgName || '',
                    list: res.result.filter(i => i.state == 0)
                  }
                ]
                this.menuSelectList.forEach(i => {
                  i.list = i.list.filter(i2 => i2.state == 0)
                  i.list.forEach(i2 => (i2.moduleList = i2.moduleList.filter(i3 => i3.state == 0)))
                })
                for (const item of this.menuSelectList) {
                  if (item.list) {
                    for (const item2 of item.list) {
                      const temp1 = pageNavConfig.menuList.find(i => i.menuId == item2.id)
                      if (temp1) {
                        item2.moduleList = temp1.moduleList
                        item2.isCheck = item2.moduleList?.some(i => i.isCheck == 1) ? 1 : 0
                      }
                    }
                  }
                }
              }
            }
          })
        }
      },
      immediate: true
    },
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
    // navConfigInfo: {
    //   handler(val) {
    //     //修改模块state
    //   },
    //   deep: true,
    //   immediate: true
    // }
  },
  mounted() {
    if (this.id) {
      // 获取数据
      //   this.getAllMenu(this.id)
      // this.getInfoById(this.id)
      // this.getAllSys()
      // this.getMenuList(this.id)
    }
  },
  methods: {
    ...mapMutations('dashboard', ['changePageInfoNav']),
    saveMenu() {
      const list = []
      for (const item of this.menuSelectList) {
        for (const index in item.list) {
          if (item.list[index].isCheck == 1) {
            const temp = JSON.parse(JSON.stringify(item.list[index]))
            temp.sortNum = String(Number(list.length) + 1)
            // temp.menuIndex = index
            temp.state = String(temp.isCheck)
            temp.menuId = temp.id
            // temp.moduleList.forEach((val, i) => {
            //   if (val.isCheck == '1') val.menuIndex = i
            // })
            temp.moduleList = temp.moduleList.filter(i => i.isCheck == 1)
            temp.moduleList = temp.moduleList.map((val, i) => ({
              ...val,
              state: String(val.isCheck),
              sortNum: temp.sortNum + '.' + String(i + 1),
              linkUrl: val.referenceUrl,
              menuId: val.id
            }))
            temp.children = temp.moduleList
            list.push(temp)
          }
        }
      }
      console.log('menuList', list)
      let config = JSON.parse(this.pageInfo.pageConfig.navConfig.config)
      if (config) {
        config.menuList = list
      } else {
        config = {
          ...this.navConfig,
          menuList: list
        }
      }
      this.$set(this.$store.state.dashboard.pageInfo.pageConfig, 'navConfig', {
        ...this.$store.state.dashboard.pageInfo.pageConfig.navConfig,
        config: JSON.stringify(config)
      })
      this.pageInfo.pageConfig.navConfig = _.cloneDeep(this.pageInfo.pageConfig.navConfig)
      // this.$set(this.$store.state.dashboard.pageInfo.pageConfig.navConfig, 'config', JSON.stringify(config))
      // this.changePageInfoNav({
      //   ...this.$store.state.dashboard.pageInfo.pageConfig.navConfig,
      //   config: JSON.stringify(config)
      // })
      // this.$store.state.dashboard.pageInfo.pageConfig.navConfig.config = JSON.stringify(config)
      // this.menuList = list
      this.dialogVisible = false
    },
    getAllMenu() {
      const pageNavConfig = JSON.parse(this.pageInfo.pageConfig.navConfig.config)
      // 优先使用组件内部保存的organizationId，其次使用路由参数
      const orgParentIds = this.$route.query.orgId || localStorage.getItem('organizationIdDH')
      this.$commonGet('menuManage', 'adminMenu', { orgId: orgParentIds }).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.menuSelectList = [
              {
                type: this.$route.query.orgName || '',
                list: res.result.filter(i => i.state == 0)
              }
            ]
            this.menuSelectList.forEach(i => {
              i.list = i.list.filter(i2 => i2.state == 0)
              i.list.forEach(i2 => (i2.moduleList = i2.moduleList.filter(i3 => i3.state == 0)))
            })
            for (const item of this.menuSelectList) {
              if (item.list) {
                for (const item2 of item.list) {
                  const temp1 = pageNavConfig.menuList.find(i => i.menuId == item2.id)
                  if (temp1) {
                    for (const item3 of item2.moduleList) {
                      if (temp1.children.find(i => i.menuId == item3.id)) item3.isCheck = 1
                    }
                  }
                  item2.isCheck = item2.moduleList?.some(i => i.isCheck == 1) ? 1 : 0
                }
              }
            }
            console.log('allMenu', this.menuSelectList)
          }
        }
      })
    },
    open(organizationId) {
      // 如果传入了organizationId参数，则保存它
      if (organizationId) {
        this.organizationId = organizationId
      }
      this.dialogVisible = true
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
