<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 10:17:00
-->
<template>
  <el-dialog width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" :title="title" @close="dialogVisible = false">
    <el-form ref="form" class="archive-form" size="mini" label-width="80px" :model="form" :rules="rules" :disabled="type === 'detail'">
      <el-form-item label="显示名称" prop="journalName">
        <el-input v-model="form.journalName" />
      </el-form-item>
      <el-form-item label="打开方式" prop="openingMethod">
        <el-select v-model="form.openingMethod" style="width: 448px">
          <el-option
            v-for="item in [
              { label: '当前窗口', value: '_self' },
              { label: '新窗口', value: '_blank' }
            ]"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="期刊类型" prop="journalType">
        <el-select v-model="form.journalType" style="width: 448px" @change="changeType">
          <el-option
            v-for="item in [
              { label: 'HTML', value: 'HTML' },
              { label: 'pdf', value: 'pdf' }
            ]"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="form.journalType === 'HTML'" label="HTML" prop="html">
        <el-input v-model="form.html" />
      </el-form-item>
      <el-form-item v-if="form.journalType === 'pdf'" label="文件上传" prop="fileJson">
        <accessory-upload
          v-model="form.fileJson"
          title=""
          :limit="1"
          :show-upload="type !== 'detail'"
          accept=".pdf"
          @updateFileData="getPdf"
        ></accessory-upload>
      </el-form-item>
      <el-form-item label="封面上传" prop="pictureJson">
        <!-- <accessory-upload
          v-model="form.pictureJson"
          title=""
          :limit="1"
          :show-upload="type !== 'detail'"
          accept=".jpg,.jpeg,.png"
          @updateFileData="getCover"
        ></accessory-upload> -->
        <img-cropper
          :image-url-list="form.pictureJson"
          :fixed-ratio="fixedRatio"
          :crop-option="cropOption"
          :new-width="'100px'"
          @updateFileData="getCover"
        ></img-cropper>
      </el-form-item>
    </el-form>
    <div v-if="type !== 'detail'" slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="hanldeConfirm">提交</el-button>
    </div>
  </el-dialog>
</template>
<script>
import API from '../api.js'
import AccessoryUpload from '@/components/AccessoryUpload'
import ImgCropper from '../../../../views/modules/newsCenter/opreate/imgCropper.vue'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'

export default {
  name: 'AddJournalDialog',
  components: { AccessoryUpload, ImgCropper },
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      title: '',
      type: 'add',
      dialogVisible: false,
      form: {
        id: '',
        journalName: '',
        openingMethod: '_self',
        journalType: 'HTML',
        html: '',
        fileJson: [],
        pictureJson: ''
      },
      rules: {
        journalName: [{ required: true, message: '请输入显示名称', trigger: 'blur' }],
        openingMethod: [{ required: true, message: '请选择打开方式', trigger: 'blur' }],
        journalType: [{ required: true, message: '请选择期刊类型', trigger: 'blur' }],
        html: [{ required: true, message: '请输入HTML地址', trigger: 'blur' }],
        fileJson: [{ required: false, message: '请上传文件', trigger: 'blur' }]
      },
      cropOption: {
        // 如果只是单组件使用的话，可以直接写在cropper组件中，这里是多组件使用，如：头像上传，广告上传，头像与广告的上传框宽高不一样，还有查看弹窗禁用上传功能等
        autoCropWidth: '300',
        autoCropHeight: '150',
        width: 900,
        deleteLeft: 230,
        updateLeft: 180,
        disabled: false
      },
      fixedRatio: [3, 4]
    }
  },
  watch: {},

  created() {},
  methods: {
    // 显示
    show(type, id) {
      this.title = type === 'add' ? '添加期刊' : type === 'edit' ? '编辑期刊' : '查看期刊'
      this.type = type
      if (type === 'add') {
        this.form = {
          id: '',
          journalName: '',
          openingMethod: '_self',
          journalType: 'HTML',
          html: '',
          fileJson: [],
          pictureJson: ''
        }
      }
      if (id) {
        this.fetchDetailById(id)
      }
      this.dialogVisible = true
    },
    // 获取详情
    async fetchDetailById(id) {
      const res = await trRequestGet(API.getOneById, { id: id }).catch(console.log)
      if (res.code === 200) {
        this.form = res.result
        if (this.form.fileJson) {
          this.form.fileJson = JSON.parse(this.form.fileJson)
        }
      }
    },
    // 获取 pdf
    getPdf(file) {
      this.form.fileJson = file
    },
    // 获取封面
    getCover(file) {
      this.form.pictureJson = file.fileUrl
    },
    changeType(value) {
      this.form.html = ''
      this.form.fileJson = []
      if (value === 'HTML') {
        this.rules.html[0].required = true
        this.rules.fileJson[0].required = false
      } else {
        this.rules.html[0].required = false
        this.rules.fileJson[0].required = true
      }
      this.$refs['form'].clearValidate(['html', 'fileJson'])
    },
    // 确认
    async hanldeConfirm() {
      this.$refs['form'].validate(async valid => {
        if (valid) {
          const apiName = this.type === 'add' ? (this.config?.customize.id ? 'SecSave' : 'save') : 'updateById'
          const tips = this.type === 'add' ? '保存成功' : '修改成功'
          const params = {
            ...this.form,
            journalId: this.config?.customize.id,
            portalPageId: JSON.parse(localStorage.getItem('pageInfo')).id,
            portalPageCode: JSON.parse(localStorage.getItem('pageInfo')).code
          }
          console.log(params)
          if (params.fileJson.length > 0) {
            params.fileJson = JSON.stringify(params.fileJson)
          } else {
            params.fileJson = ''
          }
          if (params.pictureJson) {
            try {
              const imgRes = await this.$commonGet(
                'common',
                'downloadFile',
                { file: params.pictureJson },
                { responseType: 'blob', timeout: 0, hideLoading: true }
              )
              const blob = new Blob([imgRes.data], { type: 'image/jpeg' })
              params.pictureJson = window.URL.createObjectURL(blob)
            } catch (error) {
              console.error('下载封面图失败:', error)
            }
          }
          trRequestPost(API[apiName], params).then(res => {
            if (res.code === 200) {
              if (this.config.customize.id === '') {
                this.config.customize.id = res.result
              }
              this.$message.success(tips)
              this.$emit('success')
            }
          })
        }
      })
      this.dialogVisible = false
    }
  }
}
</script>
<style lang="scss" scoped></style>
