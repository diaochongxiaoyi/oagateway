<template>
  <div class="db-setting-wrap" @click.stop>
    <el-form ref="form" :model="config" :rules="rules" label-width="100px" label-position="left" class="setting-body">
      <div class="data-setting-box">
        <div
          v-if="config.option.displayOption.dataSourceType && config.option.displayOption.dataSourceType.enable"
          class="data-setting-data-box"
        >
          <div class="lc-field-head">
            <div class="lc-field-title">数据来源</div>
          </div>
          <div class="lc-field-body">
            <el-form-item v-if="config.option.displayOption.dataType" label="数据来源">
              <el-radio-group v-model="config.option.displayOption.dataType">
                <el-radio :label="1">接口</el-radio>
                <el-radio :label="2">新闻中心</el-radio>
                <el-radio v-if="config.option.displayOption.hasKonwledge" :label="3">知识中心</el-radio>
              </el-radio-group>
            </el-form-item>
            <div
              v-if="config.option.displayOption.dataSourceType && config.option.displayOption.dataSourceType.enable"
              style="margin-top: 20px"
            >
              <el-form-item v-if="config.option.displayOption.dataType === 2" label="新闻类型">
                <el-radio-group v-model="config.option.displayOption.newsType" @change="getZTLMlist">
                  <el-radio label="lm">栏目</el-radio>
                  <el-radio label="zt">专题</el-radio>
                  <el-radio label="zx">最新新闻</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-if="config.option.displayOption.dataType === 2" label="显示数量">
                <el-input-number v-model="config.option.displayOption.newsPageNum" @change="changeNewsPageNum"></el-input-number>
              </el-form-item>
              <el-form-item v-else-if="config.option.displayOption.dataType === 3" label="知识类型">
                <el-radio-group v-model="config.option.displayOption.knowledgeType" @change="getMLBQlist">
                  <el-radio label="ml">目录</el-radio>
                  <el-radio label="bq">标签</el-radio>
                  <el-radio label="zx">最新知识</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-else label="数据集">
                <data-set-select
                  :dataset-name="datasetName"
                  :ds-id="config.dataSource.businessKey"
                  @getDsId="
                    dsId => {
                      getDataSetDetailsById(dsId, 'treeTable')
                    }
                  "
                  @clear="clearDataSetting"
                >
                  <template #dataSetSelect="{ value }">
                    <slot name="dataSetSelect" :value="value" />
                  </template>
                </data-set-select>
              </el-form-item>
              <el-form-item
                v-if="config.option.displayOption.dataType === 2 && config.option.displayOption.newsType !== 'zx'"
                label="数据源"
              >
                <el-select v-model="config.option.displayOption.newsSource" placeholder="请选择" @change="changeNewsSource">
                  <el-option v-for="item in newsdataList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
              <el-form-item
                v-if="config.option.displayOption.dataType === 3 && config.option.displayOption.knowledgeType !== 'zx'"
                label="数据源"
              >
                <el-cascader
                  v-model="config.option.displayOption.knowledgeSource"
                  placeholder="请选择"
                  :options="knowledgeList"
                  :props="{
                    label: 'name',
                    value: 'id',
                    emitPath: false
                  }"
                  @change="changeKnowledgeSource"
                >
                </el-cascader>
              </el-form-item>
            </div>
          </div>
        </div>
        <!-- <div v-if="config.type === 'customComponent'" class="data-setting-data-box">
          <div class="lc-field-head">
            <div class="lc-field-title">数据处理</div>
          </div>
          <div class="lc-field-body">
            <el-form-item label="数据处理脚本">
              <el-input v-model="config.dataHandler" type="textarea" :rows="5" placeholder="请输入数据处理脚本" />
            </el-form-item>
          </div>
        </div> -->
        <div v-if="config.type === 'multipleNumberChart'" class="data-setting-data-box">
          <div class="lc-field-head">
            <div class="lc-field-title">数据配置</div>
          </div>
          <metric-setting :data-source-data-list="numberCartDataList" :config="config" />
        </div>
        <div
          v-if="
            !['tree', 'multipleNumberChart', 'carousel'].includes(config.type) &&
            config.option.displayOption.dataSourceType &&
            config.option.displayOption.dataSourceType.enable &&
            config.option.displayOption.dataType !== 2 &&
            config.option.displayOption.dataType !== 3
          "
          class="data-setting-data-box"
        >
          <div class="lc-field-head">
            <div class="lc-field-title">数据配置</div>
          </div>
          <template v-if="!['customComponent', 'remoteComponent'].includes(config.type)">
            <!--维度多选-->
            <el-form-item
              v-if="config.option.displayOption.dimensionField.enable"
              :label="config.option.displayOption.dimensionField.label"
              :prop="config.option.displayOption.dimensionField.multiple ? 'dataSource.dimensionFieldList' : 'dataSource.dimensionField'"
              class="data-form-item"
            >
              <el-drag-select
                v-if="config.option.displayOption.dimensionField.enable && config.option.displayOption.dimensionField.multiple"
                v-model="config.dataSource.dimensionFieldList"
                class="db-el-select"
                popper-class="db-el-select"
                clearable
                :multiple="config.option.displayOption.dimensionField.multiple"
                @change="dimensionFieldListChange"
              >
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-drag-select>
              <!--维度单选-->
              <el-select v-else v-model="config.dataSource.dimensionField" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <!--指标-->
            <el-form-item
              v-if="config.option.displayOption.metricField.enable"
              :label="config.option.displayOption.metricField.label"
              prop="dataSource.metricField"
              class="data-form-item"
            >
              <el-select v-model="config.dataSource.metricField" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <!-- 多个指标 -->
            <template v-if="config.option.displayOption.metricFieldList">
              <el-form-item
                v-for="(item, i) in config.option.displayOption.metricFieldList"
                :key="i"
                :label="item.label"
                class="data-form-item"
              >
                <el-select v-model="config.dataSource.metricFieldList[i]" class="db-el-select" popper-class="db-el-select" clearable>
                  <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                    <div class="source-key-option">
                      <div>
                        {{ field.comment !== '' ? field.comment : field.name }}
                      </div>
                      <div class="option-txt">
                        {{ field.name }}
                      </div>
                    </div>
                  </el-option>
                </el-select>
              </el-form-item>
            </template>
          </template>
          <template v-else>
            <template v-for="(setting, index) in config.setting.filter(set => set.tabName === 'data')">
              <el-form-item :key="index" :label="setting.label" class="data-form-item">
                <el-select
                  v-if="setting.type === 'select'"
                  class="db-el-select select"
                  popper-class="db-el-select"
                  :value="setting.value"
                  clearable
                  :multiple="setting.multiple"
                  :placeholder="`请选择${setting.label}`"
                  @change="changeCustomProps(...arguments, setting)"
                >
                  <el-option v-for="(field, fieldIndex) in dataSourceDataList" :key="fieldIndex" :label="field.comment" :value="field.name">
                    <div class="source-key-option">
                      <div>
                        {{ field.comment !== '' ? field.comment : field.name }}
                      </div>
                      <div class="option-txt">
                        {{ field.name }}
                      </div>
                    </div>
                  </el-option>
                </el-select>
                <el-input
                  v-else
                  :value="setting.value"
                  :placeholder="`请输入${setting.label}`"
                  @change="changeCustomProps(...arguments, setting)"
                />
              </el-form-item>
            </template>
          </template>
        </div>

        <div v-if="config.option.displayOption.headerField && config.option.displayOption.headerField.enable" name="轮播表配置">
          <template slot="title">
            <div class="lc-field-head">
              <div class="lc-field-title">轮播表配置</div>
            </div>
          </template>
          <div class="lc-field-body">
            <el-table ref="headerTable" :border="true" :data="config.customize.columnConfig" class="params-config">
              <el-table-column prop="code" label="参数名称" align="center">
                <template slot-scope="scope">
                  <el-input v-model="scope.row.code" placeholder="请输入名称" readonly />
                </template>
              </el-table-column>
              <el-table-column prop="name" label="列名称" align="center">
                <template slot-scope="scope">
                  <el-input v-model="scope.row.name" placeholder="请输入字段名称" />
                </template>
              </el-table-column>
              <el-table-column prop="width" label="列宽" align="center">
                <template slot-scope="scope">
                  <el-input v-model="scope.row.width" placeholder="请输入列宽" clearable />
                </template>
              </el-table-column>
              <el-table-column prop="align" label="对齐方式" align="center">
                <template slot-scope="scope">
                  <el-select
                    v-model="scope.row.align"
                    class="db-el-select"
                    popper-class="db-el-select"
                    clearable
                    placeholder="请选择对齐方式"
                  >
                    <el-option value="left" label="左对齐" />
                    <el-option value="center" label="居中" />
                    <el-option value="right" label="右对齐" />
                  </el-select>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div v-if="config.option.displayOption.mapField && config.option.displayOption.mapField.enable" name="地图数据配置">
          <template slot="title">
            <div class="lc-field-head">
              <div class="lc-field-title">地图数据配置</div>
            </div>
          </template>
          <div class="lc-field-body">
            <el-form-item label="展示字段" class="data-form-item">
              <el-select v-model="config.customize.value" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="地名字段" class="data-form-item">
              <el-select v-model="config.customize.name" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="x坐标" class="data-form-item">
              <el-select v-model="config.customize.xaxis" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="y坐标" class="data-form-item">
              <el-select v-model="config.customize.yaxis" class="db-el-select" popper-class="db-el-select" clearable>
                <el-option v-for="(field, index) in dataSourceDataList" :key="index" :label="field.comment" :value="field.name">
                  <div class="source-key-option">
                    <div>
                      {{ field.comment !== '' ? field.comment : field.name }}
                    </div>
                    <div class="option-txt">
                      {{ field.name }}
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
          </div>
        </div>
        <!-- <div v-if="config.option.displayOption.params.enable" class="data-setting-data-box">
          <div class="lc-field-head">
            <div class="lc-field-title">参数配置</div>
          </div>
          <div class="lc-field-body">
            <el-table ref="singleTable" :border="true" :data="params" class="params-config">
              <el-table-column prop="name" label="参数名称" align="center">
                <template slot-scope="scope">
                  <div>
                    <el-form-item>
                      <el-input v-model="scope.row.name" placeholder="请输入名称" readonly />
                      <el-tooltip
                        :content="`${scope.row.type ? '参数类型：' + scope.row.type : ''}
                          ${scope.row.remark ? '备注：' + scope.row.remark : ''}`"
                        placement="top"
                      >
                        <span class="el-icon-question" style="color: #9e9e9e" />
                      </el-tooltip>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="value" label="参数值" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.require === 1 ? 'params' : null">
                    <el-date-picker
                      v-if="scope.row.type === 'Date'"
                      v-model="scope.row.value"
                      type="datetime"
                      value-format="yyyy-MM-dd HH:mm:ss"
                      placeholder="选择日期时间"
                    />
                    <el-input v-else v-model="scope.row.value" clearable placeholder="请输入参数值" />
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div> -->
        <div
          v-if="config.option.displayOption.serverPagination && config.option.displayOption.serverPagination.enable"
          class="data-setting-data-box"
          name="分页配置"
        >
          <div class="lc-field-head">
            <div class="lc-field-title">分页配置</div>
          </div>
          <div class="form">
            <el-form-item
              v-if="config.option.displayOption.serverPagination && config.option.displayOption.serverPagination.enable"
              label="服务端分页"
              prop="dataSource.serverPagination"
            >
              <el-radio-group
                v-model="config.dataSource.serverPagination"
                class="status-radio"
                size="mini"
                @change="serverPaginationChange"
              >
                <el-radio-button :label="true"> 开启 </el-radio-button>
                <el-radio-button :label="false"> 关闭 </el-radio-button>
              </el-radio-group>
            </el-form-item>
            <el-form-item
              v-if="config.dataSource.serverPagination && config.option.displayOption.pageSize.enable"
              label="分页长度"
              prop="dataSource.pageSize"
            >
              <el-select
                v-model="config.dataSource.pageSize"
                class="db-el-select"
                popper-class="db-el-select"
                filterable
                allow-create
                default-first-option
              >
                <el-option v-for="size in pageSizeList" :key="size" :label="size" :value="size" />
              </el-select>
            </el-form-item>
          </div>
        </div>
        <!-- <component-binding v-if="['button'].includes(config.type)" :config="config" :source-field-list="sourceFieldList" /> -->
        <!-- <component-relation
          v-if="!['carousel', 'gauge', 'liquid'].includes(config.type)"
          :config="config"
          :source-field-list="sourceFieldList"
        /> -->
      </div>
    </el-form>
  </div>
</template>
<script>
import metricSetting from '@/views/modules/design-manage/net-design/module/metricSetting/index.vue'
import ElDragSelect from './ElDragSelect.vue'
import { isEmpty, cloneDeep } from 'lodash'
import ComponentRelation from '@/views/modules/design-manage/net-design/module/RightSetting/ComponentRelation/index.vue'
import ComponentBinding from '@/views/modules/design-manage/net-design/module/RightSetting/ComponentBinding/index.vue'
import dataSetSelect from '@/designModule/DataSetSetting/index.vue'
import { mapState } from 'vuex'
import { mapMutations } from 'vuex'
export default {
  name: 'data-setting',
  components: {
    ComponentRelation,
    ComponentBinding,
    dataSetSelect,
    ElDragSelect,
    metricSetting
  },
  data() {
    return {
      fieldsList: [],
      params: [], // 参数配置
      datasetName: '',
      newsdataList: [],
      knowledgeList: [],
      value: '',
      headerList: [],
      pageSizeList: [10, 20, 50, 100],
      rules: {
        params: [
          {
            validator: (rule, value, callback) => {
              if (!value) {
                this.params.map(sort => {
                  if (!sort.value) {
                    callback(new Error('请输入参数值'))
                  } else {
                    callback()
                  }
                })
              } else {
                callback()
              }
            }
          }
        ]
      }
    }
  },
  computed: {
    ...mapState({
      pageInfo: state => state.dashboard.pageInfo,
      config: state => state.dashboard.activeItemConfig
    }),
    dataSourceDataList() {
      return this.fieldsList?.map(item => ({
        ...item,
        comment: item?.fieldDesc || item?.fieldNameStr,
        name: item?.fieldName
      }))
    },

    // 数字卡片的指标列表
    numberCartDataList() {
      if (this.config.dataSource.businessKey) {
        return this.fieldsList?.map(item => ({
          ...item,
          comment: item?.fieldDesc || item?.fieldName,
          name: item?.fieldName
        }))
      } else {
        return this.config.option.data.map(item => {
          return {
            comment: item?.label || item?.value,
            name: item?.value
          }
        })
      }
    },
    appCode: {
      get() {
        return this.$store.state.dashboard.pageInfo.appCode
      }
    },
    pageCode() {
      return this.$route.query.code
    },
    // 映射字段
    sourceFieldList() {
      const list = this?.config?.customize?.bindComponents || this.fieldsList
      return (
        list?.map(field => {
          return {
            label: field.fieldNameStr,
            value: field.fieldName
          }
        }) || []
      )
    }
  },
  watch: {
    // 切换数据集时将其他配置清空
    'config.dataSource.businessKey'(val) {
      this.clearCustomVerify()
      this.clearVerify()
    },
    // 切换数据集类型时将其他配置清空
    'config.dataSource.dataSetType'() {
      this.config.dataSource.businessKey = ''
      this.clearCustomVerify()
      this.clearVerify()
    },
    // 参数改变时
    params: {
      handler(val) {
        if (!isEmpty(val)) {
          const params = cloneDeep(val)
          const paramsMap = params.reduce((obj, param) => {
            obj[param.name] = param.value
            return obj
          }, {})
          this.config.dataSource.params = paramsMap
        }
      },
      deep: true
    }
  },
  mounted() {
    if (this.config && this.config.dataSource && this.config.dataSource.businessKey) {
      this.getDataSetDetailsById(this.config.dataSource.businessKey, 'initial')
    }
    if (this.config.option.displayOption.newsType) {
      this.getZTLMlist(this.config.option.displayOption.newsType, true)
    }
    if (this.config.option.displayOption.knowledgeType) {
      this.getMLBQlist(this.config.option.displayOption.knowledgeType, true)
    }
  },
  methods: {
    ...mapMutations('dashboard', ['changeActiveItemConfig']),
    // 修改新闻来源
    changeNewsSource(val) {
      // 用businessKey来触发更新
      this.config.dataSource.businessKey = new Date().getTime()
    },
    changeKnowledgeSource(val) {
      // 用businessKey来触发更新
      this.config.dataSource.businessKey = new Date().getTime()
    },
    changeNewsPageNum(val) {
      this.config.option.displayOption.newsPageNum = val
      this.config.dataSource.businessKey = new Date().getTime()
    },
    getZTLMlist(val, first = false) {
      if (!first) this.config.option.displayOption.newsSource = ''
      const api = val === 'zt' ? 'newhomeAlltTopics' : 'newhomeAllColumns'
      this.$commonGet('newsCenter', api).then(res => {
        if (res.code === 200) {
          this.newsdataList = res.result
        }
      })
      this.config.dataSource.businessKey = new Date().getTime()
    },
    getMLBQlist(val, first = false) {
      if (!first) this.config.option.displayOption.knowledgeSource = ''
      const param = {
        orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      }
      if (val === 'ml') {
        this.$commonPost('knowledge', 'catalogyTree', param).then(res => {
          if (res.code === 200) {
            this.knowledgeList = res.result
          }
        })
      } else if (val === 'bq') {
        this.$commonGet('knowledge', 'labelTreeList', param).then(res => {
          if (res.code === 200) {
            this.knowledgeList = res.result
          }
        })
      }
      this.config.dataSource.businessKey = new Date().getTime()
    },
    clearDataSetting() {
      this.datasetName = ''
      this.config.dataSource.businessKeyconfig.dataSource.businessKey = ''
    },
    // 切换前后端分页
    serverPaginationChange(val) {
      this.config.customize.webPagination = !val
    },
    // 清空自定义组件配置，与手动配置的组件区分开
    clearCustomVerify() {
      this.config.setting = this.config.setting?.map(set => {
        this.datasetName = ''
        if (set.tabName === 'data') {
          set.value = ''
        }
        return set
      })
    },
    // 清空手动配置的组件配置
    clearVerify() {
      this.config.dataSource.metricField = ''
      this.config.dataSource.dimensionField = ''
      this.config.dataSource.metricFieldList = []
      this.config.dataSource.dimensionFieldList = []
      this.config.dataSource.seriesField = ''
      this.config.dataSource.params = {}
      this.config.customize.customizeList = []
    },
    // 根据数据集来获取数据集详情
    getDataSetDetailsById(id, type) {
      if (id) {
        this.config.dataSource.businessKey = id
        this.$commonGet('dataSource', 'detail', { id: id }).then(res => {
          this.fieldsList = res.result.apiResultVoList
          // 初始化时以组件本来的参数设置为主
          if (type === 'initial') {
            for (const key in this.config.dataSource.params) {
              const param = res.result?.params?.find(field => field.name === key)
              this.params.push({
                name: key,
                value: this.config.dataSource.params[key],
                type: param?.type,
                remark: param?.remark
              })
            }
          } else {
            this.params = res.result.params
          }

          this.datasetName = res.result.apiName
          // 选择数据集的时候，如果数据集类型是dataModel,则不显示参数配置
          this.config.option.displayOption.params.enable = res.type !== 'dataModel'
          // 根据数据集初始化组件的入参：inparams
          if (res.type !== 'dataModel') {
            this.config.inParams =
              this.params?.map(param => {
                return {
                  name: param.remark, // 参数名
                  code: param.name // 参数值
                }
              }) || []
          } else {
            this.config.inParams =
              this.fieldsList?.map(field => {
                return {
                  name: field.fieldDesc, // 参数名
                  code: field.fieldName // 参数值
                }
              }) || []
          }

          // 根据数据集的参数初始化表单项
          this.config.paramsList = this.params
          if (type === 'treeTable') {
            const enumeration = {
              dataSetType: '1', // 数据集类型
              dataSetKey: '', // 数据集
              itemKeyName: '', // 选项显示字段
              itemValueName: '', // 选项value字段
              params: []
            }
            this.config.fields =
              this.params?.map(param => {
                return {
                  name: param.name,
                  label: param.remark || param.name,
                  component: 'input',
                  display: res.type !== 'dataModel',
                  enumeration: {
                    ...enumeration
                  },
                  queryRule: 'like'
                }
              }) || []
          }
        })
      }
    },
    // 改变维度
    dimensionFieldListChange(list) {
      const colFieldList = []
      if (list.length > 0) {
        list.forEach(item => {
          colFieldList.push(this.dataSourceDataList.find(field => field.name === item))
        })
      }
      this.headerList = []
      colFieldList.forEach(item => {
        this.headerList.push({ name: item.comment, code: item.name, width: '150', align: 'left' })
      })
      this.config.customize.columnConfig = cloneDeep(this.headerList)
      this.$store.commit('dashboard/changeActiveItemConfig', this.config)
    },
    changeCustomProps(value, setting) {
      this.config.setting = this.config.setting.map(item => {
        if (item.field === setting.field) {
          item.value = value
        }
        return item
      })
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../../../../../designModule/assets/style/settingWrap.scss';
.add-filter-box {
  position: relative;
  .add-filter {
    margin-left: 100px;
  }
  .add-filter-btn {
    position: absolute;
    top: 0;
  }
}
.form {
  padding: 12px;
}
::v-deep .el-tag__close.el-icon-close::before {
  color: #fff;
}
::v-deep .el-tag__close.el-icon-close {
  top: -1px;
  &:hover {
    background-color: var(--db-el-color-primary);
  }
}
.opt-wrap {
  margin-top: 10px;
}

.link-set-item {
  position: relative;
  border: 1px solid #f5f7fa;
  padding: 30px 16px 10px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin: 10px;

  .del-icon {
    cursor: pointer;
    position: absolute;
    right: 10px;
    top: 5px;
    font-size: 20px;
    color: #f00;
  }

  .opt-wrap {
    display: flex;
    justify-content: center;
  }
}
// 修改设置面板样式
.data-setting-box {
  .data-setting-data-box {
    .lc-field-head {
      height: 30px;
      background-color: var(--db-el-background-3);
      .lc-field-title {
        position: relative;
        padding-left: 12px;
        line-height: 30px;
        height: 30px;
        &:after {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          content: '';
          width: 4px;
          height: 14px;
          background-color: var(--db-el-color-primary);
        }
      }
    }
  }
}
</style>
