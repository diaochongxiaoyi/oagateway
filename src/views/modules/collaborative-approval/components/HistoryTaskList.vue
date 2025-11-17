<template>
  <div>
    <tr-card-title title="审批记录">
      <tr-table
        id="approveRecord"
        :key="key"
        key-field="id"
        :tree-props="{ children: 'subTaskList' }"
        :table="recordTableOptions"
        :data="fomartList"
        :columns="recordTableOptions.columns"
      />
    </tr-card-title>
    <tr-card-title v-if="subProcessInstance || mainProcessInstance" title="关联流程">
      <div v-if="subProcessInstance" class="processInstance">
        子流程： <el-link type="primary" @click="$emit('pushProcess', subProcessInstance)">{{ subProcessInstance.processName }}</el-link>
      </div>
      <div v-if="mainProcessInstance" class="processInstance">
        主流程： <el-link type="primary" @click="$emit('pushProcess', mainProcessInstance)">{{ mainProcessInstance.processName }}</el-link>
      </div>
    </tr-card-title>
    <wps-preview-dialog
      v-if="dialogVisible"
      :dialog-visible="dialogVisible"
      :preview-file-data="previewFileData"
      @closeDialog="dialogVisible = false"
    ></wps-preview-dialog>
  </div>
</template>

<script>
import WpsPreviewDialog from './wpsPreviewDialog.vue'
import filePreviewMixins from '@/views/modules/collaborative-approval/mixins/filePreview'
import * as dayjs from 'dayjs'
import filters from '@/utils/filters'

export default {
  name: 'HistoryTaskList',
  components: { WpsPreviewDialog },
  mixins: [filePreviewMixins],
  props: {
    historyTaskList: {
      type: Array,
      require: true,
      default: () => {}
    },
    subProcessInstance: {
      type: Object,
      require: true,
      default: () => {}
    },
    mainProcessInstance: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  data() {
    return {
      tableData: [],
      key: '',
      recordTableOptions: {
        columns: [
          {
            label: '节点名称',
            prop: 'nodeName'
          },
          {
            label: '审批人/处理人',
            prop: 'userName'
          },
          {
            label: '任务状态',
            width: 80,
            prop: 'status'
          },
          {
            label: '到达时间',
            prop: 'startTime',
            width: 160,
            value: item => {
              return this.formattedTime(item.startTime)
            }
          },
          {
            label: '处理时间',
            prop: 'endTime',
            value: item => {
              return this.formattedTime(item.endTime)
            },
            width: 160
          },
          {
            label: '操作类型',
            prop: 'taskOptType',
            width: 100
          },
          {
            label: '审批/处理意见',
            prop: 'message',
            showTip: false
          },
          {
            label: '附件',
            prop: 'filesId',
            minWidth: 150,
            render: (number, item) => {
              if (item.filesList) {
                return item.filesList.map(i => {
                  const style = [
                    { '--previewColor': this.isPreviewAble(i) ? '#409eff' : '#000' },
                    { '--previewCursor': this.isPreviewAble(i) ? 'pointer' : 'unset' }
                  ]
                  return (
                    <div>
                      <el-link
                        onClick={() => {
                          this.historyPreview(i)
                        }}
                      >
                        {i.fileName}
                      </el-link>
                    </div>
                  )
                })
              } else {
                return <span>--</span>
              }
            }
          },
          {
            label: '附件下载',
            prop: 'filesId',
            minWidth: 50,
            render: (number, item) => {
              if (item.filesList) {
                return item.filesList.map(i => {
                  return (
                    <div>
                      <el-button
                        type="text"
                        onClick={() => {
                          this.downLoadFile(i)
                        }}
                      >
                        下载
                      </el-button>
                    </div>
                  )
                })
              } else {
                return <span>--</span>
              }
            }
          }
        ]
      }
    }
  },
  computed: {
    fomartList() {
      const arr = [].concat(this.historyTaskList)
      arr.forEach(item => {
        if (item.subTaskList && item.subTaskList.length > 0) {
          this.formmatListFun(item.subTaskList)
        }
      })
      return this.formmatListFun(arr)
    }
  },
  watch: {
    historyTaskList() {
      this.getFileDetail()
    }
  },
  methods: {
    historyPreview(ite) {
      if (this.isPreviewAble(ite)) {
        this.previewFile(ite)
      } else {
        this.$message.warning('暂不支持该类型文件预览')
      }
    },
    formattedTime(str) {
      if (str) {
        const date = new Date(Number(str))
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0') // 月份从0开始，所以需要+1
        const day = String(date.getDate()).padStart(2, '0')
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
      } else {
        return '-'
      }
    },
    formmatListFun(list) {
      if (list.length > 0) {
        const index = list.findIndex(item => item.nodeType === 'startEvent')
        const obj = list[index]
        list.splice(index, 1)
        list.unshift(obj)
      }
      return list.filter(item => item.hideFlag !== '1')
    },
    viewsDetail(val) {
      window.open('/' + val.fileUri, '_blank')
      // window.location.href = val.filePath
    },

    getFileDetail() {
      if (this.historyTaskList && this.historyTaskList.length > 0) {
        this.historyTaskList.forEach(item => {
          if (item.filesId) {
            this.$commonGet('workflow', 'getFiles', { filesId: item.filesId }).then(resp => {
              if (resp.code === 200) {
                this.key = new Date().getTime()
                item.filesList = resp.result
              }
            })
          }
        })
      }
    },
    downLoadFile(item) {
      const param = { file: item.fileUri }
      this.$commonGet('common', 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
        // 如果是json格式的数据，不下载
        if (res && res.type === 'application/json') {
          return
        } else {
          let fileName = item.fileName || item.name
          const { fileType } = item
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
          fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
          filters.downloadFn(res.data, fileName)
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.tr-page-wrapper {
  height: 100%;
  ::v-deep .content {
    height: inherit;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
}
.title {
  font-weight: normal;
  padding: 0.5em;
  padding-left: 0;
}
.process-tab {
  // display: block !important;
}
.container {
  position: relative;
  padding: 5px;
  overflow-x: hidden;
  overflow-y: auto;
  height: 100%;
  display: inline-flex;

  .print-btn {
    font-weight: bold;
    padding: 0;
    position: absolute;
    top: 0px;
    right: 0;
  }
  .left-form {
    display: flex;
    position: relative;
    flex: 1;
    margin-right: 20px;
  }
  .right-form {
    width: 300px;
  }
}
.footer {
  display: flex;
  justify-content: center;
  align-items: center;
}
.process-viewer-tab {
  height: 100%;
  width: 100%;

  ::v-deep .el-tabs__content {
    height: calc(100% - 55px);
    .el-tab-pane {
      height: 100%;
      overflow: auto;
      .process-viewer-container {
        padding: 5px;
        background: white;
        height: 100%;
      }
    }
  }
}
</style>
