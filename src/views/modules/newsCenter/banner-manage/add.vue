<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-24 08:42:26
-->
<template>
  <card-title title="横幅图管理">
    <div class="bannerS">
      <div class="">
        <span style="font-size: 14px">所属组织：</span
        ><el-select v-model="baseInfo.ownerOrganId" placeholder="请选择" @change="changeOrg">
          <el-option v-for="item in sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId"> </el-option>
        </el-select>
      </div>
      <el-tabs v-model="baseInfo.deviceType" :disabled="true" @tab-click="handleClick">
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
            :span-size="3"
            :form-items="baseForm.formItems"
            :list-types="baseForm.listTypes"
            :rules="rules"
          >
            <template #address>
              第
              <el-input-number v-model="baseInfo.locIndex" :precision="0" :min="0" :max="100" label="描述文字"></el-input-number>
              个栏目后
            </template>
            <template #image>
              <el-button v-if="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'" type="primary" @click="addImg"
                >添加</el-button
              >
              <!-- <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
                <div class="address">
                  <div style="width: 90px">地址：</div>
                  <el-input v-model="item.locLabel" :readonly="true" placeholder="点击选择" clearable @focus="chooseAddress(index, item)">
                  </el-input>
                </div>
                <el-button
                  v-show="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
                  class="delbtn"
                  type="danger"
                  @click="delRow(index)"
                  >删除行</el-button
                >
              </div> -->
            </template>
          </tr-block-form>
          <el-button
            v-if="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
            style="margin-bottom: 10px"
            type="primary"
            @click="addImg"
            >添加</el-button
          >
          <el-table :data="baseInfo.imageModels" class="table1" border style="width: 100%">
            <el-table-column prop="filePath" label="图片信息" align="center">
              <template slot-scope="scope">
                <img-cropper
                  :image-url-list="scope.row.images[0].filePath"
                  :img-index="scope.$index"
                  :fixed-ratio="fixedRatio"
                  :crop-option="cropOption"
                  @updateFileData="updateFileData"
                ></img-cropper>
              </template>
            </el-table-column>
            <el-table-column prop="name" align="center" label="地址">
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.locLabel"
                  :readonly="true"
                  placeholder="点击选择"
                  clearable
                  @focus="chooseAddress(scope.$index, scope.row)"
                >
                </el-input>
              </template>
            </el-table-column>
            <el-table-column prop="name" align="center" width="180px" label="操作">
              <template slot-scope="scope">
                <el-button
                  v-show="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
                  class="delbtn"
                  type="danger"
                  @click="delRow(scope.$index)"
                  >删除行</el-button
                >
              </template>
            </el-table-column>
          </el-table>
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
                ref="baseInfoFormM"
                label-width="auto"
                :data="baseInfo"
                :span-size="4"
                :form-items="baseForm.formItemsMobil"
                :list-types="baseForm.listTypes"
                :rules="rules"
              >
                <template #address>
                  第<el-input-number v-model="baseInfo.locIndex" :precision="0" :min="0" :max="100" label="描述文字"></el-input-number
                  >个栏目后
                </template>
              </tr-block-form>

              <el-button
                v-if="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
                style="margin-bottom: 10px"
                type="primary"
                @click="addImg"
                >添加</el-button
              >
              <el-table :data="baseInfo.imageModels" border style="width: 100%">
                <el-table-column prop="filePath" label="图片信息" align="center" width="400">
                  <template slot-scope="scope">
                    <img-cropper
                      :image-url-list="scope.row.images[0].filePath"
                      :img-index="scope.$index"
                      :fixed-ratio="fixedRatio"
                      :crop-option="cropOption"
                      @updateFileData="updateFileData"
                    ></img-cropper>
                  </template>
                </el-table-column>
                <el-table-column prop="name" align="center" label="地址">
                  <template slot-scope="scope">
                    <el-input
                      v-model="scope.row.locLabel"
                      :readonly="true"
                      placeholder="点击选择"
                      clearable
                      @focus="chooseAddress(scope.$index, scope.row)"
                    >
                    </el-input>
                  </template>
                </el-table-column>
                <el-table-column prop="name" align="center" width="180px" label="操作">
                  <template slot-scope="scope">
                    <el-button
                      v-show="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
                      class="delbtn"
                      type="danger"
                      @click="delRow(scope.$index)"
                      >删除行</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
              <!-- <template #image>
                  <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
                    <img-cropper
                      style="width: 400px"
                      :image-url-list="item.images[0].filePath"
                      :img-index="index"
                      :fixed-ratio="fixedRatio"
                      :crop-option="cropOption"
                      @updateFileData="updateFileData"
                    ></img-cropper>
                    <div class="address">
                      <div style="width: 60px">地址：</div>
                      <el-input
                        v-model="item.locLabel"
                        :readonly="true"
                        placeholder="点击选择"
                        clearable
                        @focus="chooseAddress(index, item)"
                      >
                      </el-input>
                    </div>
                    <el-button
                      v-show="baseInfo.type != 'long_single' && baseInfo.type != 'short_single'"
                      class="delbtn"
                      type="danger"
                      @click="delRow(index)"
                      >删除行</el-button
                    >
                  </div>
                </template> -->
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
      <div class="footer">
        <el-button @click="cancel">返 回</el-button>
        <el-button type="primary" @click="submit">保 存</el-button>
      </div>
      <el-dialog title="横幅地址" :visible.sync="dialogVisible" width="700px">
        <el-form ref="numberValidateForm" :model="addInfo" label-width="100px" class="demo-ruleForm">
          <el-form-item label="菜单类型" prop="locType" :rules="[{ required: true, message: '不能为空' }]">
            <el-radio-group v-model="addInfo.locType" @change="changMenuType()">
              <el-radio v-for="(item, index) in options" :key="index" :label="item.value" @change="changeRadio(item)">
                {{ item.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="labelName" prop="locLabel" :rules="[{ required: true, message: '不能为空' }]">
            <el-input
              v-if="addInfo.locType === 'news' || addInfo.locType === 'url'"
              v-model="addInfo.locLabel"
              style="width: 300px"
              :readonly="addInfo.locType === 'news'"
              placeholder="请输入内容"
              @focus="newsDia()"
            ></el-input>
            <el-select v-else v-model="addInfo.locValue" placeholder="请选择" @change="getLabel">
              <el-option
                v-for="item in addInfo.locType === 'column' ? ColumsList : TopicsList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="bannderAddress()">确 定</el-button>
        </span>
      </el-dialog>
      <tr-table-dialog
        ref="tr-table-dialog"
        :load-func="chooseLoadFunc"
        :columns="dialogOption.columns"
        title="新闻列表"
        :table="dialogOption.table"
        :form-data="dialogOption.formData"
        :form-list-types="dialogOption.listTypes"
        :form-items="dialogOption.formItems"
        :error-msg="dialogOption.errorMsg"
        @rest="dialogReset"
        @result="chooseResult"
      />
    </div>
  </card-title>
</template>
<script>
import ImgCropper from '../opreate/imgCropper.vue'
import TrTableDialog from '@/components/TrTableDialog'
import CardTitle from '@/components/CardTitleNewStyle.vue'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'add',
  components: {
    ImgCropper,
    TrTableDialog,
    CardTitle
  },
  data() {
    return {
      sysCodeList: [],
      logo: require('@/assets/images/logo.png'),
      addIndex: 0,
      labelName: '栏目名称',
      options: getDictionaryListFromType('banner_loc_type'),
      dialogVisible: false,
      TopicsList: [],
      fixedRatio: [10, 1],
      shortTopSrc: '',
      ColumsList: [],
      dialogOption: {
        formData: {},
        formItems: [
          {
            label: '新闻名',
            prop: 'title',
            bind: { placeholder: '请输入新闻名' }
          },
          {
            label: '栏目',
            prop: 'columnName',
            bind: { placeholder: '请输入栏目' }
          },
          {
            label: '发布时间范围',
            prop: 'publishTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        columns: [
          {
            label: '新闻名',
            align: 'center',
            prop: 'title'
          },
          {
            label: '栏目',
            align: 'center',
            prop: 'columnName'
          },
          {
            label: '发布人',
            align: 'center',
            prop: 'publishUserName'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          }
        ],
        table: {
          firstColumn: {
            type: 'radio',
            width: '50'
          }
        },
        width: ''
      },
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
        disabled: false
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
        ownerOrganId: '',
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
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            }
          },
          {
            label: '横幅类型',
            prop: 'type',
            type: 'select',
            disabled: !!this.$route.query.id,
            listTypeName: 'bannerTypeList',
            event: {
              change: nVal => {
                this.chageType(nVal)
              }
            }
          },
          {
            label: '位置',
            prop: 'locIndex',
            slotName: 'address'
          }
          // {
          //   label: '图片信息',
          //   prop: 'imageModels',
          //   slotName: 'image',
          //   span: 2
          // }
        ],
        formItemsMobil: [
          {
            label: '横幅名称',
            prop: 'name',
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
            event: {
              change: nVal => {
                this.chageType(nVal)
              }
            },
            span: 2
          },
          {
            label: '位置',
            prop: 'locIndex',
            slotName: 'address',
            span: 2
          }
          // {
          //   label: '图片信息',
          //   prop: 'imageModels',
          //   slotName: 'image',
          //   span: 4
          // }
        ]
      }
    }
  },

  async created() {
    const { id } = this.$route.query
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
      this.bannerTypeList()
    }
    await this.getListBySysCodeList()
    this.newMsgColums()
    this.newMsgTopics()
  },

  methods: {
    changeOrg() {
      this.newMsgColums()
      this.newMsgTopics()
    },
    async getListBySysCodeList() {
      return this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['news_center'] }).then(res => {
        if (res.code === 200) {
          this.sysCodeList = res.result
          if (res.result.length) {
            this.baseInfo.ownerOrganId = res.result[0].orgId
          }
        }
      })
    },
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
          // this.chageType(res.result.type)

          this.bannerTypeList()
          if (res.result.type === 'long_single') {
            this.topSrc = res.result.imageModels[0].images[0].filePath
          } else if (res.result.type === 'short_single') {
            this.shortTopSrc = res.result.imageModels[0].images[0].filePath
            console.log(this.shortTopSrc, 11)
          }
        }
      })
    },
    handleClick(val, event) {
      this.bannerTypeList()
      this.baseInfo = {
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
      }
      this.baseInfo.deviceType = val._props.name
      if (this.baseInfo.deviceType === 'pc') {
        this.fixedRatio = [10, 1]
      } else {
        this.fixedRatio = [17, 6]
      }
      this.shortTopSrc = ''
      this.topSrc = ''
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))

      delete param.publishTime
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      params.ownerOrganId = this.baseInfo.ownerOrganId
      const resp = await this.$commonGet('newsCenter', 'newhomeAllNews', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    dialogReset() {
      Object.assign(this.dialogOption.formData, {})
      this.$refs['tr-table-dialog'].loadData()
    },
    newMsgColums() {
      this.$commonGet('newsCenter', 'newMsgColums', { ownerOrganId: this.baseInfo.ownerOrganId }).then(res => {
        if (res.code === 200) {
          res.result.map(item => {
            item.value = item.value.toString()
          })
          this.ColumsList = res.result
        }
      })
    },
    chageType(nVal) {
      if (this.baseInfo.deviceType === 'pc') {
        if (nVal === 'short_single' || nVal === 'short_swiper') {
          this.fixedRatio = [52, 23]
        } else {
          this.fixedRatio = [10, 1]
        }
      } else {
        if (nVal === 'short_slide') {
          this.fixedRatio = [13, 7]
        } else {
          this.fixedRatio = [17, 6]
        }
      }
      this.shortTopSrc = ''
      this.topSrc = ''
      this.baseInfo.imageModels = [
        {
          locLabel: '',
          locType: '',
          locValue: '',
          images: [{ filePath: '' }]
        }
      ]
    },
    changMenuType() {
      this.addInfo.locLabel = ''
      this.addInfo.locValue = ''
    },
    delRow(val) {
      this.baseInfo.imageModels.splice(val, 1)
    },
    newMsgTopics() {
      this.$commonGet('newsCenter', 'newMsgTopics', { ownerOrganId: this.baseInfo.ownerOrganId }).then(res => {
        if (res.code === 200) {
          res.result.map(item => {
            item.value = item.value.toString()
          })
          this.TopicsList = res.result
        }
      })
    },
    cancel() {
      this.$router.go(-1)
    },

    submit() {
      let formToValidate
      if (this.baseInfo.deviceType === 'pc') {
        formToValidate = this.$refs['baseInfoForm']
      } else {
        formToValidate = this.$refs['baseInfoFormM']
      }
      formToValidate.$refs['tr-block-form'].validate(valid => {
        if (valid) {
          if (this.baseInfo.imageModels.length) {
            const allImagesValid = this.baseInfo.imageModels.every(imageModel => {
              // 检查 images 是否是数组且不为空
              if (!Array.isArray(imageModel.images) || imageModel.images.length === 0) {
                return false
              }
              // 检查 images 数组中每个对象的 filePath 字段是否不为空字符串
              const allFilepathsValid = imageModel.images.every(image => {
                return typeof image.filePath === 'string' && image.filePath.trim() !== ''
              })
              return allFilepathsValid
            })
            if (!allImagesValid) {
              this.$message.warning('图片信息不能为空')
              return
            }
          }
          console.log(this.baseInfo.imageModels, 11122)
          const allLocValuesValid = this.baseInfo.imageModels.every(imageModel => {
            if (imageModel.locType === 'url') {
              return true
            }
            return imageModel.locValue != ''
          })

          if (!allLocValuesValid) {
            this.$message.warning('地址不能为空')
            return
          }
          this.baseInfo.imageModels.map(item => {
            if (item.locType == 'url') {
              item.locValue = item.locLabel
            }
          })
          const org = this.sysCodeList.find(item => item.orgId === this.baseInfo.ownerOrganId)
          this.baseInfo.ownerOrganName = org ? org.orgName : ''

          const api = this.$route.query.id ? 'newBannerEdit' : 'newBannerSave'
          this.$commonPost('newsCenter', api, this.baseInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.$router.go(-1)
            }
          })
        }
      })
    },
    getLabel(val) {
      if (this.addInfo.locType === 'column') {
        const [colum] = this.ColumsList.filter(item => {
          return item.value == val
        })
        this.addInfo.locLabel = colum.label
      } else {
        const [colum] = this.TopicsList.filter(item => {
          return item.value == val
        })
        this.addInfo.locLabel = colum.label
      }
    },
    chooseAddress(index, item) {
      this.addIndex = index
      this.addInfo.locLabel = item.locLabel
      this.addInfo.locType = item.locType || 'column'
      this.addInfo.locValue = item.locValue
      this.dialogVisible = true
    },
    chooseResult(val) {
      this.addInfo.locLabel = val.title
      this.addInfo.locValue = val.id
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
    },
    bannderAddress() {
      console.log(this.addInfo, 111)
      this.baseInfo.imageModels[this.addIndex].locLabel = this.addInfo.locLabel
      this.baseInfo.imageModels[this.addIndex].locType = this.addInfo.locType
      this.baseInfo.imageModels[this.addIndex].locValue = this.addInfo.locValue
      this.dialogVisible = false
    },
    changeRadio(val) {
      this.addInfo.locLabel = ''
      if (val.value === 'column') {
        this.labelName = '栏目名称'
      } else if (val.value === 'topic') {
        this.labelName = '专题名称'
      } else if (val.value === 'news') {
        this.labelName = '新闻名称'
      } else if (val.value === 'url') {
        this.labelName = '链接地址'
      }
    },
    updateFileData(data, index) {
      if (this.baseInfo.type === 'short_single') {
        this.shortTopSrc = data?.filePath ?? ''
      } else if (this.baseInfo.type === 'long_single') {
        this.topSrc = data?.filePath ?? ''
      }
      this.baseInfo.imageModels[index].images = [data]
    }
  }
}
</script>
<style lang="scss" scoped>
.bannerImg {
  width: 100%;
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
.bannerS {
  padding: 10px 30px;
  .tr-block-form {
    padding: 10px 0 !important;
  }
}
::v-deep .table1 .el-table__row {
  height: 100px;
}
::v-deep .has-gutter {
  color: #000 !important;
}
</style>
