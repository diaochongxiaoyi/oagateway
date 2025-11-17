<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-12-10 09:48:52
-->
<template>
  <div>
    <el-dialog title="转公告" :visible.sync="archivingVisible" width="90%">
      <notice-publish v-if="archivingVisible" ref="noticePublish"></notice-publish>
    </el-dialog>
  </div>
</template>
<script>
import noticePublish from '@/views/modules/innerNotice/module/noticePublish/index'
import { Base64SafeDecode } from '@/utils'
export default {
  name: 'ArchivingDialog',
  components: {
    noticePublish
  },
  props: {},
  data() {
    return {
      //公告弹窗
      archivingVisible: false
    }
  },
  methods: {
    //打开存档
    showDialog(data) {
      this.archivingVisible = true
      this.$nextTick(() => {
        const $noticePublish = this.$refs['noticePublish']
        $noticePublish.baseInfo.content = Base64SafeDecode(data.content)
        $noticePublish.baseInfo.noticeTitle = data.title
        const fileAttachLis = data.fileAttachList ? data.fileAttachList : []
        const immediatelyDisplayFile = data.immediatelyDisplayFile ? data.immediatelyDisplayFile : []
        $noticePublish.baseInfo.fileList = [...fileAttachLis, ...immediatelyDisplayFile]
      })
    },
    handleClose() {
      this.archivingVisible = false
    }
  }
}
</script>
<style lang="scss" scoped>
.dep-choice {
  .dep-choice-title {
    width: 100%;
    height: 30px;
    background-color: #ecf4ff;
    display: flex;
    justify-content: space-around;
    div {
      color: black;
      font-size: 18px;
      font-weight: 500;
      line-height: 30px;
    }
  }
  .dep-choice-body {
    width: 100%;
    height: 350px;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: auto;
    border: solid 1px;
    > div {
      padding: 15px 20px;
      overflow-y: auto;
    }
  }
  .dep-choice-footer {
    padding: 5px 15px;
  }
}
</style>
