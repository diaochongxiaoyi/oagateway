<template>
  <el-form ref="form" label-width="120px" label-position="top" :model="config" :rules="rules">
    <setting-title>标题样式</setting-title>
    <div class="lc-field-body">
      <el-form-item class="lc-field-body" label="是否展示标题">
        <el-checkbox v-model="config.navTitle">{{ config.navTitle ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item class="lc-field-body" label="标题">
        <el-input v-model="config.titleConfig.title" clearable />
      </el-form-item>
      <el-form-item class="lc-field-body" label="图标">
        <icon-picker v-model="config.titleConfig.icon" />
      </el-form-item>
      <el-form-item class="lc-field-body" label="是否展示更多按钮">
        <el-checkbox v-model="config.titleConfig.showMoreLogo">{{ config.titleConfig.showMoreLogo ? '已显示' : '已隐藏' }}</el-checkbox>
      </el-form-item>
      <el-form-item class="lc-field-body" label="更多跳转的链接">
        <el-input v-model="config.titleConfig.moreUrl" clearable />
      </el-form-item>
    </div>
  </el-form>
</template>

<script>
import { mapState } from 'vuex'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'

export default {
  name: 'title-setting',
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo
    }),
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
    dataSourceDataList() {
      return this.fieldsList?.map(item => ({
        ...item,
        comment: item?.fieldDesc || item?.fieldNameStr,
        name: item?.fieldName
      }))
    },
    // 数字卡片的指标列表
    numberCartDataList() {
      if (this.config.dataSource.businessKey) {
        return this.fieldsList?.map(item => ({
          ...item,
          comment: item?.fieldDesc || item?.fieldName,
          name: item?.fieldName
        }))
      } else {
        return this.config.option.data.map(item => {
          return {
            comment: item?.label || item?.value,
            name: item?.value
          }
        })
      }
    },
    pageCode() {
      return this.$route.query.code
    }
  },
  components: {
    IconPicker,
    SettingTitle
  },
  data() {
    return {
      rules: {
        params: [
          {
            validator: (rule, value, callback) => {
              if (!value) {
                this.params.map(sort => {
                  if (!sort.value) {
                    callback(new Error('请输入参数值'))
                  } else {
                    callback()
                  }
                })
              } else {
                callback()
              }
            }
          }
        ]
      }
    }
  }
}
</script>

<style scoped lang="scss">
.lc-field-body {
  padding: 10px;
}
</style>
