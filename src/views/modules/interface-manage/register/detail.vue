<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-05-08 15:50:25
-->
<template>
  <tr-page-layout>
    <div v-if="addConfig">
      <tr-collapse title="基本信息">
        <tr-form ref="base-info" v-model="saveModel" :models="addConfig.baseInfo" text-mode></tr-form>
      </tr-collapse>

      <tr-collapse title="接口配置">
        <tr-table-pro :columns="addConfig.apiConfigListTable.columns" :data="apiConfigListDisplay"></tr-table-pro>
      </tr-collapse>
    </div>
    <template #operate>
      <el-button @click="_back">返回</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
{
    "title": "API注册查看",
    "activeMenu": "/interface-manage/register/list"
}
</config>
<script>
import { apiDetail } from '../apis'
import addConfig from './config'
export default {
  name: 'detail',

  data() {
    return {
      mode: 'view',
      addConfig: null,
      saveModel: {
        // 接口编码
        apiCode: '',
        // 接口名称
        apiName: '',
        // 系统
        sysCode: '',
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
        apiTestBody: ''
      },
      // 接口配置
      apiConfigList: []
    }
  },
  computed: {
    apiConfigListDisplay() {
      return this.apiConfigList.filter(it => it.delFlag == 0)
    }
  },
  created() {
    const { id } = this.$route.query
    this._updateTabName('API注册查看')
    if (id) {
      this.detail(id)
    }
  },
  methods: {
    detail(id) {
      apiDetail({ id }).then(res => {
        console.log(res)
        this.saveModel = res.result
        this.apiConfigList = res.result.apiConfigList
        this.addConfig = addConfig(this)
      })
    }
  }
}
</script>
