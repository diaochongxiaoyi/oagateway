<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-02-21 14:24:24
-->
<template>
  <div class="tinymce-editor">
    <editor v-if="active" id="tinymceId" ref="editor" v-model="myValue" :init="init" :disabled="disabled" @onClick="onClick"> </editor>
  </div>
</template>
<script>
import tinymce from 'tinymce/tinymce'
import Editor from '@tinymce/tinymce-vue'
import { debounce } from 'lodash'
import 'tinymce/themes/silver'
// 编辑器插件plugins
// 更多插件参考：https://www.tiny.cloud/docs/plugins/
import 'tinymce/plugins/image' // 插入上传图片插件
import 'tinymce/plugins/media' // 插入视频插件
import 'tinymce/plugins/table' // 插入表格插件
// import 'tinymce/plugins/print' // 打印
import indent2em from '../../public/tinymce/plugins/indent2em' // 打印
import 'tinymce/plugins/lists' // 列表插件
import 'tinymce/icons/default' // 引入图标
import 'tinymce/plugins/wordcount' // 字数统计插件
import 'tinymce/plugins/preview' // 预览插件
import 'tinymce/plugins/save' // 保存插件
import 'tinymce/plugins/insertdatetime' // 时间日期插件
import 'tinymce/plugins/fullscreen' // 全屏插件
import 'tinymce/plugins/searchreplace'
import 'tinymce/plugins/visualblocks'
import 'tinymce/plugins/visualchars'
import 'tinymce/plugins/autolink'
import 'tinymce/plugins/codesample'
import 'tinymce/plugins/pagebreak'
import 'tinymce/plugins/directionality'
import 'tinymce/plugins/nonbreaking'
import 'tinymce/plugins/help'
export default {
  name: 'TinyEditor',
  components: {
    Editor
  },
  props: {
    value: {
      type: String,
      default: ''
    },
    // 基本路径，默认为空根目录，如果你的项目发布后的地址为目录形式，
    // 即abc.com/tinymce，baseUrl需要配置成tinymce，不然发布后资源会找不到
    baseUrl: {
      type: String,
      default: ''
    },
    height: {
      type: String,
      default: '500'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    //是否展示插入模板
    ifTemplate: {
      type: Boolean,
      default: false
    },
    //纯展示样式
    isLine: {
      type: Boolean,
      default: false
    },
    //是否使用防抖获取事实更改后的富文本html内容
    debounceGetHtml: {
      type: Boolean,
      default: false
    },
    plugins: {
      type: [String, Array],
      default:
        ' preview indent2em  searchreplace image powerpaste autolink directionality visualblocks visualchars fullscreen link template code codesample  charmap hr pagebreak nonbreaking anchor insertdatetime advlist lists textpattern help  autosave bdmap table formatpainter axupimgs lists  mypluginname '
    },
    toolbar: {
      type: [String, Array],
      // eslint-disable-next-line no-multi-str
      default: () => [
        ' undo redo  | cut copy  |  forecolor backcolor bold italic underline strikethrough link anchor | alignleft aligncenter alignright alignjustify outdent indent indent2em  | \
      fontselect fontsizeselect lineheight | bullist numlist , blockquote subscript superscript removeformat  |   table  image  hr pagebreak insertdatetime print  | dynamicSplitButton   '
      ]
    }
  },
  data() {
    const that = this
    return {
      active: false,
      tinymceFlag: 1,
      loadTemplateFirst: false,
      init: {
        language_url: `${this.baseUrl}/tinymce/langs/zh_CN.js`,
        language: 'zh_CN',
        selector: '#tinydemo',
        inline: this.inline, //开启内联模式
        media_url_resolver: function (data, resolve) {
          try {
            const videoUri = encodeURI(data.url)
            const embedHtml = `<p>
                              <span
                                  class="mce-object mce-object-video"
                                  data-mce-selected="1"
                                  data-mce-object="video"
                                  data-mce-p-width="100%"
                                  data-mce-p-height="auto"
                                  data-mce-p-controls="controls"
                                  data-mce-p-controlslist="nodownload"
                                  data-mce-p-allowfullscreen="true"
                                  data-mce-p-src=${videoUri} >
                                  <video src=${data.url} width="100%" height="auto" controls="controls" controlslist="nodownload">
                                  </video>
                              </span>
                          </p>
                          <p style="text-align: left;"></p>`
            resolve({ html: embedHtml })
          } catch (e) {
            resolve({ html: '' })
          }
        },

        lineheight_formats: '1 1.5 1.6 1.75 1.8 2 3 4 5',
        fontsize_formats: '12px 14px 16px 18px 24px 36px 48px 56px 72px',
        font_formats:
          '微软雅黑=Microsoft YaHei,Helvetica Neue,PingFang SC,sans-serif;苹果苹方=PingFang SC,Microsoft YaHei,sans-serif;宋体=simsun,serif;仿宋体=FangSong,serif;黑体=SimHei,sans-serif;Arial=arial,helvetica,sans-serif;Arial Black=arial black,avant garde;Book Antiqua=book antiqua,palatino;',
        toolbar_sticky: true,
        autosave_ask_before_unload: false,
        skin_url: `${this.baseUrl}/tinymce/skins/ui/oxide`,
        content_css: [
          this.isLine === true
            ? `${this.baseUrl}/tinymce/skins/content/default/content.inline.min.css`
            : `${this.baseUrl}/tinymce/skins/content/default/content.css`
          // 追加自定义样式
        ],
        // skin_url: `${this.baseUrl}/tinymce/skins/ui/oxide-dark`, // 暗色系
        // content_css: `${this.baseUrl}/tinymce/skins/content/dark/content.css`, // 暗色系
        height: this.height,
        plugins: this.plugins,
        toolbar: this.toolbar,
        image_dimensions: false,
        // branding: false,
        menubar: false,
        external_plugins: {
          powerpaste: `${this.baseUrl}/tinymce/plugins/powerpaste/plugin.min.js` // words的粘贴插件
        },
        powerpaste_word_import: 'merge',
        powerpaste_html_import: 'merge',
        powerpaste_allow_local_images: true,
        paste_data_images: true, // 允许word粘贴
        // 截图  粘贴的图片  需要走上传方法不然就是个文件流   （该方法工具栏里的图片上传 是两个方法。 分开写，此方法为粘贴图片时使用）
        urlconverter_callback: function (url, node, on_save, name) {
          if ((node === 'img' && url.startsWith('blob:')) || url.startsWith('data:')) {
            // console.log('urlConverter:', url, 'node',node, on_save, name)
            tinymce.activeEditor && tinymce.activeEditor.uploadImages()
          }
          return url
        },
        // 此处为图片上传处理函数，这个直接用了base64的图片形式上传图片，
        // 如需ajax上传可参考https://www.tiny.cloud/docs/configure/file-image-upload/#images_upload_handler
        images_upload_handler: (blobInfo, success, failure) => {
          // const img = 'data:image/jpeg;base64,' + blobInfo.base64()
          // success(img)

          const file = blobInfo.blob() //转化为易于理解的file对象
          if (!file.name) {
            file.name = '1.' + file.type.split('/').pop()
          }
          const formData = new FormData()
          formData.append('file', file, file.name) //此处与源文档不一样
          try {
            that.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(res => {
              if (res.code === 200) {
                console.log(11212)
                that.$emit('imglist', res.result)
                success(res.result.filePath)
                // that
                //   .$commonGet(
                //     'common',
                //     'downloadFile',
                //     { file: res.result.fileUri || res.result.filePath },
                //     { responseType: 'blob', timeout: 0, isToken: true }
                //   )
                //   .then(res => {
                //     if (res) {
                //       const blob = new Blob([res.data], { type: 'image/jpeg' })
                //       const url = window.URL.createObjectURL(blob)
                //       success(url)
                //       // const a = new FileReader()
                //       // a.readAsDataURL(blob)
                //       // a.onload = e => {
                //       //   const base64 = e.target.result
                //       //   success(base64)
                //       // }
                //     }
                //   })
              } else {
                failure('res error')
              }
            })
          } catch (error) {
            failure('res error', error)
          }
        },
        setup: editor => {
          editor.on('init', function (ed) {
            ed.target.editorCommands.execCommand('fontSize', false, '16px')
            ed.target.editorCommands.execCommand('lineHeight', false, '1.5')
          })
          editor.on('keyup change', () => {
            // 每次内容变化时更新字符数
            this.charCount = this.updateWordCount(editor)
          })
        },
        init_instance_callback: editor => {
          this.updateWordCount(editor)
        },

        file_picker_callback: (callback, value, meta) => {
          let filetype = '.pdf, .txt, .zip, .rar, .7z, .doc, .docx, .xls, .xlsx, .ppt, .pptx, .mp3, .mp4'
          // let upurl = '/demo/upfile.php'
          //为不同插件指定文件类型及后端地址
          switch (meta.filetype) {
            case 'image':
              filetype = '.jpg, .jpeg, .png, .gif'
              // upurl = 'upimg.php'
              break
            case 'media':
              filetype = '.mp3, .mp4'
              // upurl = 'upfile.php'
              break
            case 'file':
            default:
          }
          const input = document.createElement('input')
          input.setAttribute('type', 'file')
          input.setAttribute('accept', filetype)
          input.click()
          input.onchange = function () {
            const file = this.files[0]
            const xhr = null
            let formData = null
            // xhr = new XMLHttpRequest()
            // xhr.withCredentials = false
            // xhr.open('POST', upurl)
            // xhr.onload = function () {
            //   let json = ''
            //   if (xhr.status !== 200) {
            //     return
            //   }
            //   json = JSON.parse(xhr.responseText)
            //   if (!json || typeof json.location !== 'string') {
            //     return
            //   }
            //   callback(json.location)
            // }
            formData = new FormData()
            formData.append('file', file, file.name)
            // xhr.send(formData)
            try {
              that.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(res => {
                if (res.code === 200) {
                  debugger
                  if (meta.filetype === 'image') {
                    that.$emit('imglist', res.result)
                  }
                  callback(res.result.filePath)
                } else {
                  that.$message.error('uploadFiles error')
                  return
                }
              })
            } catch (error) {
              that.$message.error('uploadFiles error', error)
              return
            }
            // 下方被注释掉的是官方的一个例子
            // 放到下面给大家参考

            /* var reader = new FileReader();
              reader.onload = function () {
                  // Note: Now we need to register the blob in TinyMCEs image blob
                  // registry. In the next release this part hopefully won't be
                  // necessary, as we are looking to handle it internally.
                  var id = 'blobid' + (new Date()).getTime();
                  var blobCache =  tinymce.activeEditor.editorUpload.blobCache;
                  var base64 = reader.result.split(',')[1];
                  var blobInfo = blobCache.create(id, file, base64);
                  blobCache.add(blobInfo);

                  // call the callback and populate the Title field with the file name
                  callback(blobInfo.blobUri(), { title: file.name });
              };
              reader.readAsDataURL(file); */
          }
        }
      },
      myValue: this.value
    }
  },
  watch: {
    value(newValue) {
      // console.log('props value', newValue)
      this.myValue = newValue
    },
    myValue(newValue) {
      this.$emit('input', newValue)
      if (this.debounceGetHtml) {
        this.emitHtml(newValue)
      }
    }
  },
  async mounted() {
    if (this.ifTemplate) {
      try {
        //重新设置setup内容，加载模板
        const templateList = await this.loadTempList()
        this.$nextTick(() => {
          this.init.setup = function (editor) {
            editor.on('init', function (ed) {
              ed.target.editorCommands.execCommand('fontSize', false, '16px')
              ed.target.editorCommands.execCommand('lineHeight', false, '1.5')
            })
            // 根据itemsData构建split button
            editor.ui.registry.addSplitButton('dynamicSplitButton', {
              text: '插入模板',
              onAction: _ => {
                // editor.insertContent('<p>Its Friday!</p>')
              },
              onItemAction: (buttonApi, value) => {
                // editor.insertContent(value),
                editor.setContent(value)
              },
              fetch: callback => {
                const items = templateList.map(i => {
                  return {
                    type: 'choiceitem',
                    text: i.templateName,
                    value: i.templateContent ? i.templateContent : '<p></p>'
                  }
                })
                callback(items)
              }
            })
          }
        })
      } catch (error) {
        console.error('Error fetching split button data', error)
      }
    }
    this.$nextTick(() => {
      tinymce.init(this.init)
      this.loadTemplateFirst = true
      this.active = true
    })

    // setTimeout(() => {
    //   this.tinymceFlag++
    // }, 1000)
  },
  activated() {
    setTimeout(() => {
      this.tinymceFlag++
    }, 500)
    if (this.loadTemplateFirst) this.active = true
  },
  deactivated() {
    this.active = false
  },
  methods: {
    // 添加相关的事件，可用的事件参照文档=> https://github.com/tinymce/tinymce-vue => All available events
    // 需要什么事件可以自己增加
    onClick(e) {
      this.$emit('onClick', e, tinymce)
    },
    updateWordCount(editor) {
      // 使用插件 API 获取字数并更新到 wordCount
      // 获取编辑器中的纯文本内容并更新字符数
      const content = editor.getContent({ format: 'text' }) // 获取文本格式内容
      const charCount = content.replace(/\s+/g, '').length // 计算字符数
      this.$emit('charCount', charCount)
    },
    // 可以添加一些自己的自定义事件，如清空内容
    clear() {
      this.myValue = ''
    },
    emitHtml: debounce(function (e) {
      this.$emit('updateContent', e)
    }, 500),
    setContent(val) {
      // tinymce.activeEditor.setContent(val)
      setTimeout(() => {
        tinymce.activeEditor.setContent(val)
      }, 1000)
    },
    getContent() {
      return tinymce.activeEditor.getContent()
    },
    insertContent(val) {
      setTimeout(() => {
        tinymce.activeEditor.insertContent(val)
      }, 1000)
    },
    getSelection() {
      return tinymce.activeEditor.selection.getRng()
    },
    sendFile(formData) {
      try {
        this.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(res => {
          if (res.code === 200) {
            console.log(res)
          }
        })
      } catch (error) {
        console.log(error)
      }
    },
    //后台获取模板
    async loadTempList() {
      const res = await this.$commonGet('emailTemplate', 'listQuery')
      return res.result && Array.isArray(res.result) ? res.result : []
    }
  }
}
</script>
<style lang="scss" scoped>
::v-deep .tox-statusbar__branding {
  display: none;
}
::v-deep .tox-statusbar__path {
  display: none !important;
}
</style>
