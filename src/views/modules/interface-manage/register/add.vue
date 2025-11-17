<!--
 * @Descripttion: 统一接口平台 API注册 新增/编辑
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-04-23 09:05:37
-->
<template>
  <tr-page-layout>
    <div v-if="addConfig">
      <tr-collapse title="基本信息">
        <tr-form ref="tr-form" v-model="saveModel" :models="addConfig.baseInfo"></tr-form>
      </tr-collapse>

      <tr-collapse title="接口配置">
        <tr-table-pro
          :columns="addConfig.apiConfigListTable.columns"
          :data="apiConfigListDisplay"
          :top-buttons="addConfig.apiConfigListTable.topButtons"
          :row-buttons="addConfig.apiConfigListTable.rowButtons"
          :edit-config="{ trigger: 'click', mode: 'cell' }"
        ></tr-table-pro>
      </tr-collapse>
      <tr-collapse title="请求头脚本" style="margin-top: 10px" :collapse="false">
        <template #tips>
          <div style="display: flex; align-items: center; margin-left: 10px">
            <el-tooltip
              class="item"
              effect="dark"
              :content="'请求头脚本设置规则： 只能执行execute方法，入参是请求头字符串，在execute进行脚本编写处理请求体头返回处理后的header'"
              placement="top-start"
            >
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
        </template>
        <tr-monaco-editor v-model="saveModel.requestHeaderScript" language="java" height="300px" />
      </tr-collapse>
      <tr-collapse title="请求体脚本" style="margin-top: 10px" :collapse="false">
        <template #tips>
          <div style="display: flex; align-items: center; margin-left: 10px">
            <el-tooltip
              class="item"
              effect="dark"
              :content="'请求头脚本设置规则： 只能执行execute方法，入参是请求体字符串，在execute进行脚本编写处理请求体并返回处理后的body'"
              placement="top-start"
            >
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
        </template>
        <tr-monaco-editor v-model="saveModel.requestBodyScript" language="java" height="300px" />
      </tr-collapse>
      <tr-collapse v-if="!saveModel.pageFlag" title="响应分页脚本" style="margin-top: 10px">
        <template #tips>
          <div style="display: flex; align-items: center; margin-left: 10px">
            <el-tooltip
              class="item"
              effect="dark"
              :content="'响应分页脚本设置规则： 只能执行execute方法，入参是响应body字符串，在execute进行脚本编写处理响应体并返回处理后的body'"
              placement="top-start"
            >
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
        </template>
        <tr-monaco-editor v-model="saveModel.pageScript" language="java" height="300px" />
      </tr-collapse>
      <tr-collapse title="响应脚本" style="margin-top: 10px">
        <template #tips>
          <div style="display: flex; align-items: center; margin-left: 10px">
            <el-tooltip
              class="item"
              effect="dark"
              :content="'响应脚本设置规则： 只能执行execute方法，入参是响应body字符串，在execute进行脚本编写处理响应体并返回处理后的body'"
              placement="top-start"
            >
              <i class="el-icon-question"></i>
            </el-tooltip>
          </div>
        </template>
        <tr-monaco-editor v-model="saveModel.responseScript" language="java" height="300px" />
      </tr-collapse>
      <el-row style="margin-top: 10px" :gutter="20">
        <el-col :span="8">
          <tr-collapse title="输出字段">
            <tr-table-pro
              :data="tableOption.data"
              :columns="tableOption.columns"
              :max-height="300"
              :edit-config="{ trigger: 'click', mode: 'cell' }"
            >
            </tr-table-pro>
          </tr-collapse>
        </el-col>
        <el-col :span="16">
          <tr-collapse title="数据预览">
            <tr-monaco-editor :value="previewContentStr" language="json" height="300px" readonly />
          </tr-collapse>
        </el-col>
      </el-row>
    </div>
    <template #operate>
      <el-button @click="_back">取消</el-button>
      <el-button type="primary" @click="save">保存</el-button>
      <el-button type="primary" @click="analysis()">解析并运行</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
{
    "title": "新增",
    "activeMenu": "/interface-manage/register/list"
}
</config>
<script>
import { apiDetail, apiUpdate, apiSave, analysisExecute } from '../apis'
import addConfig from './config'
export default {
  name: 'add',
  data() {
    return {
      isEdit: false,
      addConfig: null,
      saveModel: {
        // 接口编码
        apiCode: '',
        // 接口名称
        apiName: '',
        // 系统
        sysCode: 'oaGateway',
        sysId: '',
        // 接口方式
        apiWay: '',
        // 接口地址
        apiUrl: '',
        // 接口类型
        apiType: '',
        // 报文类型
        bodyType: '',
        // 请求方式
        requestType: '',
        // 接口描述
        apiMsg: '',
        // 接口demo
        apiTestBody: '',
        // 是否分页
        pageFlag: 1,
        //响应脚本
        responseScript: `
import groovy.json.JsonSlurper;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;

public class JsonSlurperUtil {
    public static Object execute(String content){
        def jsonSlurper = new JsonSlurper();
        def jsonObject = JSONUtil.parseObj(JSONUtil.toJsonStr(jsonSlurper.parseText(content)));
        return jsonObject.result;
    }
}
        `
      },
      response: '',
      analysisData: {},
      tableOption: {
        data: [],
        columns: [
          {
            title: '字段值',
            field: 'fieldName'
          },
          {
            title: '字段描述',
            field: 'fieldNameStr',
            editRender: {
              name: 'tr-input'
            }
          }
        ]
      },
      previewContentStr: '',
      // 接口配置
      apiConfigList: []
    }
  },
  computed: {
    apiConfigListDisplay() {
      return this.apiConfigList.filter(it => it.delFlag == 0)
    }
  },
  watch: {
    'saveModel.pageFlag': {
      handler(val) {
        if (val) {
          this.apiConfigList.filter(item => {
            if (item.apiKey === 'pageSize' || item.apiKey === 'pageNum') item.delFlag = 1
          })
        } else {
          const pageSizeItem = this.apiConfigList.filter(item => {
            return item.apiKey === 'pageSize'
          })
          if (!pageSizeItem.length)
            this.apiConfigList.push({
              _id: new Date().getTime(),
              apiKey: 'pageSize',
              apiValue: '',
              configType: 'body',
              delFlag: 0,
              showFlag: 1,
              ext1: '页数'
            })
          else {
            pageSizeItem[0].delFlag = 0
          }
          const pageNumItem = this.apiConfigList.filter(item => {
            return item.apiKey === 'pageNum'
          })
          if (!pageNumItem.length)
            this.apiConfigList.push({
              _id: new Date().getTime() + 200,
              apiKey: 'pageNum',
              apiValue: '',
              configType: 'body',
              delFlag: 0,
              showFlag: 1,
              ext1: '页码'
            })
          else {
            pageNumItem[0].delFlag = 0
          }
        }
      },
      immediate: false
    }
  },
  created() {
    const { id, apiWay } = this.$route.query
    this.saveModel.apiWay = apiWay
    if (id) {
      this.isEdit = true
      this._updateTabName('编辑API注册')
      this.detail(id)
    } else {
      this.isEdit = false
      this._updateTabName('新建API注册')
      this.addConfig = addConfig(this)
    }
  },
  mounted() {},
  methods: {
    async detail(id) {
      apiDetail({ id }).then(async resp => {
        this.saveModel = resp.result
        this.apiConfigList = resp.result.apiConfigList
        this.addConfig = addConfig(this)
        this.tableOption.data = this.saveModel.apiResultVoList
      })
    },
    async analysis() {
      const valid = await this.$refs['tr-form'].validate()
      if (valid) {
        this.analysisData = []
        this.tableOption.data = []
        const params = this.saveModel
        params.sysCode = params.sysCode.toString()
        await analysisExecute(this.saveModel).then(res => {
          const tableKeys = []
          res.result.keys &&
            res.result.keys.forEach(item => {
              tableKeys.push({ fieldName: item, fieldNameStr: '' })
            })
          this.tableOption.data = tableKeys
          this.previewContentStr = JSON.stringify(res.result.content, null, 2)
        })
      }
    },
    async save() {
      const valid = await this.$refs['tr-form'].validate()
      if (valid) {
        const params = Object.assign({}, this.saveModel)
        params.apiConfigList = this.apiConfigList
        params.sysCode = params.sysCode.toString()
        params.apiResultSaveModelList = this.tableOption.data
        if (this.isEdit) {
          apiUpdate(params).then(res => {
            this.$message.success('操作成功')
            this._saveToList('/interface-manage/register/list')
          })
        } else {
          apiSave(params).then(res => {
            this.$message.success('操作成功')
            this._saveToList('/interface-manage/register/list')
          })
        }
      }
    }
  }
}
</script>
