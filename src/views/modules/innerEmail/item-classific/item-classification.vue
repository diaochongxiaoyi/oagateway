<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">事项分类:{{ classificName }}</span>
    </div>
    <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane label="我发起的" name="first"> </el-tab-pane>
      <el-tab-pane label="我经办的" name="second"></el-tab-pane>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="activeName === 'first' ? formOption.formItems : formOption.formItems1"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <opreate-btn-list
        ref="opreateBtnList"
        :btn-data="btnData"
        :btn-id="btnId"
        :docx-id="docxId"
        :is-add-to-class="true"
        @toProcess="toProcessVisible = true"
        @appendToClass="appendToClass"
        @delete="deleteLabelRelation"
      >
      </opreate-btn-list>
      <!-- <el-row>
          <el-col :span="activeName === 'first' ? 10 : 8"
            ><opreate-btn-list :btn-data="btnData" :btn-id="btnId" @toProcess="toProcessVisible = true" @delete="deleteLabelRelation">
            </opreate-btn-list
          ></el-col>
          <el-col :span="4"
            ><el-select v-model="addToClass" placeholder="添加到分类" @visible-change="getClassList">
              <el-option v-for="item in classList" :key="item.id" :label="item.name" :value="item.id"> </el-option> </el-select
          ></el-col>
        </el-row> -->
      <tr-table
        :class="$parent.leftMenuShow ? 'half' : 'all'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="activeName === 'first' ? tableOption.columns : tableOption.columns1"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        :selection-length="selectionList.length"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #sendTitle="{ scope: scope }">
          <div class="item-title" @click="toDetail(scope.row, 0, scope.row.fileStatus == 3 ? 1 : 0)">
            <span style="color: #409eff">{{ scope.row.title }} </span
            ><span v-if="scope.row.fileStatus == 3" style="color: red">(发起人结束)</span>
          </div>
        </template>
        <template #sendTitle2="{ scope: scope }">
          <div
            :class="['item-title', { 'item-title2': scope.row.readState == 0 }]"
            @click="toDetail(scope.row, 1, scope.row.fileStatus == 3 ? 1 : 0)"
          >
            <span :class="[{ newLeft: scope.row.readState == 0 }]">{{ scope.row.title }} </span
            ><span v-if="scope.row.fileStatus == 3" style="color: red">(发起人结束)</span
            ><span v-if="scope.row.readState == 0" class="new">NEW</span>
          </div>
        </template>
        <template #sendUserSlot="{ scope: scope }">
          <div @click="userInfoVisible = true">
            <i class="el-icon-user-solid sendUserIcon"></i>
            {{ scope.row.senderName }}
          </div>
        </template>
      </tr-table>
    </el-tabs>
    <!-- 转入公文流程弹窗 -->
    <el-dialog title="转入公文流程" :visible.sync="toProcessVisible">
      <card-title title="转入公文流程">
        <tr-block-form
          ref="toProcessForm"
          :label-width="'100px'"
          :span-size="1"
          :data="toProcessForm.info"
          :rules="toProcessForm.rules"
          :form-items="toProcessForm.formItems"
          :list-types="toProcessForm.listTypes"
        >
        </tr-block-form>
      </card-title>
      <span slot="footer" class="dialog-footer">
        <el-button @click="toProcessVisible = false">取 消</el-button>
        <el-button type="primary" @click="conforimToProcess">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 个人信息弹窗 -->
    <el-dialog title="个人信息" :visible.sync="userInfoVisible">
      <card-title title="基础信息">
        <div style="width: 100%; text-align: center">
          <el-avatar :size="60" :src="userImageUrl">
            <img src="https://cube.elemecdn.com/e/fd/0fc7d20532fdaf769a25683617711png.png"
          /></el-avatar>
        </div>
        <tr-block-view
          ref="baseUserInfo1"
          :label-width="'90px'"
          :label-position="'right'"
          :span-size="1"
          :data="userInfoView.baseInfo"
          :items="userInfoView.formItems"
        >
        </tr-block-view>
      </card-title>
      <card-title title="联系信息">
        <tr-block-view
          ref="baseUserInfo2"
          :label-width="'90px'"
          :label-position="'right'"
          :span-size="2"
          :data="userInfoView.baseInfo2"
          :items="userInfoView.formItems2"
        >
        </tr-block-view>
      </card-title>
      <span slot="footer" class="dialog-footer">
        <el-button @click="userInfoVisible = false">关 闭</el-button>
        <el-button type="primary" @click="sendMessage">发消息</el-button>
      </span>
    </el-dialog>
    <!-- <archiving-dialog ref="archivingDialog"></archiving-dialog> -->
  </div>
</template>
<script>
import OpreateBtnList from '../opreate/opreateBtnList.vue'
import ArchivingDialog from '../opreate/components/archivingDialog.vue'
import { log } from '@antv/g2plot/lib/utils'
export default {
  name: 'item-classification',
  components: {
    OpreateBtnList,
    ArchivingDialog
  },
  // props: {
  //   classification: {
  //     require: true,
  //     default: 'all',
  //     type: String
  //   }
  // },
  data() {
    return {
      docxId: null,
      // classificName: this.$route.query.name ? this.$route.query.name : null,
      fileList: [],
      selectionList: [],
      //转入流程弹窗
      toProcessVisible: false,
      //个人信息显示弹窗
      userInfoVisible: false,
      //存档弹窗
      archivingVisible: false,
      //用户头像
      userImageUrl: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [
            // { title: '11111', sendUser: '张三', id: 1 },
            // { title: '22222', sendUser: '张三', id: 2, isEnd: true },
            // { title: '33333', sendUser: '张三', id: 3, isNew: true }
          ],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [],
        columns: [
          {
            label: '标题',
            minWidth: 200,
            align: 'center',
            prop: 'title',
            slotName: 'sendTitle'
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 150,
            prop: 'sendTime'
          },
          {
            label: '发送部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '发送人数',
            align: 'center',
            minWidth: 100,
            prop: 'receiveNum'
          },
          {
            label: '已阅',
            align: 'center',
            prop: 'readNum'
          },
          {
            label: '已答复',
            align: 'center',
            prop: 'opinionNum'
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum'
          }
        ],
        columns1: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'title',
            slotName: 'sendTitle2'
          },
          {
            label: '单位',
            align: 'center',
            minWidth: 100,
            prop: 'senderCompanyName'
          },
          {
            label: '发件人',
            align: 'center',
            minWidth: 100,
            prop: 'senderName',
            slotName: 'sendUserSlot'
          },
          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '接收时间',
            align: 'center',
            minWidth: 150,
            prop: 'receiveTime'
          },

          {
            label: '阅读',
            align: 'center',
            prop: 'readState',
            render: (text, row) => {
              if (row.readState === 0) {
                return <span>{'未阅'}</span>
              } else {
                return <span>{'已阅'}</span>
              }
            }
          },
          {
            label: '答复',
            align: 'center',
            prop: 'opinionFlag',
            render: (text, row) => {
              if (row.opinionFlag === 0) {
                return <span>{'未答复'}</span>
              } else {
                return <span>{'已答复'}</span>
              }
            }
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '接收人',
            prop: 'receiveUsername',
            type: 'input'
          },

          {
            label: '发送时间',
            prop: 'sendTime',
            type: 'daterange',
            // begin: 'sendTimeStart',
            // end: 'sendTimeEnd',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems1: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '发件人',
            prop: 'senderName',
            type: 'input'
          },
          {
            label: '发件部门',
            prop: 'senderDeptName',
            type: 'input'
          },

          {
            label: '接收时间',
            prop: 'receiveTime',
            type: 'daterange',
            // begin: 'receiveTimeStart',
            // end: 'receiveTimeEnd',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      activeName: 'first',
      btnData: [
        { btnName: '转入流程', btnCode: 'to-flow' },
        { btnName: '转公告', btnCode: 'to-notice' },
        { btnName: '存档', btnCode: 'to-save' },
        { btnName: '批量删除', btnCode: 'to-delete' },
        { btnName: '结束', btnCode: 'to-end' }
      ],
      btnId: null,
      addToClass: '',
      classList: [
        // { label: '分类1', value: 'class1' },
        // { label: '分类2', value: 'class2' }
      ],
      // 转流程弹窗表信息
      toProcessForm: {
        info: {
          //选择文件列表
          selectFile: [],
          //'公文标题'
          title: '',
          //流程选择
          processSelect: ''
        },
        rules: {
          title: [{ required: true, message: '请输入公文标题' }],
          processSelect: [{ required: true, message: '请选择流程' }]
        },
        formItems: [
          {
            label: '选择文件',
            prop: 'selectFile',
            type: 'checkbox-group',
            listTypeName: 'selectFileList'
          },
          {
            label: '分类名称',
            prop: 'title',
            type: 'input'
          },
          {
            label: '分类描述',
            prop: 'processSelect',
            type: 'input'
          }
        ],
        listTypes: {
          selectFileList: [
            { label: '文件1', value: 1 },
            { label: '文件2', value: 2 }
          ]
        }
      },
      //用户信息配置
      userInfoView: {
        baseInfo: {
          userName: '张三', //用户姓名
          department: '江铜/铜锐', // 所属部门
          gender: '女', //用户性别
          position: '产品经理' //职位
        },
        formItems: [
          {
            label: '用户姓名',
            prop: 'userName',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.userName}</div>
            }
          },
          {
            label: '所属部门',
            prop: 'department',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.department}</div>
            }
          },
          {
            label: '用户性别',
            prop: 'gender',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.gender}</div>
            }
          },
          {
            label: '职位',
            prop: 'position',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.position}</div>
            }
          }
        ],
        baseInfo2: {
          innerEmail: '111@inneremail.com', //内部邮件
          outEmail: '222@outemail.com', // 外部邮件
          mobilePhone: '13822222222', //移动电话
          facsimile: '传真', //传真
          phone: 'phone', //办公电话
          facsimileVerb: 'facsimile2', // 传真分机
          facsimileVerbNumber: '123456', //分机号码
          phoneVerb: '139877776666', //备用手机
          positionLeve: '3', //职位级别
          QQ: '987654321', // QQ
          professionalTitle: '职称', //职称
          duty: '职务', //职务
          emailAddress: 'emailAddress' //通讯地址
        },
        formItems2: [
          {
            label: '内部邮件',
            prop: 'innerEmail',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.innerEmail}</div>
            }
          },
          {
            label: '外部邮件',
            prop: 'outEmail',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.outEmail}</div>
            }
          },
          {
            label: '移动电话',
            prop: 'mobilePhone',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.mobilePhone}</div>
            }
          },
          {
            label: '传真',
            prop: 'facsimile',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.facsimile}</div>
            }
          },
          {
            label: '办公电话',
            prop: 'phone',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.phone}</div>
            }
          },
          {
            label: '传真分机',
            prop: 'facsimileVerb',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.facsimileVerb}</div>
            }
          },
          {
            label: '分机号码',
            prop: 'facsimileVerbNumber',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.facsimileVerbNumber}</div>
            }
          },
          {
            label: '备用手机',
            prop: 'phoneVerb',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.phoneVerb}</div>
            }
          },
          {
            label: '职位级别',
            prop: 'positionLeve',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.positionLeve}</div>
            }
          },
          {
            label: 'QQ',
            prop: 'QQ',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.QQ}</div>
            }
          },
          {
            label: '职称',
            prop: 'professionalTitle',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.professionalTitle}</div>
            }
          },
          {
            label: '职务',
            prop: 'duty',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.duty}</div>
            }
          },
          {
            label: '通讯地址',
            prop: 'emailAddress',
            render: (h, params) => {
              return <div style="font-size: 12px">{params.emailAddress}</div>
            }
          }
        ]
      },
      //存档信息
      archivingData: {
        checkList: [],
        contents: [
          {
            name: '事项内容',
            url: '222'
          },
          {
            name: '文件2',
            url: '3333'
          }
        ],
        department: [],
        defaultProps: {
          label: 'snameL2',
          children: 'children'
        },
        currentOrgId: '',
        currentOrgName: ''
      },
      ifLeave: false
    }
  },
  computed: {
    classificName() {
      return this.$route.query.name ? this.$route.query.name : null
    }
  },
  watch: {
    activeName: {
      handler(val) {
        this.tableOption.table.pageNum = 1
        this.tableOption.table.pageSize = 10
        this.loadData()
      }
    },
    '$route.query.id': {
      handler(newVal, oldVal) {
        if (
          newVal &&
          newVal !== oldVal &&
          this.$route.path == '/innerEmail/itemClassification'
          // (this.$route.meta.from.path !== '/innerEmail/itemClassificationDetails' || this.ifLeave)
        ) {
          console.log('route', newVal, oldVal, this.$route)
          if (this.$route.meta.from.path !== '/innerEmail/itemClassificationDetails' || !this.ifLeave) {
            this.tableOption.table.pageNum = 1
            this.tableOption.table.pageSize = 10
          }
          this.loadData()
          this.ifLeave = false
        }
        if (this.$route.path == '/innerEmail/itemClassificationDetails') {
          this.ifLeave = true
        }
      }
    }
    // $route: function (to, from) {
    //   if (to.query.id !== from.query.id) {
    //     console.log('route', from, to)
    //     this.tableOption.table.pageNum = 1
    //     this.tableOption.table.pageSize = 10
    //     this.loadData()
    //   }
    // }
  },
  activated() {
    // this.$parent.handleOpen(this.$route.query.id)
    this.loadData()
  },
  methods: {
    handleClick() {
      if (this.activeName === 'first') {
        this.btnData = [
          { btnName: '转入流程', btnCode: 'to-flow' },
          { btnName: '转公告', btnCode: 'to-notice' },
          { btnName: '存档', btnCode: 'to-save' },
          { btnName: '批量删除', btnCode: 'to-delete' },
          { btnName: '结束', btnCode: 'to-end' }
        ]
      } else {
        this.btnData = [
          { btnName: '转入流程', btnCode: 'to-flow' },
          { btnName: '转公告', btnCode: 'to-notice' },
          { btnName: '存档', btnCode: 'to-save' },
          { btnName: '批量删除', btnCode: 'to-delete' }
        ]
      }
    },
    conforimToProcess() {
      this.$refs['toProcessForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          console.log(this.toProcessForm.info)
          this.toProcessVisible = false
          this.toProcessForm.info = {
            selectFile: [],
            title: '',
            processSelect: ''
          }
        }
      })
    },
    //个人信息下发消息
    sendMessage() {
      this.userInfoVisible = false
    },
    //打开存档
    // archivingOpen() {
    //   this.$refs.archivingDialog.showDialog()
    // },
    loadNode(node, resolve) {
      if (node.level === 0) {
        // id为多个
        const obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    //saveConfirm
    saveConfirm() {
      this.archivingVisible = false
    },
    //跳转事项详情
    toDetail(val, type, isEnd) {
      let query = {
        id: val.docexFileId,
        type: type,
        isEnd: isEnd
      }
      if (this.activeName == 'second') {
        query = {
          id: val.docexFileDetailId,
          docexFileId: val.docexFileId,
          type: type,
          isEnd: isEnd
        }
      }
      this.$router.push({
        path: '/innerEmail/itemClassificationDetails',
        query: query
      })
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        labelId: this.$route.query.id
      }
      let url = ''
      if (this.activeName == 'first') {
        url = 'pageStartFileWithLabel'
        params = {
          ...params,
          title: this.formOption.formData.title || this.formOption.formData.title == 0 ? this.formOption.formData.title : null,
          receiveUsername:
            this.formOption.formData.receiveUsername || this.formOption.formData.receiveUsername == 0
              ? this.formOption.formData.receiveUsername
              : null,
          sendTimeStart: this.formOption.formData.sendTime ? this.formOption.formData.sendTime[0] : null,
          sendTimeEnd: this.formOption.formData.sendTime ? this.formOption.formData.sendTime[1] : null
        }
      } else {
        url = 'pageHandleFileWithLabel'
        params = {
          ...params,
          title: this.formOption.formData.title || this.formOption.formData.title == 0 ? this.formOption.formData.title : null,
          senderName:
            this.formOption.formData.senderName || this.formOption.formData.senderName == 0 ? this.formOption.formData.senderName : null,
          senderDeptName:
            this.formOption.formData.senderDeptName || this.formOption.formData.senderDeptName == 0
              ? this.formOption.formData.senderDeptName
              : null,
          receiveTimeStart: this.formOption.formData.receiveTime ? this.formOption.formData.receiveTime[0] : null,
          receiveTimeEnd: this.formOption.formData.receiveTime ? this.formOption.formData.receiveTime[1] : null
        }
      }

      console.log(this.formOption.formData)
      console.log(params)
      const filteredParam = Object.fromEntries(
        Object.entries(params).filter(
          ([key, value]) => value !== null && value !== undefined && (!(value instanceof Object) || Object.keys(value).length !== 0)
        )
      )
      this.$commonGet('email', url, filteredParam).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
          this.selectionList = []
        }
      })
    },
    handleSelectionChange(row, val) {
      console.log(row, val, 12)
      this.selectionList = row
      // this.btnId = row
      this.btnId = row.map(i => i.id)
      this.docxId = row.length == 1 ? row[0].docexFileId || row[0].id * 1 : null
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    },
    handleNodeClick(node) {
      this.archivingData.currentOrgId = node.id
      this.archivingData.currentOrgName = node.snameL2
    },
    getClassList(val) {
      if (val) {
        const params = {
          pageNum: 1,
          pageSize: 10
        }
        this.$commonGet('email', 'itemClassificationAll', params).then(res => {
          if (res.code == 200) {
            if (res.result) {
              this.classList = res.result.rows.filter(i => i.id != this.$route.query.id)
            }
          }
        })
      }
    },
    deleteLabelRelation() {
      const params = this.selectionList.map(i => i.id)
      this.$commonPost('email', 'deleteLabelRelationByIdList', params).then(res => {
        if (res.code == 200) {
          this.loadData()
        } else {
          this.message.warning('删除失败')
        }
      })
    },
    appendToClass(val) {
      const params = {
        labelId: val,
        type: this.activeName == 'first' ? 'start' : 'agent'
      }
      if (this.activeName == 'second') {
        params.docexFileDetailIdList = this.selectionList.map(i => i.docexFileDetailId)
      } else {
        params.docexFileIdList = this.selectionList.map(i => i.docexFileId)
      }
      this.$commonPost('email', 'appendMailsToLabel', params).then(res => {
        if (res.code == 200) {
          console.log(res)
          this.$message.success('添加分类成功')
          this.$nextTick(() => {
            this.$refs.opreateBtnList.addToClass = null
          })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.sendUserIcon {
  color: gray;
  &:hover {
    color: #409eff;
    cursor: pointer;
  }
}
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
    padding: 10px 15px;
    display: grid;
    grid-template-columns: auto auto auto;
    grid-template-rows: auto;
    > div {
      border: solid 1px;
    }
  }
  .dep-choice-footer {
    padding: 5px 15px;
  }
}
.item-title {
  &:hover {
    cursor: pointer;
  }
}
.item-title2 {
  color: black;
  font-weight: 700;
  .newLeft {
    vertical-align: middle;
  }
  .new {
    color: red;
    font-size: 10px;
    font-weight: 400;
    vertical-align: top;
  }
  &:hover {
    cursor: pointer;
  }
}
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
::v-deep .tr-search-form {
  padding: 0 !important;
}
.half {
  padding-left: 0 !important;
}
</style>
