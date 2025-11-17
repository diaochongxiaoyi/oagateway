<template>
  <div class="db-setting-wrap">
    <el-tab-pane label="内容">
      <!--<div v-if="isPortolDesign" class="contentTip">
          <span>不可在门户设计时进行内容配置</span>
        </div>-->
      <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules">
        <setting-title>基本信息</setting-title>
        <div class="lc-field-body">
          <el-form-item label="标题：" label-width="80px">
            <el-input v-model="config.customize.title" placeholder="请输入标题" clearable />
          </el-form-item>
        </div>
        <div class="lc-field-body">
          <el-form-item label="副标题：" label-width="80px">
            <el-input v-model="config.customize.subTitle" placeholder="请输入副标题" clearable />
          </el-form-item>
        </div>
        <div class="lc-field-body">
          <el-form-item label-width="80px" class="lc-field-body" label="图标">
            <icon-picker v-model="config.customize.icon" />
          </el-form-item>
        </div>
      </el-form>
    </el-tab-pane>

    <el-form ref="form" label-width="80px" label-position="left" :model="config" :rules="rules">
      <setting-title>预置内容</setting-title>
      <el-form-item label="图片：" label-width="80px" prop="customize.imageList">
        <el-button v-if="config.customize.imageList" type="primary" @click="$refs.bgImg.init()"> 选择图片 </el-button>
        <bg-img-dialog ref="bgImg" type="carousel_img" :return-type="false" :img="addForm.src" @imgUrl="setImage" />
        <!-- <accessory-upload
          v-model="config.customize.imageList"
          title=""
          :limit="10"
          show-upload
          accept=".jpg,.jpeg,.png"
          @updateFileData="setImage"
        ></accessory-upload> -->
      </el-form-item>
      <el-form-item
        v-for="(item, index) in config.customize.imageList"
        :key="item.id"
        :label="'图片' + String(index + 1) + '标题：'"
        label-width="80px"
      >
        <el-input v-model="config.customize.imageTitleList[index]"></el-input>
      </el-form-item>
      <el-form-item label="刷新时间" label-width="80px">
        <el-input-number
          v-model="config.customize.interval"
          class="db-el-input-number"
          placeholder="请输入间隔时间"
          :min="1"
          :max="10"
          :step="1"
        />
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
      <setting-title>图片</setting-title>
      <div class="lc-field-body">
        <el-form-item label="显示：" label-width="80px">
          <el-radio v-model="config.customize.fitMethod" label="none">显示原图</el-radio>
          <el-radio v-model="config.customize.fitMethod" label="contain">等比拉伸</el-radio>
          <el-radio v-model="config.customize.fitMethod" label="fill">填充拉伸</el-radio>
        </el-form-item>
      </div>
      <setting-title>文字</setting-title>
      <div class="lc-field-body">
        <el-form-item label="文字：" label-width="80px">
          <el-radio v-model="config.customize.titleShow" label="2">浮在上方</el-radio>
          <el-radio v-model="config.customize.titleShow" label="0">置于下方</el-radio>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import IconPicker from '@/designModule/IconPicker/index.vue'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import DataSetting from '@/views/modules/design-manage/net-design/module/RightSetting/DataSetting'
import BgImgDialog from '@/components/BgImgDialog.vue'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    AccessoryUpload,
    DataSetting,
    IconPicker,
    BgImgDialog
  },
  props: {
    isPortolDesign: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      addForm: {
        url: '',
        target: '_blank',
        src: []
      },
      fileList: [],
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
    'config.customize.imageList': function (val) {
      this.config.customize.imageTitleList.length = val.length
    }
    // 'config.customize.imageTitleList': {
    //   handler(newVal) {
    //     console.log('WATVH  _  imageTitleList', newVal)
    //   },
    //   deep: true
    // }
  },
  mounted() {
    // this.$refs.bgImg.init()
    // this.$refs.bgImg.confirm()
  },
  methods: {
    // setImage(val) {
    //   // console.log('upload', val)
    //   this.config.customize.imageList = val.reverse()
    //   console.log(' this.config.customize.imageList', this.config.customize.imageList)
    // }
    setImage(val) {
      if (!val || !val.id) return
      if (this.config.customize.imageList.map(x => x.id).indexOf(val.id) !== -1) {
        this.$message.error('不能重复选择')
      } else {
        this.config.customize.imageList.push(val)
        this.addForm.src = []
        console.log(' this.config.customize.imageList', this.config.customize.imageList)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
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
    margin-top: 10px !important;
  }
}
.lc-field-body {
  // ::v-deep.el-tabs__header {
  //   margin: 0 0 10px;
  // }
}
.contentTip {
  color: #36474f;
  padding: 10px 0px 10px 12px;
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
</style>
