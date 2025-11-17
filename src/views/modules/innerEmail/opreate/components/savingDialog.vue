<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-12-10 09:48:52
-->
<template>
  <div>
    <el-dialog title="存档" :visible.sync="archivingVisible" width="90%">
      <new-knowledge v-if="archivingVisible" ref="newKnowledge"></new-knowledge>
    </el-dialog>
  </div>
</template>
<script>
import newKnowledge from '@/views/modules/knowledge-center/new-knowledge.vue'
export default {
  name: 'ArchivingDialog',
  components: {
    newKnowledge
  },
  props: {},
  data() {
    return {
      //存档弹窗
      archivingVisible: false
    }
  },
  methods: {
    //打开存档
    showDialog(data) {
      this.archivingVisible = true
      this.$nextTick(() => {
        const $newKonwldege = this.$refs['newKnowledge']
        $newKonwldege.form.title = data.title
        $newKonwldege.content = data.content
        $newKonwldege.fileList = data.fileAttachList ? data.fileAttachList : []
        $newKonwldege.fileList2 = data.immediatelyDisplayFile ? [data.immediatelyDisplayFile] : []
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
