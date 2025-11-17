<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-15 14:46:28
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">审批详情</span>
    </div>
    <div v-if="type == 0" style="width: 100%; flex: 1">
      <main-text
        ref="mainText"
        :text-data="textData"
        :main-text-attach="mainTextAttach"
        :onlyoffice-show="onlyofficeShow"
        @empty="empty()"
      ></main-text>
      <bottom-attachment
        :file-attach-list="fileAttachList"
        :immediately-display-list="mainTextAttach"
        :onlyoffice-show="!onlyofficeShow"
      ></bottom-attachment>
      <!-- <about-history v-if="bottomAttachmentShow" :text-data="textData" :view-type="viewType"></about-history> -->
    </div>
    <div v-else>
      <tr-card-title class="titlestyle" :collapse="false" title="借阅信息">
        <tr-block-view
          ref="labelInfo"
          :label-width="'100px'"
          :label-position="'right'"
          :span-size="1"
          :data="borrowData"
          :items="formItems"
        >
        </tr-block-view>
      </tr-card-title>
    </div>
    <tr-card-title v-if="knowledgeData.state && knowledgeData.state != 'approve'" class="titlestyle" :collapse="false" title="审批">
      <div class="content">
        <el-form ref="form" :model="formData" label-width="100px" class="demo-ruleForm">
          <el-form-item label="审批决策" prop="approveOption" :rules="[{ required: true, message: '请输入审批决策' }]">
            <el-radio-group v-model="formData.approveOption">
              <el-radio label="0">同意</el-radio>
              <el-radio label="1">不同意</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item
            label="审批意见"
            prop="approveContent"
            :rules="[{ required: formData.approveOption === '1', message: '请输入审批决策' }]"
          >
            <el-input v-model.number="formData.approveContent" maxlength="240" type="textarea" :autosize="{ minRows: 4 }"></el-input>
          </el-form-item>
        </el-form>
      </div>
    </tr-card-title>
    <div class="btn">
      <el-button @click="$router.go(-1)">返回</el-button>

      <el-button v-if="knowledgeData.state && knowledgeData.state != 'approve'" type="primary" @click="submitForm()">提交</el-button>
    </div>
  </div>
</template>
<script>
import MainText from '../compoent/mainText.vue'
import BottomAttachment from '../compoent/bottomAttachment.vue'
import aboutHistory from '../compoent/aboutHistory.vue'
export default {
  name: 'knowledge-view',
  components: {
    MainText,
    BottomAttachment,
    aboutHistory
  },

  data() {
    return {
      formData: {},
      borrowData: {},
      knowledgeData: {},
      formItems: [
        {
          label: '申请人',
          prop: 'operateUserName'
        },
        {
          label: '申请时间',
          prop: 'operateTime'
        },
        {
          label: '借阅知识',
          prop: 'knowledgeName'
        },
        {
          label: '借阅方式',
          prop: 'borrowMethod'
        },
        {
          label: '借阅期限',
          prop: 'borrowTime'
        },
        {
          label: '借阅说明',
          prop: 'borrowRemark'
        }
      ],
      id: this.$route.query.id,
      orgList: null,
      rightMenuShow: true,
      mainTextAttach: null,
      fileAttachList: [],
      onlyofficeShow: true,
      textData: {},
      type: this.$route.query.type
    }
  },
  computed: {},

  mounted() {
    this.loadData()
  },
  methods: {
    loadData() {
      this.$commonGet('knowledge', 'knowledgeAppGetOneById', { id: this.id }).then(res => {
        if (res.code == 200) {
          if (res.result) {
            this.knowledgeData = res.result
            if (this.type == 1) {
              this.borrowData = res.result.knowledgeBorrowVo
              this.borrowData.knowledgeName = res.result.knowledgeName
              this.borrowData.borrowMethod = res.result.knowledgeBorrowVo.borrowMethod === 'view_download' ? '查看/下载' : '仅查看'
              this.borrowData.borrowTime = this.borrowPeriod(res.result.knowledgeBorrowVo)
              // res.result.knowledgeBorrowVo.borrowStartTime + '-' + res.result.knowledgeBorrowVo.borrowEndTime
            }

            // this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
            this.textData = res.result.knowledgeInfoVo
            if (this.textData.immediatelyDisplayList && this.textData.immediatelyDisplayList.length)
              this.mainTextAttachView(this.textData.immediatelyDisplayList[0])
            if (this.textData.fileAttachList && this.textData.fileAttachList.length) this.fileAttachList = this.textData.fileAttachList
            else this.fileAttachList = []
          }
        }
      })
    },
    submitForm() {
      this.$refs['form'].validate(valid => {
        if (valid) {
          this.formData.idList = [this.id]
          this.$commonPost('knowledge', 'knowledgeAppIdList', this.formData).then(res => {
            if (res.code == 200) {
              this.$message.success('审批成功')
              this.$router.go(-1)
            }
          })
        }
      })
    },
    mainTextAttachView(val) {
      this.mainTextAttach = val
      this.$refs.mainText.previewFile(val)
    },
    onlyofficeShowChange(val) {
      this.onlyofficeShow = val
    },
    empty() {
      setTimeout(() => {
        document.getElementById('mainText').click()
      }, 1000)
    },
    empty2() {
      console.log('empty2')
    },
    borrowPeriod(row) {
      if (row.borrowPeriod == 'permanent') return '永久借阅'
      else if (row.borrowPeriod == 'one_month') return '一个月'
      else if (row.borrowPeriod == 'one_year') return '一年'
      else if (row.borrowPeriod == 'custom') return row.borrowStartTime + '-' + row.borrowEndTime
      else return '-'
    }
  }
}
</script>
<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 48px - 52px);
  .padLand {
    min-width: 16px;
    max-width: 16px;
    height: 72px;
    padding: 2px 2px 2px 2px;
    margin: auto 0px;
    background-color: rgba(129, 211, 248, 0.18);
    box-sizing: border-box;
    &:hover {
      cursor: pointer;
    }
    .triangle-left {
      position: relative;
      width: 0;
      height: 0;
      border-top: 20px solid transparent;
      border-bottom: 20px solid transparent;
      border-right: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
      display: inline-block;
      left: 2px;
      top: 14px;
    }
    .triangle-right {
      position: relative;
      width: 0;
      height: 0;
      border-top: 20px solid transparent;
      border-bottom: 20px solid transparent;
      border-left: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
      display: inline-block;
      left: 2px;
      top: 14px;
    }
  }
}
.titlestyle {
  margin: 50px 20px;
  .content {
    width: 500px;
  }
}
.btn {
  width: 100%;
  text-align: center;
}
</style>
