<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-27 16:21:59
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules">
      <setting-title>基本信息</setting-title>
      <div class="lc-field-body">
        <el-form-item v-for="(code, index) in config.customize.stockCodes" :key="index" label="股票代码：" label-width="80px">
          <el-input v-model="code.value" placeholder="请输入副标题" clearable />
        </el-form-item>
        <!-- <el-button style="width: 40%; margin-left: 30%" type="primary" @click="addStock">添加股票</el-button> -->
      </div>
      <br />
      <el-form-item label="刷新时间" label-width="80px">
        <el-input-number
          v-model="config.customize.interval"
          class="db-el-input-number"
          placeholder="请输入刷新时间"
          :min="30"
          :max="3600"
          :step="30"
        />
        秒
      </el-form-item>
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
    addStock() {
      this.config.customize.stockCodes.push({
        value: ''
      })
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
  }
}
.lc-field-body {
}
</style>
