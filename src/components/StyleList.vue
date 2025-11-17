<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-01-18 15:14:28
-->
<template>
  <div>
    <el-form ref="form" label-width="120px" label-position="left" :model="config">
      <setting-title>组件样式</setting-title>
      <div class="lc-field-body">
        <el-form-item class="lc-field-body" label="组件样式：" label-width="80px">
          <div>
            <span style="margin-right: 20px; color: #000">{{
              styleItems[isSelected] && styleItems[isSelected].name ? styleItems[isSelected].name : '样式' + isSelected
            }}</span
            ><el-button @click="openDialog">更换</el-button>
          </div>
        </el-form-item>
        <el-dialog :visible.sync="dialogVisible" width="30%" @close="selectClose">
          <span slot="title">
            <i class="el-icon-arrow-left" style="margin: 0px 10px" @click="selectClose"></i>
            <span>更换</span>
          </span>
          <div class="menu-dialog">
            <el-input v-model="search" placeholder="请输入搜索内容" type="text" style="padding: 0px 10px" suffix-icon="el-icon-search" />
            <div
              v-for="(item, index) in items"
              :key="index"
              class="item"
              :class="{ 'select-item': styleItems[isSelected] && styleItems[isSelected].id === item.id }"
              @click="itemSelect(item)"
            >
              <el-image
                :src="item && item.filePath ? item.filePath : ''"
                alt="当前样式无缩略图"
                style="width: 100%; height: 75%; padding: 5px 5px"
              />
              <div class="item-bottom">
                <span>{{ item && item.name ? item.name : '样式' + index }}</span>
                <el-tag>{{ item && item.status ? item.status : '标准' }}</el-tag>
              </div>
            </div>
          </div>

          <span slot="footer" class="dialog-footer">
            <el-button @click="selectClose">取 消</el-button>
            <el-button type="primary" @click="selectEmit">确 定</el-button>
          </span>
        </el-dialog>
      </div>
    </el-form>
  </div>
</template>

<script>
import { toPng } from 'html-to-image'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import { base64ToFile, compatibility } from '@/utils'
import { mapState } from 'vuex'
export default {
  name: 'StyleList',
  components: {
    SettingTitle
  },
  props: {
    // styleItems: {
    //   type: Array,
    //   default: () => {
    //     return []
    //   }
    // }
    // isActive: {
    //   type: Number,
    //   default: 0
    // }
  },
  data() {
    return {
      dialogVisible: false,
      //   isActive: 0,
      logoUrl: '',
      uploadFlag: false,
      styleItems: [],
      isSelected: 0,
      search: ''
    }
  },
  computed: {
    // ...mapState({
    //   config: state => state.dashboard.activeItemConfig
    // }),
    config: {
      get() {
        console.log('getVal', this.$store.state.dashboard.activeItemConfig)
        return this.$store.state.dashboard.activeItemConfig
      },
      set(val) {
        console.log('setVal', val)
        this.$store.state.dashboard.activeItemConfig = val
      }
    },
    items: function () {
      const _search = this.search
      let tempList = JSON.parse(JSON.stringify(this.styleItems))
      tempList.unshift(tempList.splice(this.isSelected, 1)[0])
      if (_search) {
        //不区分大小写处理
        const reg = new RegExp(_search, 'ig')
        //es6 filter过滤匹配，有则返回当前，无则返回所有
        tempList = this.styleItems.filter(function (e) {
          //匹配所有字段
          // return Object.keys(e).some(function (key) {
          //   return e[key].match(reg)
          // })
          //匹配某个字段
          return e.name.match(reg) || e.status.match(reg)
        })
      }
      return tempList
    }
  },
  created() {
    this.isSelected = this.config.styleConfig.styleActive
    console.log('this.config', this.config)
  },
  mounted() {
    this.init()
  },
  methods: {
    createImage2() {
      let node = document.getElementById(this.config.code)
      if (node.querySelector('#' + this.config.code)) node = node.querySelector('#' + this.config.code)
      console.log('node', node)
      if (!node) return
      const nodeList = node.querySelectorAll('.style-list-item')
      // this.styleItems = new Array(nodeList.length)
      const that = this
      if (nodeList.length == 0) {
        // this.styleItems = new Array()
        const that = this
        node.classList.add('style-display-show')
        const styleName = node.getAttribute('style-name')
        const styleStatus = node.getAttribute('style-status')
        const styleID = node.getAttribute('style-id')
        toPng(node)
          .then(dataUrl => {
            that.logoUrl = dataUrl
            // that.styleItems.push({
            //   filePath: that.logoUrl,
            //   name: styleName ? styleName : '样式0',
            //   status: styleStatus ? styleStatus : '标准',
            //   id: styleID ? styleID : that.config.code + 0
            // })
            // that.styleItems[0].filePath = that.logoUrl
            that.$set(that.styleItems, 0, {
              filePath: that.logoUrl,
              name: styleName ? styleName : '样式0',
              status: styleStatus ? styleStatus : '标准',
              id: styleID ? styleID : that.config.code + 0
            })
          })
          .catch(erro => {
            console.log('topng错误', erro)
            that.$message.warning('出现未知错误，请重试')
          })
          .finally(() => {
            node.classList.remove('style-display-show')
          })
      } else {
        nodeList.forEach(function (node, index) {
          node.classList.add('style-display-show')
          const styleName = node.getAttribute('style-name')
          const styleStatus = node.getAttribute('style-status')
          const styleID = node.getAttribute('style-id')
          // const style = node.getAttribute('style')
          // node.setAttribute('style', 'display:"block"')
          toPng(node)
            .then(dataUrl => {
              that.logoUrl = dataUrl
              that.uploadFlag = true
              that.$set(that.styleItems, index, {
                filePath: that.logoUrl,
                name: styleName ? styleName : '样式' + index,
                status: styleStatus ? styleStatus : '标准',
                id: styleID ? styleID : that.config.code + index
              })
            })
            .catch(() => {
              that.$message.warning('出现未知错误，请重试')
            })
            .finally(() => {
              // node.setAttribute('style', style)
              console.log('list', that.styleItems)
              node.classList.remove('style-display-show')
            })
        })
      }
    },
    createdImg() {
      //   const that = this
      //   this.styleItems = []
      console.log('this.config.code', this.config.code)
      const nodeList = document.querySelectorAll('.style-list-item')
      nodeList.forEach(node => console.log(node.id))
      this.styleItems = new Array(nodeList.length)
      const that = this
      if (nodeList.length == 0) {
        const nodeList =
          document.querySelectorAll('.db-design-wrap').length > 0
            ? document.querySelectorAll('.db-design-wrap')
            : document.querySelectorAll('.design-wrap')
        this.styleItems = new Array(nodeList.length)
        const that = this
        nodeList.forEach(function (node, index) {
          node.classList.add('style-display-show')
          const styleName = node.getAttribute('style-name')
          const styleStatus = node.getAttribute('style-status')
          toPng(node)
            .then(dataUrl => {
              that.logoUrl = dataUrl
              that.$set(that.styleItems, index, { filePath: that.logoUrl, name: styleName, status: styleStatus })
            })
            .catch(() => {
              that.$message.warning('出现未知错误，请重试')
            })
            .finally(() => {
              node.classList.remove('style-display-show')
            })
        })
      } else {
        nodeList.forEach(function (node, index) {
          node.classList.add('style-display-show')
          const styleName = node.getAttribute('style-name')
          const styleStatus = node.getAttribute('style-status')
          // const style = node.getAttribute('style')
          // node.setAttribute('style', 'display:"block"')
          toPng(node)
            .then(dataUrl => {
              that.logoUrl = dataUrl
              that.uploadFlag = true
              that.$set(that.styleItems, index, { filePath: that.logoUrl, name: styleName, status: styleStatus })
            })
            .catch(() => {
              that.$message.warning('出现未知错误，请重试')
            })
            .finally(() => {
              // node.setAttribute('style', style)
              node.classList.remove('style-display-show')
            })
        })
      }
    },
    init() {
      let node = document.getElementById(this.config.code)
      if (node.querySelector('#' + this.config.code)) node = node.querySelector('#' + this.config.code)
      console.log('node', node)
      console.log('getconfigstyle', this.config)
      if (!node) return
      const nodeList = node.querySelectorAll('.style-list-item')
      this.styleItems = new Array(nodeList.length)
      const that = this
      if (nodeList.length == 0) {
        this.styleItems = new Array()
        const styleName = node.getAttribute('style-name')
        const styleStatus = node.getAttribute('style-status')
        const styleID = node.getAttribute('style-id')
        this.styleItems.push({
          filePath: this.logoUrl,
          name: styleName ? styleName : '样式0',
          status: styleStatus ? styleStatus : '标准',
          id: styleID ? styleID : this.config.code + 0
        })
      } else {
        nodeList.forEach(function (node, index) {
          const styleName = node.getAttribute('style-name')
          const styleStatus = node.getAttribute('style-status')
          const styleID = node.getAttribute('style-id')
          that.$set(that.styleItems, index, {
            filePath: that.logoUrl,
            name: styleName ? styleName : '样式' + index,
            status: styleStatus ? styleStatus : '标准',
            id: styleID ? styleID : that.config.code + index
          })
        })
      }
    },
    openDialog() {
      // const index = Array.prototype.findIndex.call(
      //   document.querySelectorAll('.style-list-item'),
      //   i => i.style.getPropertyValue('display') != 'none'
      // )
      // console.log('localindex', index)
      if (
        this.config.styleConfig == null ||
        JSON.stringify(this.config.styleConfig) === '{}' ||
        (!this.config.styleConfig.styleActive && String(this.config.styleConfig.styleActive) !== '0')
      ) {
        return
      }
      this.isSelected = this.config.styleConfig.styleActive
      this.createImage2()
      this.dialogVisible = true
      //打开弹框搜索还原为空
      this.search = ''
    },
    itemSelect(item) {
      console.log('item', item)
      const index = this.styleItems.findIndex(i => i.id === item.id)
      this.isSelected = index
      console.log('index', index)
    },
    selectEmit() {
      this.dialogVisible = false
      console.log('isSelected', this.isSelected)
      this.config.styleConfig.styleActive = this.isSelected
      // this.$emit('selectStyle', this.isSelected)
      //   const nodeList = document.querySelectorAll('.style-list-item')
      //   nodeList[isSelected]
    },
    selectClose() {
      this.isSelected = this.config.styleConfig.styleActive
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.lc-field-body {
  padding: 10px;
}
.style-display-show {
  display: block !important;
}
.menu-dialog {
  height: 50vh;
  overflow-y: auto;
  .item.select-item {
    border: 1px solid #409eff;
    border-radius: 8px;
    box-shadow: 0px 0px 2px #409eff;
  }
  .item {
    height: 150px;
    margin: 10px;
    border: 1px solid rgba(85, 85, 85, 0.4);
    border-radius: 8px;
    box-shadow: 0px 0px 2px rgba(85, 85, 85, 0.4);
    .item-bottom {
      display: flex;
      height: 20%;
      align-items: center;
      border-top: 1px solid rgba(85, 85, 85, 0.4);
      justify-content: space-between;
      span {
        padding: 0 10px;
      }
      .el-tag {
        border-radius: 4px !important;
      }
    }
  }
}
::v-deep .el-input__suffix {
  right: 25px;
}
</style>
