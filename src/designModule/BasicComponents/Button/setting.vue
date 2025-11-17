<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-02 15:16:29
-->
<template>
  <div class="db-setting-wrap">
    <el-form ref="form" :model="config" label-width="100px" label-position="left" class="setting-body">
      <div>
        <slot name="top" />
        <el-form :model="config.customize" label-position="left" class="setting-body" label-width="100px">
          <setting-title>基本信息</setting-title>
          <div class="lc-field-body">
            <el-form-item label="按钮名称">
              <el-input v-model="config.customize.buttonTitle" class="db-el-input" clearable />
            </el-form-item>
            <el-form-item label="图标选择">
              <icon-picker v-model="config.customize.icon.name" />
            </el-form-item>
            <el-form-item label="图标位置">
              <el-select v-model="config.customize.icon.position" popper-class="db-el-select" class="db-el-select">
                <el-option
                  v-for="iconPosition in iconPositionOptions"
                  :key="iconPosition.value"
                  :label="iconPosition.label"
                  :value="iconPosition.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="类型">
              <el-select v-model="config.customize.type" popper-class="db-el-select" class="db-el-select" clearable>
                <el-option v-for="typeItem in typeOptions" :key="typeItem.value" :label="typeItem.label" :value="typeItem.value" />
              </el-select>
            </el-form-item>
          </div>
          <setting-title>显示</setting-title>
          <div class="lc-field-body">
            <el-form-item label="字体大小">
              <el-input-number
                v-model="config.customize.fontSize"
                class="db-el-input-number"
                controls-position="right"
                :min="12"
                :max="100"
              />
            </el-form-item>
            <el-form-item label="字体颜色">
              <color-picker v-model="config.customize.fontColor" :predefine="predefineThemeColors" />
            </el-form-item>
            <el-form-item label="高度">
              <el-radio v-model="config.customize.buttonHeightStyle" label="1">自适应</el-radio>
              <el-radio v-model="config.customize.buttonHeightStyle" label="2">固定高</el-radio>
            </el-form-item>
            <el-form-item label="边框圆角">
              <el-input-number
                v-model="config.customize.borderStyle.borderRadiusLT"
                class="border-radius-input-number"
                controls-position="right"
                :min="0"
                :max="100"
              />
              <el-input-number
                v-model="config.customize.borderStyle.borderRadiusRT"
                class="border-radius-input-number"
                controls-position="right"
                :min="0"
                :max="100"
              />
              <el-input-number
                v-model="config.customize.borderStyle.borderRadiusLB"
                class="border-radius-input-number"
                controls-position="right"
                :min="0"
                :max="100"
              />
              <el-input-number
                v-model="config.customize.borderStyle.borderRadiusRB"
                class="border-radius-input-number"
                controls-position="right"
                :min="0"
                :max="100"
              />
            </el-form-item>
            <el-form-item label="边框颜色">
              <color-picker v-model="config.customize.borderStyle.borderColor" :predefine="predefineThemeColors" />
            </el-form-item>
            <el-form-item label="边框宽度">
              <el-input-number
                v-model="config.customize.borderStyle.borderWidth"
                class="db-el-input-number"
                controls-position="right"
                :min="0"
                :max="10"
              />
            </el-form-item>
            <el-form-item label="边框样式">
              <el-select v-model="config.customize.borderStyle.borderStyle" popper-class="db-el-select" class="db-el-select" clearable>
                <el-option
                  v-for="borderStyleItem in borderStyleOptions"
                  :key="borderStyleItem.value"
                  :label="borderStyleItem.label"
                  :value="borderStyleItem.value"
                />
              </el-select>
            </el-form-item>
          </div>
          <setting-title>背景</setting-title>
          <div class="lc-field-body" style="width: 100%">
            <el-form-item label="背景颜色">
              <div>
                <color-picker v-model="config.customize.backgroundColor" :predefine="predefineThemeColors" />
              </div>
            </el-form-item>
            <el-form-item label="背景">
              <!-- 图片上传组件，可上传给后端并返回数据以及展示 -->
              <el-button
                v-if="config.customize.bgImgList && config.customize.bgImgList.length === 0"
                type="primary"
                @click="$refs.bgImg.init()"
              >
                选择图片
              </el-button>
              <el-row v-if="config.customize.bgImgList && config.customize.bgImgList.length > 0">
                <el-col>
                  <el-image style="width: 100px; height: 100px" :src="config.customize.bgImgList[0].filePath" fit="cover" />
                </el-col>
                <el-col>
                  <el-button type="primary" @click="$refs.bgImg.init()">重新选择</el-button>
                </el-col>
              </el-row>
              <bg-img-dialog ref="bgImg" type="button_bg" :img="config.customize.bgImgList" @imgUrl="setImage" />
              <!-- <accessory-upload
                v-model="config.customize.bgImgList"
                title=""
                :limit="1"
                show-upload
                accept=".jpg,.jpeg,.png"
                @updateFileData="setImage"
              ></accessory-upload> -->
            </el-form-item>
            <el-form-item label="图片显示">
              <el-radio v-model="config.customize.imgShowStyle" label="1">等比拉伸</el-radio>
              <el-radio v-model="config.customize.imgShowStyle" label="2">显示原图</el-radio>
            </el-form-item>
            <el-form-item label="对齐设置">
              <div class="bgi-position">
                <b></b>
                <div v-for="item in bgImgPosition" :key="item.value">
                  <el-radio v-model="config.customize.bgImgPosition" :label="item.value">{{ '' }}</el-radio>
                </div>
              </div>
              <div style="position: absolute; top: 20px; left: 60px; color: #36474f">
                <span>从{{ bgImgPositionLabel }}位置适配</span>
              </div>
            </el-form-item>
          </div>
          <setting-title>布局</setting-title>
          <div v-if="config.customize.buttonHeightStyle == '2'" class="lc-field-body">
            <el-form-item label="宽度：">
              <el-input-number
                v-model="config.customize.width"
                class="db-el-input-number"
                controls-position="right"
                :min="1"
                :max="1024"
                :step="1"
              />
            </el-form-item>
            <el-form-item label="高度：">
              <el-input-number
                v-model="config.customize.height"
                class="db-el-input-number"
                controls-position="right"
                :min="1"
                :max="960"
                :step="1"
            /></el-form-item>
          </div>
        </el-form>
      </div>
    </el-form>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import ColorPicker from '@/designModule/ColorPicker/index.vue'
import PosWhSetting from '@/views/modules/design-manage/net-design/module/RightSetting/PosWhSetting.vue'
import BgImgDialog from '@/components/BgImgDialog.vue'
export default {
  name: 'border14-setting',
  components: {
    IconPicker,
    ColorPicker,
    // eslint-disable-next-line vue/no-unused-components
    PosWhSetting,
    SettingTitle,
    AccessoryUpload,
    BgImgDialog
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
      bgImgPositionLabel: '居中',
      //按钮样式select下拉列表
      typeOptions: [
        {
          label: '默认按钮',
          value: 'default'
        },
        {
          label: '主要按钮',
          value: 'primary'
        },
        {
          label: '文字按钮',
          value: 'text'
        },
        {
          label: '成功按钮',
          value: 'success'
        },
        {
          label: '信息按钮',
          value: 'info'
        },
        {
          label: '警告按钮',
          value: 'warning'
        },
        {
          label: '危险按钮',
          value: 'danger'
        }
      ],
      //背景图片位置
      bgImgPosition: [
        {
          label: '左上',
          value: 'left top'
        },
        {
          label: '正上',
          value: 'center top'
        },
        {
          label: '右上',
          value: 'right top'
        },
        {
          label: '左中',
          value: 'left center'
        },
        {
          label: '居中',
          value: 'center center'
        },
        {
          label: '右中',
          value: 'right center'
        },
        {
          label: '左下',
          value: 'left bottom'
        },
        {
          label: '中下',
          value: 'center bottom'
        },
        {
          label: '右下',
          value: 'right bottom'
        }
      ],
      //边框样式
      borderStyleOptions: [
        {
          label: '实线',
          value: 'solid'
        },
        {
          label: '虚线',
          value: 'dashed'
        },
        {
          label: '点线',
          value: 'dotted'
        },
        {
          label: '无边框',
          value: 'none'
        }
      ],
      iconPositionOptions: [
        {
          label: '左',
          value: 'left'
        },
        {
          label: '右',
          value: 'right'
        }
      ]
    }
  },
  watch: {
    'config.customize.bgImgPosition': function (val) {
      this.bgImgPositionLabel = this.bgImgPosition.find(item => item.value == val).label
    }
  },
  mounted() {},
  methods: {
    async blobImage(content) {
      for await (const [index, item] of content.entries()) {
        const res = await this.$commonGet('common', 'downloadFile', { file: item.filePath, ext: 1 }, { responseType: 'blob', timeout: 0 })
        const blob = new Blob([res.data], { type: 'image/jpeg' })
        const temp = { ...content[index] }
        temp.filePath = window.URL.createObjectURL(blob)
        content.splice(index, 1, temp)
        console.log('content', content)
      }
    },
    //图片上传组件上传成功的回调，得到图片列表数组再存入当前config中
    // setImage(val) {
    //   this.config.customize.bgImgList = val
    //   if (this.config.customize.bgImgList.length > 0) {
    //     this.blobImage(this.config.customize.bgImgList)
    //   }
    // }
    setImage(val) {
      Object.keys(val).length > 0 ? (this.config.customize.bgImgList = [val]) : (this.config.customize.bgImgList = [])
      // if (this.config.customize.bgImgList.length > 0) {
      //   this.blobImage(this.config.customize.bgImgList)
      // }
    }
  }
}
</script>

<style lang="scss" scoped>
.lc-field-body {
  width: 97%;
  padding: 16px;
  //padding-bottom: 70px;
}
.border-radius-input-number {
  width: 80px;
  margin-right: 5px;
}
.bgi-position {
  color: #36474f;
  display: flex;
  flex-wrap: wrap;
  width: 60px;
  height: 60px;
  b {
    display: block;
    position: absolute;
    width: 40px;
    height: 40px;
    border: black solid 1px;
    left: 7px;
    top: 13px;
  }
  div {
    height: calc(100% / 3);
    width: calc(100% / 3);
  }
  ::v-deep .el-radio {
    .el-radio__input {
      .el-radio__inner {
        border-radius: 2px;
      }
    }
    .el-radio__input.is-checked .el-radio__inner::after {
      content: '';
      width: 8px;
      height: 3px;
      border: 2px solid white;
      border-top: transparent;
      border-right: transparent;
      text-align: center;
      display: block;
      position: absolute;
      top: 4px;
      left: 2px;
      vertical-align: middle;
      transform: rotate(-45deg);
      border-radius: 0px;
      background: none;
    }
  }
}
</style>
