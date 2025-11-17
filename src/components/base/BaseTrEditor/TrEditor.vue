<template>
  <div class="local-quill-editor">
    <quill-editor
      ref="QuillEditor1"
      v-model="content"
      :options="editorOption"
      class="editor"
      :disabled="disabled"
      @blur="onEditorBlur"
      @focus="onEditorFocus"
      @change="onEditorChange"
      @ready="onEditorReady($event)"
    />
    <div v-if="dialogVisible">
      <el-dialog :visible.sync="dialogVisible" title="上传视频" show-close @before-close="handleBeforeDialogClose">
        <base-big-size-upload v-model="videoList" @updateFileData="handleVideoUpdate" />
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
        </span>
      </el-dialog>
    </div>
    <div v-if="imgDialogVisible">
      <el-dialog :visible.sync="imgDialogVisible" title="上传图片" show-close @before-close="handleBeforeDialogClose">
        <accessory-upload
          v-model="imageList"
          style="margin-bottom: 20px"
          title="图片"
          accept=".jpg,.jpeg,.png,.gif"
          :show-word="false"
          @updateFileData="handleImageUpdate"
        />
      </el-dialog>
    </div>
  </div>
</template>

<script>
// 引入样式和quillEditor
import commomApi from '@/apis/modules/common.js'
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import 'quill/dist/quill.bubble.css'
import { quillEditor, Quill } from 'vue-quill-editor'
import { debounce } from 'lodash'
import BaseBigSizeUpload from '@/components/base/BaseBigSizeUpload'
import imageResize from 'quill-image-resize-module'
import Video from './video'
import AccessoryUpload from '@/components/AccessoryUpload'
import { addQuillTitle } from './quill-title.js'
import { lineHeightStyle } from './lineHeight'
import './font.css'
Quill.register(Video, true)
// import { ElUploader } from 'element-ui'
// 工具栏配置项
const fonts = ['SimSun', 'SimHei', 'Microsoft-YaHei', 'KaiTi', 'FangSong', 'Arial', 'Times-New-Roman', 'sans-serif']
// 自定义字号的大小，注意下面的内容要和css里面对应上
const sizes = [false, '16px', '18px', '20px', '22px', '26px', '28px', '30px']
const Size = Quill.import('formats/size')
Size.whitelist = sizes
const Font = Quill.import('formats/font')
Font.whitelist = fonts //将字体加入到白名单
Quill.register(Font, true)
Quill.register('modules/imageResize', imageResize)
const toolbarOptions = [
  // 加粗 斜体 下划线 删除线 -----['bold', 'italic', 'underline', 'strike']
  ['bold', 'italic', 'underline', 'strike'],
  // 引用  代码块-----['blockquote', 'code-block']
  ['blockquote', 'code-block'],
  // 1、2 级标题-----[{ header: 1 }, { header: 2 }]
  [{ header: 1 }, { header: 2 }],
  // 有序、无序列表-----[{ list: 'ordered' }, { list: 'bullet' }]
  [{ list: 'ordered' }, { list: 'bullet' }],
  // 上标/下标-----[{ script: 'sub' }, { script: 'super' }]
  [{ script: 'sub' }, { script: 'super' }],
  // 缩进-----[{ indent: '-1' }, { indent: '+1' }]
  [{ indent: '-1' }, { indent: '+1' }],
  // 文本方向-----[{'direction': 'rtl'}]
  [{ direction: 'rtl' }],
  // 字体大小-----[{ size: ['small', false, 'large', 'huge'] }]
  [{ size: sizes }],
  // 标题-----[{ header: [1, 2, 3, 4, 5, 6, false] }]
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  // 字体颜色、字体背景颜色-----[{ color: [] }, { background: [] }]
  [{ color: [] }, { background: [] }],
  // 字体种类-----[{ font: [] }]
  [{ font: fonts }],
  // 对齐方式-----[{ align: [] }]
  [{ align: [] }],
  // 清除文本格式-----['clean']
  ['clean'],
  // 链接、图片、视频-----['link', 'image', 'video']
  ['image', 'video'],
  [{ lineheight: ['initial', '1', '1.5', '1.75', '2', '3', '4', '5'] }]
]

export default {
  name: 'TrEditor',
  // 注册 quillEditor
  components: {
    AccessoryUpload,
    quillEditor,
    BaseBigSizeUpload
    // ElUploader
  },
  props: {
    passByContent: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      indexVideo: '',
      dialogVisible: false,
      imgDialogVisible: false,
      content: '',
      videoList: [],
      imageList: [],
      editorOption: {
        modules: {
          imageResize: {
            //控制图片编辑的，实现功能就是这一段代码
            displayStyles: {
              backgroundColor: 'black',
              border: 'none',
              color: 'white'
            },
            modules: ['Resize', 'DisplaySize', 'Toolbar']
          },
          clipboard: {
            matchers: [[Node.ELEMENT_NODE, this.handleCustomMatcher]]
          },
          toolbar: {
            container: toolbarOptions,
            handlers: {
              video: () => {
                this.onVideo()
              },
              lineheight: value => {
                if (value) {
                  const quill = this.$refs.QuillEditor1.quill
                  quill.format('lineHeight', value)
                }
              },
              image: () => {
                this.onImage()
              }
            }
          }
          // imageResize: {
          //   displayStyles: {
          //     backgroundColor: 'black',
          //     border: 'none',
          //     color: 'white'
          //   },
          //   modules: ['Resize', 'DisplaySize', 'Toolbar']
          // }
        },
        theme: 'snow',
        placeholder: '请输入正文'
      }
    }
  },
  watch: {
    passByContent: {
      handler(newVal) {
        this.content = newVal
      },
      immediate: true
    }
  },
  mounted() {
    addQuillTitle()
  },
  methods: {
    onEditorReady(quill) {
      Quill.register({ 'formats/lineHeight': lineHeightStyle }, true)
    },
    setContent(newContent) {
      this.content = newContent
    },
    onVideo() {
      this.dialogVisible = true
    },
    onImage() {
      this.imageList = []
      this.imgDialogVisible = true
    },
    insertText(text) {
      const range = this.$refs['QuillEditor1'].quill.getSelection(true)
      if (range === null) {
        this.indexVideo = 0
      } else {
        this.indexVideo = range.index
      }
      const quill = this.$refs['QuillEditor1'].quill
      quill.insertText(this.indexVideo, text)
      quill.setSelection(this.indexVideo + 1)
    },
    // 获取视频插入位置
    getVideoIndex({ fileUri }) {
      const range = this.$refs['QuillEditor1'].quill.getSelection(true)
      if (range === null) {
        this.indexVideo = 0
      } else {
        this.indexVideo = range.index
      }
      // 在光标所在位置 插入视频
      const quill = this.$refs['QuillEditor1'].quill
      // 转成使用接口
      const src = commomApi.downloadFile + '?file=' + fileUri
      quill.insertEmbed(this.indexVideo, 'video', src)
      quill.setSelection(this.indexVideo + 1)
    },
    // 获取图片插入位置
    getImgIndex({ fileUri }) {
      const range = this.$refs['QuillEditor1'].quill.getSelection(true)
      if (range === null) {
        this.indexImg = 0
      } else {
        this.indexImg = range.index
      }
      // 在光标所在位置 插入视频
      const quill = this.$refs['QuillEditor1'].quill
      // 转成使用接口
      const src = commomApi.downloadFile + '?file=' + fileUri
      quill.insertEmbed(this.indexImg, 'image', src)
      quill.setSelection(this.indexImg + 1)
    },
    handleVideoUpdate(videofile) {
      this.videoList = videofile
      this.videoList.forEach(video => {
        this.getVideoIndex(video)
      })
    },
    handleImageUpdate(imgFile) {
      this.imgDialogVisible = false
      this.imageList = imgFile
      this.imageList.forEach(img => {
        this.getImgIndex(img)
      })
    },
    handleBeforeDialogClose() {
      // 清空视频列表
      this.videoList = []
      this.imageList = []
    },
    // 失去焦点事件
    onEditorBlur(e) {
      this.$emit('onEditorBlur', e)
    },
    // 获得焦点事件
    onEditorFocus(e) {
      this.$emit('onEditorFocus', e)
    },
    // 内容改变事件使用debounce防抖
    onEditorChange: debounce(function (e) {
      this.$emit('updateContent', e)
    }, 500),

    handleCustomMatcher(node, Delta) {
      const ops = []
      console.log(ops)
      Delta.ops.forEach(op => {
        if (op.insert && typeof op.insert === 'string') {
          ops.push({
            insert: op.insert,
            attributes: op.attributes //文字样式（包括背景色和文字颜色等)
          })
        } else {
          if (op.insert && op.insert.image && op.insert.image.includes('/yjygateway')) {
            console.log(op)
            ops.push(op)
          }

          if (op.insert && op.insert.video && op.insert.video.includes('/yjygateway')) {
            console.log(op)
            ops.push(op)
          }
          // this.$message.warning('消息內容不支持圖片！')
        }
      })
      Delta.ops = ops
      return Delta
    }
  }
}
</script>

<style lang="scss">
.local-quill-editor {
  height: 100%;
}
.editor {
  height: 75%;
}

.ql-snow .ql-tooltip[data-mode='link']::before {
  content: '请输入链接地址:';
}
.ql-snow .ql-tooltip.ql-editing a.ql-action::after {
  border-right: 0px;
  content: '保存';
  padding-right: 0px;
}

.ql-snow .ql-tooltip[data-mode='video']::before {
  content: '请输入视频地址:';
}

.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: '14px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='small']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='small']::before {
  content: '10px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='large']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='large']::before {
  content: '18px';
}
.ql-snow .ql-picker.ql-size .ql-picker-label[data-value='huge']::before,
.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='huge']::before {
  content: '32px';
}

.ql-snow .ql-picker.ql-header .ql-picker-label::before,
.ql-snow .ql-picker.ql-header .ql-picker-item::before {
  content: '文本';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='1']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='1']::before {
  content: '标题1';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='2']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='2']::before {
  content: '标题2';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='3']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='3']::before {
  content: '标题3';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='4']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='4']::before {
  content: '标题4';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='5']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='5']::before {
  content: '标题5';
}
.ql-snow .ql-picker.ql-header .ql-picker-label[data-value='6']::before,
.ql-snow .ql-picker.ql-header .ql-picker-item[data-value='6']::before {
  content: '标题6';
}

.ql-snow .ql-picker.ql-font .ql-picker-label::before,
.ql-snow .ql-picker.ql-font .ql-picker-item::before {
  content: '标准字体';
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='serif']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='serif']::before {
  content: '衬线字体';
}
.ql-snow .ql-picker.ql-font .ql-picker-label[data-value='monospace']::before,
.ql-snow .ql-picker.ql-font .ql-picker-item[data-value='monospace']::before {
  content: '等宽字体';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-label::before {
  content: '行高';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='1']::before {
  content: '1';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='1.5']::before {
  content: '1.5';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='1.75']::before {
  content: '1.75';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='2']::before {
  content: '2';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='3']::before {
  content: '3';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='4']::before {
  content: '4';
}
.ql-snow .ql-picker.ql-lineheight .ql-picker-item[data-value='5']::before {
  content: '5';
}
.ql-snow .ql-picker.ql-lineheight {
  width: 70px;
}
.ql-indent-1 {
  padding-left: 0px !important;
  text-indent: 1em !important;
}

.ql-indent-2 {
  padding-left: 0px !important;
  text-indent: 2em !important;
}

.ql-indent-3 {
  padding-left: 0px !important;
  text-indent: 3em !important;
}

.ql-indent-4 {
  padding-left: 0px !important;
  text-indent: 4em !important;
}

.ql-indent-5 {
  padding-left: 0px !important;
  text-indent: 5em !important;
}

.ql-indent-6 {
  padding-left: 0px !important;
  text-indent: 6em !important;
}

.ql-indent-7 {
  padding-left: 0px !important;
  text-indent: 7em !important;
}

.ql-indent-8 {
  padding-left: 0px !important;
  text-indent: 8em !important;
}
</style>
