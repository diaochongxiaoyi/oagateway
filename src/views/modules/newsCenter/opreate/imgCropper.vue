<template>
  <div>
    <div v-if="imageUrl !== ''" class="btnUp1" :style="{ width: cropOption.width + 'px' }">
      <img :src="imageUrl" alt="" :style="{ width: newWidth }" />
      <!-- <div
        v-show="!cropOption.disabled"
        class="deleteBtn el-icon-delete"
        :style="{ left: cropOption.deleteLeft + 'px' }"
        @click.stop="deleteFn"
      ></div> -->
      <div class="btn">
        <el-button
          v-show="!cropOption.disabled"
          type="danger"
          :style="{ left: cropOption.deleteLeft + 'px' }"
          icon="el-icon-delete"
          circle
          @click.stop="deleteFn"
        ></el-button>
        <el-button icon="el-icon-search" circle @click.stop="() => (updateVisible = true)"></el-button>
      </div>

      <!-- <div
        class="updateBtn el-icon-zoom-in"
        :style="{ left: cropOption.updateLeft + 'px' }"
        @click.stop="() => (updateVisible = true)"
      ></div> -->
    </div>
    <div v-else class="btnUp">
      <label for="uploads"><i class="el-icon-plus" style="cursor: pointer"></i></label>
      <input
        id="uploads"
        :disabled="cropOption.disabled"
        type="file"
        accept="image/png, image/jpeg, image/gif, image/jpg"
        @change="uploadImg($event, 1)"
      />
    </div>

    <!-- 若有点击图片放大的需求可使用 -->
    <el-dialog title="图片裁剪" :visible.sync="updateVisible" :close-on-click-modal="false" append-to-body>
      <img width="100%" :src="imageUrl" alt="" />
    </el-dialog>

    <el-dialog v-if="show" id="appBox" :close-on-click-modal="false" :visible.sync="show" width="1000px" append-to-body>
      <div style="display: flex">
        <div class="cut">
          <vue-cropper
            ref="cropper"
            :img="option.img"
            :output-size="option.size"
            :output-type="option.outputType"
            :info="true"
            :full="option.full"
            :fixed="fixed"
            :fixed-number="fixedRatio"
            :can-move="option.canMove"
            :can-move-box="option.canMoveBox"
            :fixed-box="option.fixedBox"
            :original="option.original"
            :auto-crop="option.autoCrop"
            :auto-crop-width="cropOption.autoCropWidth"
            :auto-crop-height="cropOption.autoCropHeight"
            :center-box="option.centerBox"
            :high="option.high"
            mode="cover"
            :max-img-size="option.max"
            @real-time="realTime"
          >
          </vue-cropper>
        </div>
        <div
          class="show-preview"
          :style="{ width: previews.w + 'px', height: previews.h + 'px', overflow: 'hidden', 'margin-left': '50px' }"
        >
          <div :style="previews.div">
            <img :src="previews.url" :style="previews.img" alt="" />
          </div>
        </div>
      </div>
      <div class="menuBox">
        <div class="menuBtn el-icon-zoom-in" @click="changeScale(1)"></div>
        <div class="menuBtn el-icon-zoom-out" @click="changeScale(-1)"></div>
        <div class="menuBtn el-icon-back" @click="rotateLeft"></div>
        <div class="menuBtn el-icon-right" @click="rotateRight"></div>
      </div>
      <div class="test-button">
        <el-button v-if="!isLoading" class="sureBtn" type="primary" @click="clickSure">确 定</el-button>
        <el-button v-else class="sureBtn" type="primary" :loading="isLoading">上传中</el-button>
        <el-button class="closeBtn" @click="closeShow">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { VueCropper } from 'vue-cropper'
// import  imageUpload  from '@/components/cropper/api/cropper' // 上传图片的接口 生成url地址

export default {
  name: 'cropper',
  components: {
    VueCropper
  },
  props: {
    cropOption: {
      type: Object,
      default: () => {},
      require: true
    },
    imgIndex: {
      type: Number,
      default: 0
    },
    imageUrlList: {
      type: String,
      default: ''
    },
    fixedRatio: {
      type: Array,
      default: () => [10, 1]
    },
    newWidth: {
      type: String,
      default: '300px'
    }
  },
  data() {
    return {
      previews: {
        w: 400,
        h: 400
      },
      option: {
        img: '', // 上传图片地址
        size: 1, // 输出图片大小
        full: true, // 是否输出原图比例
        outputType: 'png', // 输出图片格式
        canMove: true, // 图片是否可移动
        fixedBox: false, // 截图框是否固定
        original: true, // 图片是否按比例
        canMoveBox: true, // 截图框是否可移动
        autoCrop: true, // 是否开启截图
        // 只有自动截图开启 宽度高度才生效
        autoCropWidth: '', // 输出图片宽高
        autoCropHeight: '', // 输出图片宽高
        centerBox: true, // 是否开启截图框固定宽高
        high: true, // 是否开启图片移动
        max: 99999 // 输出图片大小限制
      },
      show: false, // 显示裁剪弹窗
      fixed: true, // 是否开启截图框宽高固定比例
      fixedNumber: [10, 1], // 截图框固定宽高
      imageUrl: this.imageUrlList || '', // 图片地址
      updateVisible: false, // 显示预览弹窗
      isLoading: false // 是否在上传
    }
  },
  watch: {
    imageUrlList: {
      handler(newVal) {
        this.imageUrl = newVal || ''
      },
      immediate: true, // 初次加载时立即触发
      deep: true // 深度监听
    }
  },

  methods: {
    closeShow() {
      this.option.img = ''
      this.show = false
      document.getElementById('uploads').value = ''
    },
    deleteFn() {
      this.imageUrl = ''
      this.$emit('updateFileData', '', this.imgIndex)
    },

    changeScale(num) {
      num = num || 1
      this.$refs.cropper.changeScale(num)
    },
    rotateLeft() {
      this.$refs.cropper.rotateLeft()
    },
    rotateRight() {
      this.$refs.cropper.rotateRight()
    },

    // 实时预览函数
    realTime(data) {
      this.previews = data
    },
    clickSure() {
      this.isLoading = true //  上传图片时的过渡效果
      this.$refs.cropper.getCropBlob(async data => {
        const url = URL.createObjectURL(data)

        const formData = new FormData()
        formData.append('file', data, 'cropped-image.jpg')
        try {
          const res = await this.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
          if (res.code === 200) {
            this.loading = false
            this.imageUrl = res.result.filePath
            this.isLoading = false
            this.show = false // 关闭裁剪对话框
            this.$emit('updateFileData', res.result, this.imgIndex)
          }
        } catch (error) {
          this.loading = false
          // console.log(error)
        }
      })
    },
    handleImageUpdate(e) {
      this.show = true
      this.option.img = e[0].filePath
    },
    uploadImg(e, num) {
      //上传图片
      const file = e.target.files[0]
      this.show = true
      if (!/\.(gif|jpg|jpeg|png|bmp|GIF|JPG|PNG)$/.test(e.target.value)) {
        alert('图片类型必须是.gif,jpeg,jpg,png,bmp中的一种,请重新选择')
        return false
      }
      const reader = new FileReader()
      //
      reader.onload = e => {
        let data
        if (typeof e.target.result === 'object') {
          // 把Array Buffer转化为blob 如果是base64不需要
          data = window.URL.createObjectURL(new Blob([e.target.result]))
        } else {
          data = e.target.result
        }
        if (num === 1) {
          this.option.img = data
        } else if (num === 2) {
          this.example2.img = data
        }
      }
      // 转化为base64
      reader.readAsDataURL(file)
      // 转化为blob
      // reader.readAsArrayBuffer(file)
    }
  }
}
</script>
<style scoped>
* {
  margin: 0;
  padding: 0;
}

.cut {
  width: 480px;
  height: 300px;
  flex-shrink: 0;
  display: flex;
  margin-bottom: 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.cropperModal {
  width: 4636px;
  height: 300px;
}

.c-item {
  max-width: 800px;
  margin: 20px auto 10px;
}

.content {
  max-width: 1200px;
  margin: auto auto 100px;
}

.test-button {
  display: flex;
  align-content: center;
  justify-content: flex-end;
}

.btnUp {
  width: 80px;
  height: 80px;
  display: inline-block;
  border-radius: 5px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  background-color: #fbfdff;
  cursor: pointer;
  text-align: center;
  line-height: 140px;
  font-size: 20px;
  color: #dcdfe6;
  position: relative;
}

.btnUp i {
  width: 100%;
  height: 100%;
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  align-items: center;
  justify-content: center;
}

.showImg {
  height: 140px;
  display: inline-block;
  border-radius: 5px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  background-color: #fbfdff;
  cursor: pointer;
  text-align: center;
  line-height: 140px;
  font-size: 20px;
  color: #dcdfe6;
  position: relative;
}

.showImg img {
  width: 100%;
  height: 100%;
}

.showImg:hover .powerBtn {
  visibility: visible;
}

#uploads {
  position: absolute;
  clip: rect(0 0 0 0);
}

.tip {
  color: #8c939d;
  display: flex;
  justify-content: center;
  font-size: 12px;
}

.powerBtn {
  visibility: hidden;
  position: absolute;
  font-size: 24px;
  width: 24px;
  height: 24px;
  color: #fefeff;
  cursor: pointer;
}

.sureBtn {
  display: inline-block;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  text-align: center;
  box-sizing: border-box;
  outline: none;
  margin: 20px 10px 0 0;
  padding: 9px 15px;
  font-size: 14px;
  border-radius: 4px;
  color: #fff;
  background-color: #409eff;
  border-color: #409eff;
  transition: all 0.2s ease;
  text-decoration: none;
  user-select: none;
}

.closeBtn {
  display: inline-block;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  background: #fff;
  border: 1px solid #c0ccda;
  color: #1f2d3d;
  text-align: center;
  box-sizing: border-box;
  outline: none;
  margin: 20px 10px 0 0;
  padding: 9px 15px;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.2s ease;
  text-decoration: none;
  user-select: none;
}

.menuBox {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  height: 30px;
  width: 460px;
  justify-content: center;
}

.menuBtn {
  white-space: nowrap;
  cursor: pointer;
  background: #ff4d51;
  color: #fff;
  text-align: center;
  box-sizing: border-box;
  outline: none;
  margin-right: 10px;
  padding: 9px 15px;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.2s ease;
  text-decoration: none;
  user-select: none;
  height: 30px;
  width: 50px;
}

.des {
  line-height: 30px;
}

code.language-html {
  padding: 10px 20px;
  margin: 10px 0;
  display: block;
  background-color: #333;
  color: #fff;
  overflow-x: auto;
  font-family: Consolas, Monaco, Droid, Sans, Mono, Source, Code, Pro, Menlo, Lucida, Sans, Type, Writer, Ubuntu, Mono;
  border-radius: 5px;
  white-space: pre;
}

.show-info {
  margin-bottom: 50px;
}

.show-info h2 {
  line-height: 50px;
}

.title {
  display: block;
  text-decoration: none;
  text-align: center;
  line-height: 1.5;
  margin: 20px 0px;
  background-image: -webkit-linear-gradient(
    left,
    #3498db,
    #f47920 10%,
    #d71345 20%,
    #f7acbc 30%,
    #ffd400 40%,
    #3498db 50%,
    #f47920 60%,
    #d71345 70%,
    #f7acbc 80%,
    #ffd400 90%,
    #3498db
  );
  color: transparent;
  -webkit-background-clip: text;
  background-size: 200% 100%;
  animation: slide 5s infinite linear;
  font-size: 40px;
}

.test {
  height: 500px;
}

.model {
  position: fixed;
  z-index: 10;
  width: 100vw;
  height: 100vh;
  overflow: auto;
  top: 0;
  left: 0;
  background: rgba(0, 0, 0, 0.8);
}

.model-show {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;
  height: 100vh;
}

.model img {
  display: block;
  margin: auto;
  max-width: 80%;
  user-select: none;
  background-position: 0 0, 10px 10px;
  background-size: 20px 20px;
  background-image: linear-gradient(45deg, #eee 25%, transparent 25%, transparent 75%, #eee 75%, #eee 100%),
    linear-gradient(45deg, #eee 25%, white 25%, white 75%, #eee 75%, #eee 100%);
}

.c-item {
  display: block;
  user-select: none;
}

@keyframes slide {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: -100% 0;
  }
}
.btn {
  display: block;
  margin-left: 10px;
  display: flex;
  justify-content: center; /* 水平居中 */
  align-items: flex-end; /* 垂直方向对齐到底部 */
}
.btnUp1 {
  display: flex;
}
</style>
