<!--
 * @description: 标题属性设置面板
 * @Date: 2022-08-17 16:53:28
 * @Author: shiyi
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules">
      <setting-title>基本信息</setting-title>
      <div class="lc-field-body">
        <el-form-item label="背景色：" label-width="80px" prop="backgroundColor">
          <color-picker v-model="config.customize.backgroundColor" :predefine="predefineColors" :clearable="false" />
        </el-form-item>
        <el-form-item label="图片：" label-width="80px" prop="imageList">
          <accessory-upload
            v-model="config.customize.imageList"
            :limit="1"
            show-upload
            accept=".jpg,.jpeg,.png"
            title=""
            @updateFileData="setImage"
          ></accessory-upload>
        </el-form-item>
        <el-form-item label="效果：" label-width="80px">
          <el-radio-group v-model="config.customize.fit" size="mini">
            <el-radio-button label="fill">填充</el-radio-button>
            <el-radio-button label="none">原图</el-radio-button>
            <el-radio-button label="contain">等比</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="图片高度：" label-width="80px">
          <el-radio-group v-model="config.customize.heightType">
            <el-radio-button label="fix">固定高</el-radio-button>
            <el-radio-button label="auto">自适应</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="config.customize.heightType === 'fix'" label-width="80px">
          <el-input-number v-model="config.customize.height" class="db-el-input-number" :min="0" :step="1" />
        </el-form-item>
        <el-form-item label="圆角" label-width="80px">
          <el-input-number v-model="config.customize.radius" class="db-el-input-number" :min="0" :max="100" :step="1" />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'pic-setting',
  components: {
    SettingTitle,
    AccessoryUpload
  },
  data() {
    return {
      // 预设文字色
      predefineColors: ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32'],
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
  watch: {},
  mounted() {},
  methods: {
    setImage(val) {
      this.config.customize.imageList = val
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
    margin-bottom: 14px !important;
  }

  ::v-deep .hide .el-upload--picture-card {
    display: none;
  }
  ::v-deep.el-upload-list__item {
    transition: none !important;
  }
  ::v-deep .el-upload--picture-card {
    margin-bottom: 12px;
  }
}
.lc-field-body {
  padding: 12px 16px;
}
</style>
