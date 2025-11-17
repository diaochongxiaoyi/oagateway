<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-01 09:51:09
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules">
      <setting-title>布局</setting-title>
      <div class="lc-field-body">
        <el-form-item label="卡片方向：" label-width="80px">
          <el-select v-model="config.customize.layout" placeholder="请输入标题">
            <el-option label="横向" :value="1"> </el-option>
            <el-option label="纵向" :value="2"> </el-option>
          </el-select>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    AccessoryUpload
  },
  data() {
    return {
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
  watch: {},
  mounted() {},
  methods: {}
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
  }
}
.lc-field-body {
}
</style>
