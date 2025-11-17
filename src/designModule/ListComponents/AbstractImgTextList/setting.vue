<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-16 14:09:43
-->
<template>
  <div>
    <el-form ref="form" :model="config" :rules="customRules" label-width="120px" label-position="left" class="setting-body">
      <setting-title>基本信息</setting-title>
      <el-form-item class="lc-field-body" label="上架状态">
        <el-radio v-model="config.customize.statusShow" :label="true">显示</el-radio>
        <el-radio v-model="config.customize.statusShow" :label="false">隐藏</el-radio>
      </el-form-item>

      <el-form-item class="lc-field-body" label="是否显示分割线">
        <el-checkbox v-model="config.customize.ifBottomLine">{{ config.customize.ifBottomLine ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item class="lc-field-body" label="是否显示圆点">
        <el-checkbox v-model="config.customize.ifCircle">{{ config.customize.ifCircle ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item class="lc-field-body" label="图片效果">
        <el-radio v-model="config.customize.fitMethod" label="none">显示原图</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="contain">等比拉伸</el-radio>
        <el-radio v-model="config.customize.fitMethod" label="fill">填充拉伸</el-radio>
      </el-form-item>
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
      <el-form-item class="lc-field-body" label="轮播触发方式">
        <el-radio v-model="config.customize.trigger" label="hover">鼠标触摸</el-radio>
        <el-radio v-model="config.customize.trigger" label="click">鼠标点击</el-radio>
      </el-form-item>
      <setting-title>分屏设置</setting-title>
      <el-form-item class="lc-field-body" label="是否显示分屏线">
        <el-checkbox v-model="config.customize.triggerShow">{{ config.customize.triggerShow ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏线宽度">
        <el-input-number
          v-model="config.customize.triggerWidth"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="1"
          :max="30"
          :step="1"
        />
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏左侧最小宽度">
        <el-input-number
          v-model="config.customize.triggerWidthMin"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="0"
          :max="config.customize.triggerWidthMax"
          :step="1"
        />
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏左侧最大宽度">
        <el-input-number
          v-model="config.customize.triggerWidthMax"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="config.customize.triggerWidthMin"
          :max="100"
          :step="1"
        />
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏线颜色">
        <el-color-picker v-model="config.customize.triggerColor" />
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏线透明度">
        <el-input-number
          v-model="config.customize.triggerOpacity"
          class="db-el-input-number"
          placeholder="请输入轮播时间间隔"
          :min="0"
          :max="1"
          :step="0.1"
        />
      </el-form-item>
      <el-form-item v-if="config.customize.triggerShow" class="lc-field-body" label="分屏方向">
        <el-radio v-model="config.customize.triggerDirection" label="row">横向分屏</el-radio>
        <el-radio v-model="config.customize.triggerDirection" label="column">纵向分屏</el-radio>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import ColorPicker from '@/designModule/ColorPicker/index.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import { chartSettingMixins } from '@/designModule/js/mixins/chartSettingMixins'
export default {
  name: 'setting',
  components: {
    ColorPicker,
    IconPicker,
    SettingTitle,
    AccessoryUpload
  },
  mixins: [chartSettingMixins],
  data() {
    return {
      value: 0,
      statusSelect: 0,
      statusSearch: [],
      predefineThemeColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32']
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
    },
    statusTitle() {
      const dataList = new Array(this.config.customize.resData.length)
      for (let index = 0; index < dataList.length; index++) {
        console.log(this.config)
        dataList[index] = `第${index + 1}'项：'${this.config.option.data[index].title ? this.config.option.data[index].title : ''}`
      }
      return dataList
    }
  },
  watch: {
    'config.customize.resData': function (val) {
      this.config.customize.imageList = new Array(val.length)
    },
    'config.customize.titleShow': {
      handler(val) {}
    },
    value: function (val) {}
  },
  mounted() {
    this.statusSearch = this.loadAll()
  },
  methods: {
    //图片上传组件上传成功的回调，得到图片列表数组再存入当前config中
    setImage(val) {
      this.$commonGet(
        'common',
        'downloadFile',
        { file: val[0].filePath, ext: 1 },
        { responseType: 'blob', timeout: 0, hideLoading: true }
      ).then(res => {
        const blob = new Blob([res.data], { type: 'image/jpeg' })
        val[0].filePath = window.URL.createObjectURL(blob)
        console.log('val', val)
        this.$set(this.config.customize.imageList, this.value, val)
      })
    },
    querySearch(queryString, cb) {
      const statusSearch = this.statusSearch
      // 调用 callback 返回建议列表的数据
      const results = statusSearch
      cb(results)
    },
    createFilter(queryString) {
      return statusSearch => {
        return statusSearch.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
      }
    },
    loadAll() {
      return [{ value: '在架' }, { value: '不在架' }]
    },
    handleSelect(item) {
      // console.log(item);
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/settingWrap.scss';

.lc-field-body {
  padding: 12px 16px;
}

::v-deep .statusSelectClass {
  .el-select-dropdown__item {
    max-width: 200px;
  }
}
.iclass-text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
