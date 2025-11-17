<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-04-07 10:24:41
-->
<template>
  <div>
    <el-dialog :close-on-click-modal="false" title="意见反馈" :visible.sync="dialogVisible" width="800px" :before-close="handleClose">
      <el-form v-show="!readOnly" ref="formName" :model="form" label-width="140px" size="mini">
        <el-input
          v-model="form.content"
          style="margin-bottom: 10px"
          show-word-limit
          maxlength="500"
          type="textarea"
          :rows="4"
          placeholder="请输入意见"
        >
        </el-input>
        <accessory-upload v-model="form.fileAttachList" no-accept=".exe" title="附件上传" @updateFileData="setFile"></accessory-upload>
        <el-button class="btn" type="primary" @click="onSubmit()">确认</el-button>
      </el-form>
      <card-title :title="`处理人意见（共${replyList.total}条）`">
        <div v-for="(item, index) in replyList.rows" v-show="replyList.rows" :key="index" class="childenCard">
          <div class="title">
            <span>{{ item.title }}</span>
            <div>
              <span
                v-show="thisID == item.userId && !readOnly"
                style="margin-right: 10px; cursor: pointer"
                :class="item.overTime ? '' : 'blue'"
                @click="revocation(item)"
                >撤回</span
              >
              <span v-show="!readOnly" class="blue" @click="replyBtn(index)">回复</span>
            </div>
          </div>
          <div class="content">
            <div style="margin-bottom: 10px">
              {{ item.content }}
              <el-form v-if="item.fileAttachList" style="display: flow-root">
                <accessory-upload v-model="item.fileAttachList" :show-upload="false" title="附件上传"></accessory-upload>
              </el-form>
            </div>

            <div v-for="(item1, index1) in item.replyList" v-show="item.replyList" :key="index1" class="childenCard">
              <div class="title">
                <span>{{ item1.userName }} {{ item1.optionTime }}</span>
                <div>
                  <span
                    v-show="thisID == item1.userId"
                    style="margin-right: 10px; cursor: pointer"
                    :class="item1.overTime ? '' : 'blue'"
                    @click="revocation(item1)"
                    >撤回</span
                  >
                </div>
              </div>
              <div class="content">
                {{ item1.content }}
              </div>
            </div>
            <div v-show="item.show" class="replyText">
              <el-input
                v-model="replyContent"
                :autosize="{ minRows: 3 }"
                type="textarea"
                placeholder="请输入内容"
                maxlength="256"
                show-word-limit
              ></el-input>
              <el-button @click="cancel(index)">取消</el-button>
              <el-button type="primary" @click="submit(item)">提交</el-button>
            </div>
          </div>
        </div>

        <div v-show="!replyList">暂无数据</div>
      </card-title>
      <el-pagination layout="prev, pager, next" :total="replyList.total" @current-change="currentChange"> </el-pagination>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="exportBtn(item)">导 出</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import filters from '@/utils/filters'
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'feedback-dialog',
  components: {
    AccessoryUpload,
    CardTitle
  },
  props: {
    // 只读 不可提交和回复
    readOnly: {
      type: Boolean,
      default: false
    },
    id: {
      type: [Number, String],
      default: 0
    },
    senderId: {
      type: Number,
      default: 0
    },
    type: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      pageNum: 1,
      replyContent: '',
      dialogIndex: false,
      viewList: [],
      thisID: this.$store.state.user.sysuser.id,
      replyList: {
        total: 0
      },
      docId: null,
      formDetail: {
        total: 0
      },
      dialogVisible: false,
      form: {
        content: ''
      }
    }
  },
  watch: {
    id(val) {
      if (val) {
        this.$set(this, 'docId', val)
        //
      }
    },
    dialogVisible(val) {
      if (val) {
        this.pageNum = 1
        this.getReplyList()
      }
    }
  },
  mounted() {
    console.log(this.$route, 'id')
  },
  methods: {
    setFile(val) {
      this.form.fileAttachList = val
    },
    revocation(val) {
      if (val.overTime) {
        return
      }
      this.$commonGet('docexFileOpinion', 'revocation', { opinionId: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.getReplyList()
          //右边的最新列表也要同时撤回
          this.backIndex()
          this.$parent.$parent.$children[this.dialogIndex].newViewList()
        }
      })
    },
    getReplyList() {
      const apiName = this.$route.query.isAdmin === 'admin' ? 'getAdminReplyList' : 'getReplyList'
      this.$commonGet('docexFileOpinion', apiName, {
        docexFileId: this.id,
        pageNum: this.pageNum,
        pageSize: 10
      }).then(res => {
        if (res.code === 200) {
          if (res.result) {
            res.result.rows.map(item => {
              item.title = `${item.userName} ${item.optionTime}`
              item.overTime = this.contrastTime(item.optionTime)
              item.show = false
              //添加能否撤回标志
              if (item.replyList) {
                item.replyList.map(o => {
                  o.overTime = this.contrastTime(o.optionTime)
                })
              }
              //相对路径需要前面加个/
              //现在获取为绝对路径，先暂时注释
              // if (item.fileAttachList) {
              //   item.fileAttachList.map(item => {
              //     item.filePath = '/' + item.filePath
              //   })
              // }
            })
          }
          this.replyList = res?.result ?? { total: 0, rows: [] }
        }
      })
    },
    exportBtn(val) {
      this.$commonGet(
        'docexFileOpinion',
        'export',
        { docexFileId: this.id },
        {
          responseType: 'blob'
        }
      ).then(res => {
        filters.downloadFn(res.data, '意见信息导出.xlsx')
      })
    },
    contrastTime(val) {
      // 获取当前时间的Date对象
      const currentTime = new Date()
      const specifiedTime = new Date(val)
      const timeDifference = Math.abs(currentTime - specifiedTime)
      const differenceInMinutes = timeDifference / (1000 * 60)
      if (differenceInMinutes > 2) {
        return true
      } else {
        return false
      }
    },
    currentChange(val) {
      this.pageNum = val
      this.getReplyList()
    },
    submit(val) {
      const params = {
        content: this.replyContent,
        parentId: val.id,
        parentUserId: val.userId,
        docexFileId: this.id
      }
      if (this.replyContent === '') {
        this.$message({
          message: '请输入回复内容',
          type: 'warning'
        })
      } else {
        this.$commonPost('docexFileOpinion', 'save', params).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '回复成功',
              type: 'success'
            })
            this.replyContent = ''
            this.getReplyList()
          }
        })
      }
    },
    onSubmit(val) {
      if (this.form.content === '') {
        this.$message.warning('请填写意见')
      } else {
        this.$set(this.form, 'docexFileId', this._props.id)
        this.$commonPost('docexFileOpinion', 'save', this.form).then(res => {
          if (res.code === 200) {
            this.$message.success('操作成功')
            this.dialogVisible = false
            this.form = {}
            //点击意见反馈和 显示全部的回调不一样
            this.$emit('newViewList')
            this.backIndex()
            this.$parent.$parent.$children[this.dialogIndex].newViewList()
          }
        })
      }
    },
    cancel(val) {
      this.replyList.rows[val].show = false
      this.textarea = ''
      this.$forceUpdate()
    },
    backIndex() {
      this.$parent.$parent.$children.forEach((item, index) => {
        if (item.newViewList) {
          this.dialogIndex = index
        }
      })
    },
    replyBtn(val) {
      console.log(val, 1)
      const istrue = this.replyList.rows.filter(item => {
        return item.show === true
      })
      if (istrue.length) {
        this.$message({
          message: '请先回复当前内容',
          type: 'warning'
        })
      } else {
        this.replyList.rows[val].show = true
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    showDialog() {
      this.dialogVisible = true
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-dialog__body {
  padding: 0px 20px;
  max-height: 600px;
  overflow-y: auto;
}
.btn {
  float: right;
  margin-bottom: 10px;
}
.childenCard {
  width: 94%;
  margin-left: 3%;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-top: none;
}
.title {
  display: flex;
  height: 40px;
  width: 100%;
  padding: 0 20px;
  line-height: 40px;
  background: rgb(236, 244, 255);
  justify-content: space-between;
}
.content {
  padding: 20px;
}
.blue {
  color: rgb(92, 172, 255);
  cursor: pointer;
}
.replyText {
  margin-top: 5px;
  button {
    margin-top: 5px;
  }
}
</style>
