<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-24 08:42:26
-->
<template>
  <div class="padding20">
    <el-tabs v-model="baseInfo.deviceType">
      <el-tab-pane label="PC端横幅 " name="pc" :disabled="isEdit">
        <div class="bannerImg">
          <div v-if="baseInfo.type === 'long_single'">
            <el-image :src="topSrc" class="signImg">
              <div slot="error" class="image-slot">
                <i class="el-icon-picture-outline"></i>
              </div>
            </el-image>
          </div>
          <div v-if="baseInfo.type === 'long_swiper'">
            <el-carousel trigger="click" height="150px">
              <el-carousel-item v-for="(item, index) in baseInfo.imageModels" :key="index">
                <el-image :src="item.images[0].filePath" class="signImg">
                  <div slot="error" class="image-slot">
                    <i class="el-icon-picture-outline"></i>
                  </div>
                </el-image>
              </el-carousel-item>
            </el-carousel>
          </div>
          <div v-if="baseInfo.type === 'short_single'">
            <el-image :src="shortTopSrc" class="short-signImg">
              <div slot="error" class="image-slot">
                <i class="el-icon-picture-outline"></i>
              </div>
            </el-image>
          </div>
          <div v-if="baseInfo.type === 'short_swiper'">
            <el-carousel trigger="click" height="230px">
              <el-carousel-item v-for="(item, index) in baseInfo.imageModels" :key="index">
                <el-image :src="item.images[0].filePath" class="short-signImg">
                  <div slot="error" class="image-slot">
                    <i class="el-icon-picture-outline"></i>
                  </div>
                </el-image>
              </el-carousel-item>
            </el-carousel>
          </div>
        </div>
        <tr-block-form
          ref="baseInfoForm"
          label-width="auto"
          :data="baseInfo"
          :span-size="4"
          :form-items="baseForm.formItems"
          :list-types="baseForm.listTypes"
          :rules="rules"
        >
          <template #address>
            第
            <el-input-number
              v-model="baseInfo.locIndex"
              :disabled="true"
              :precision="0"
              :min="1"
              :max="100"
              label="描述文字"
            ></el-input-number>
            个栏目后
          </template>
          <template #image>
            <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
              <img-cropper
                style="width: 400px"
                :image-url-list="item.images[0].filePath"
                :img-index="index"
                :fixed-ratio="fixedRatio"
                :disabled="true"
                :crop-option="cropOption"
              ></img-cropper>
              <div class="address">
                <div style="width: 60px">地址：</div>
                <span>{{ item.locLabel }}</span>
              </div>
            </div>
          </template>
        </tr-block-form>
      </el-tab-pane>

      <el-tab-pane label="移动端横幅" name="mobile" :disabled="isEdit">
        <div style="display: flex">
          <div class="left-card">
            <div class="card-title" style="margin: 18px 0 18px 0">首页预览效果</div>
            <div class="iphoneBack">
              <div class="content">
                <div class="title">
                  <div class="search">
                    <van-image class="img" width="30" height="30" :src="logo" />
                    <van-search class="input" shape="round" background="rgb(0,61,80)" placeholder="请输入搜索关键词" />
                  </div>
                  <div class="tabs">
                    <van-tabs class="tab">
                      <van-tab title="首页" name="a" style="background-color: #fff">
                        <div class="bannerImg m-ban">
                          <div v-if="baseInfo.type === 'long_single'">
                            <el-image :src="topSrc" class="signImg">
                              <div slot="error" class="image-slot">
                                <i class="el-icon-picture-outline"></i>
                              </div>
                            </el-image>
                          </div>
                          <div v-if="baseInfo.type === 'long_swiper'">
                            <el-carousel trigger="click" height="150px">
                              <el-carousel-item v-for="(item, index) in baseInfo.imageModels" :key="index">
                                <el-image :src="item.images[0].filePath" class="signImg">
                                  <div slot="error" class="image-slot">
                                    <i class="el-icon-picture-outline"></i>
                                  </div>
                                </el-image>
                              </el-carousel-item>
                            </el-carousel>
                          </div>
                          <div v-if="baseInfo.type === 'short_slide'" class="slide">
                            <el-image
                              v-for="(item, index) in baseInfo.imageModels"
                              :key="index"
                              :src="item.images[0].filePath"
                              class="slideImg"
                            >
                              <div slot="error" class="image-slot">
                                <i class="el-icon-picture-outline"></i>
                              </div>
                            </el-image>
                          </div>
                        </div>
                      </van-tab>
                      <van-tab title="固定栏目1" name="b"></van-tab>
                      <van-tab title="固定栏目2" name="c"></van-tab>
                    </van-tabs>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="right-card">
            <tr-block-form
              ref="baseInfoForm"
              label-width="auto"
              :data="baseInfo"
              :span-size="4"
              :form-items="baseForm.formItemsMobil"
              :list-types="baseForm.listTypes"
              :rules="rules"
            >
              <template #image>
                <el-button v-if="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'" type="primary" @click="addImg"
                  >添加</el-button
                >
                <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
                  <img-cropper
                    style="width: 400px"
                    :image-url-list="item.images[0].filePath"
                    :img-index="index"
                    :disabled="true"
                    :fixed-ratio="fixedRatio"
                    :crop-option="cropOption"
                  ></img-cropper>
                  <div class="address">
                    <div style="width: 60px">地址：</div>
                    <span>{{ item.locLabel }}</span>
                  </div>
                </div>
              </template>
            </tr-block-form>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    <div class="footer">
      <el-button @click="cancel">返 回</el-button>
    </div>
  </div>
</template>
<script>
import ImgCropper from '../opreate/imgCropper.vue'
import TrTableDialog from '@/components/TrTableDialog'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'add',
  components: {
    ImgCropper,
    TrTableDialog
  },
  data() {
    return {
      logo: require('@/assets/images/logo.png'),
      addIndex: 0,
      labelName: '栏目名称',
      options: getDictionaryListFromType('banner_loc_type'),
      dialogVisible: false,
      fixedRatio: [10, 1],
      shortTopSrc: '',

      imageUrl: '',
      longImgList: [],
      topSrc: '',
      cropOption: {
        // 如果只是单组件使用的话，可以直接写在cropper组件中，这里是多组件使用，如：头像上传，广告上传，头像与广告的上传框宽高不一样，还有查看弹窗禁用上传功能等
        autoCropWidth: '300',
        autoCropHeight: '150',
        width: 900,
        deleteLeft: 230,
        updateLeft: 180,
        disabled: true
      },
      rules: {
        name: [{ required: true, message: '请输入横幅名称', trigger: 'blur' }],
        type: [{ required: true, message: '请选择横幅类型', trigger: 'blur' }],
        locIndex: [{ required: true, message: '请输入横幅位置', trigger: 'blur' }],
        imageModels: [{ required: true, message: '请输入横幅名称', trigger: 'blur' }]
      },
      addInfo: {
        locType: 'column',
        locLabel: '',
        locValue: ''
      },
      baseInfo: {
        type: 'long_single',
        deviceType: 'pc',
        imageModels: [
          {
            locLabel: '',
            locType: '',
            locValue: '',
            images: [{ filePath: '' }]
          }
        ]
      },
      baseForm: {
        listTypes: {
          bannerTypeList: []
        },
        formItems: [
          {
            label: '横幅名称',
            prop: 'name',
            disabled: true,
            type: 'textarea',
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            },
            span: 2
          },
          {
            label: '横幅类型',
            prop: 'type',
            type: 'select',
            disabled: !!this.$route.query.id,
            listTypeName: 'bannerTypeList',

            span: 1
          },
          {
            label: '位置',
            disabled: true,
            prop: 'locIndex',
            slotName: 'address',
            span: 1
          },
          {
            label: '图片信息',
            disabled: true,
            prop: 'imageModels',
            slotName: 'image',
            span: 2
          }
        ],
        formItemsMobil: [
          {
            label: '横幅名称',
            disabled: true,
            prop: 'name',
            type: 'textarea',
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            },
            span: 4
          },
          {
            label: '横幅类型',
            prop: 'type',
            type: 'select',
            disabled: !!this.$route.query.id,
            listTypeName: 'bannerTypeList',

            span: 2
          },
          {
            label: '图片信息',
            disabled: true,
            prop: 'imageModels',
            slotName: 'image',
            span: 4
          }
        ]
      }
    }
  },

  created() {
    const { id } = this.$route.query
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
      this.bannerTypeList()
    }
  },
  methods: {
    bannerTypeList() {
      this.baseForm.listTypes.bannerTypeList = []
      getDictionaryListFromType('banner_type').map(item => {
        if (item.ext1.includes(this.baseInfo.deviceType)) {
          this.baseForm.listTypes.bannerTypeList.push(item)
        }
      })
    },
    getDetail() {
      this.$commonGet('newsCenter', 'newBannerDetail', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
          this.bannerTypeList()
          if (res.result.type === 'long_single') {
            this.topSrc = res.result.imageModels[0].images[0].filePath
          } else if (res.result.type === 'short_single') {
            this.shortTopSrc = res.result.imageModels[0].images[0].filePath
          }
        }
      })
    },

    changMenuType() {
      this.addInfo.locLabel = ''
      this.addInfo.locValue = ''
    },

    cancel() {
      this.$router.go(-1)
    },

    newsDia() {
      if (this.addInfo.locType !== 'news') {
        return
      }
      this.$refs['tr-table-dialog'].show()
    },
    addImg() {
      this.baseInfo.imageModels.push({
        locLabel: '',
        locType: '',
        locValue: '',
        images: [{ filePath: '' }]
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.bannerImg {
  width: 100%;
  padding: 10px 30px;
  text-align: center;
  .signImg {
    // width: calc(100vw - 200px - 50px);
    width: 100%;
    height: 160px;
    text-align: center;
    background: #cccccc21;
    line-height: 160px;
    font-size: 30px;
  }
  .short-signImg {
    width: 530px;
    height: 230px;
    text-align: center;
    background: #cccccc21;
    line-height: 230px;
    font-size: 30px;
  }
}
.address {
  margin-left: 20px;
  display: flex;
}
.footer {
  margin-top: 30px;
  text-align: center;
}
.delbtn {
  height: 30px;
  margin-left: 20px;
}
.right-card {
  margin-left: 50px;
  width: 800px;
}

.left-card {
  width: 25%;
  min-width: 300px;
  height: 700px;
  .iphoneBack {
    overflow: auto;
    height: 617px;
    width: 305px;
    padding: 38px 20px 20px 20px;
    margin-left: -3px;
    background: url('./iphone.png') no-repeat;
    background-size: 100%;
  }
}
.content {
  overflow: auto;
  height: 96%;
  .title {
    background: rgb(0, 61, 80);
    .search {
      display: flex;
      align-items: center;
      margin-left: 10px;
      .input {
        width: 90%;
      }
    }
  }
  ::v-deep .van-tabs__nav {
    background: rgb(0, 61, 80);
    .van-tab {
      color: #fff;
    }
    .van-tabs__line {
      background-color: #fff;
    }
  }
  .tabs {
    display: flex;
    .tab {
      width: 100%;
    }
    .icon1 {
      margin-top: 0.5em;
    }
  }
}
.m-ban {
  padding: 10px 0 0 0;
  text-align: left;
  .signImg {
    height: 94px;
    line-height: 94px;
  }
  .slide {
    overflow-x: auto; /* 启用横向滚动 */
    white-space: nowrap; /* 防止图片换行 */
  }
  .slideImg {
    text-align: left;
    width: 31%;
    margin-left: 1%;
  }
}
</style>
