<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:21
-->
<template>
  <div>
    <el-form ref="form" :model="config" label-width="90px" label-position="left">
      <slot name="top" />
      <el-form :model="config.customize" label-position="left" label-width="90px">
        <setting-title>基础</setting-title>
        <div class="lc-field-body">
          <!-- <el-form-item label="视频链接">
            <el-input v-model="config.customize.videoUrl" clearable />
          </el-form-item> -->
          <el-form-item label="标题：">
            <el-input v-model="config.customize.title" clearable />
          </el-form-item>
          <el-form-item label="视频上传：">
            <base-big-size-upload v-model="config.customize.videoList" :show-upload="true"> </base-big-size-upload>
          </el-form-item>
          <el-form-item label="视频封面：">
            <accessory-upload
              v-model="config.customize.imageList"
              :limit="1"
              show-upload
              title=""
              accept=".jpg,.jpeg,.png"
              @updateFileData="setImage"
            ></accessory-upload>
          </el-form-item>
          <el-form-item label="视频格式：">
            <el-select v-model="config.customize.videoType" popper-class="db-el-select" class="db-el-select">
              <el-option v-for="item in videoTypeList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="自动播放：" label-width="80px">
            <el-radio-group v-model="config.customize.autoplay">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="循环播放：" label-width="80px">
            <el-radio-group v-model="config.customize.loop">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
      </el-form>
      <p />
      <p />
      <p />
      <p />
      <p />
    </el-form>
  </div>
</template>
<script>
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import BaseBigSizeUpload from '@/components/base/BaseBigSizeUpload'
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import PosWhSetting from '@/views/modules/design-manage/net-design/module/RightSetting/PosWhSetting.vue'
export default {
  name: 'setting',
  components: {
    PosWhSetting,
    SettingTitle,
    BaseBigSizeUpload,
    AccessoryUpload
  },
  props: {
    config: {
      type: Object,
      required: true
    },
    predefineThemeColors: {
      type: Array,
      default: () => {
        return ['#007aff', '#1aa97b', '#ff4d53', '#1890FF', '#DF0E1B', '#0086CC', '#2B74CF', '#00BC9D', '#ED7D32']
      }
    }
  },
  data() {
    return {
      videoTypeList: [
        {
          label: 'mp4',
          value: 'video/mp4'
        },
        {
          label: 'm3u8',
          value: 'application/x-mpegURL'
        },
        {
          label: 'flv',
          value: 'video/x-flv'
        },
        {
          label: 'mov',
          value: 'rtmp/mp4'
        }
      ]
    }
  },
  computed: {},
  watch: {},
  mounted() {},
  methods: {
    setVideo(val) {
      this.config.customize.videoList = val
    },
    setImage(val) {
      this.config.customize.imageList = val
    }
  }
}
</script>

<style lang="scss" scoped>
.lc-field-body {
  padding: 12px 16px;
}
</style>
