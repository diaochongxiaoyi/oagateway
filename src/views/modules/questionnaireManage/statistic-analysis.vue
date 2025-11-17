<template>
  <div class="container">
    <div class="top-title">
      <span class="span-title">{{ `统计分析 > ` + title }}</span>
    </div>

    <el-card header="筛选条件" style="width: 80%; margin-left: 10%">
      <el-row v-for="(row, i) in formInline" :key="i" style="margin-top: 10px">
        <el-col :span="23">
          <el-col v-for="(col, j) in row.items" :key="j" :span="12">
            <el-select
              v-if="!col.isInput"
              v-model="col.prop"
              :placeholder="col.placeholder"
              style="width: 98%"
              :disabled="i === 0 && j === 0"
              @change="selectChange(col, i, j)"
              @focus="setOptionWidth"
            >
              <div v-for="(group, index) in col.options" :key="index" :style="{ width: selectOptionWidth }">
                <el-option-group
                  v-if="group.type === 4 || group.type === 5 || group.type === 3 || group.type === 'employeeInfo'"
                  :label="group.label"
                >
                  <el-option
                    v-for="(opt, o) in group.options"
                    :key="o"
                    :style="{ width: selectOptionWidth }"
                    :label="opt.label"
                    :value="opt.id"
                  >
                  </el-option>
                </el-option-group>
                <el-option v-else :style="{ width: selectOptionWidth }" :label="group.label" :value="group.id"> </el-option>
              </div>
            </el-select>
            <el-row v-else style="width: 98%">
              <el-col :span="8">
                <el-select v-model="col.condition" :placeholder="col.placeholder" :disabled="col.conditionDisabled">
                  <el-option v-for="(option, n) in col.options" :key="n" :label="option.label" :value="option.value"></el-option>
                </el-select>
              </el-col>
              <el-col :span="16">
                <el-input v-model="col.prop" :placeholder="col.placeholder"></el-input>
              </el-col>
            </el-row>
          </el-col>
        </el-col>
        <el-col :span="1">
          <el-button v-if="row.showdelete" type="danger" icon="el-icon-delete" circle @click="deleteRow(i)"></el-button>
        </el-col>
      </el-row>
      <el-row style="margin-top: 10px">
        <el-button icon="el-icon-plus" style="width: 95%" @click="addRow">增加条件</el-button>
      </el-row>
      <el-row style="margin-top: 10px">
        <el-col :span="21">
          <label>筛选出{{ answerNum }}条，共{{ totalAnswerNum }}条</label>
        </el-col>
        <el-col :span="3">
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="back">返回</el-button>
        </el-col>
      </el-row>
      <br />
    </el-card>
    <el-card v-if="showStatics" style="width: 80%; margin-left: 10%; margin-top: 5px">
      <div slot="header" style="text-align: center">
        <span>{{ title }}</span>
      </div>
      <div v-if="satisfData && pageNum === 1" style="align-items: center; justify-content: center; width: 80%; margin-left: 10%">
        <div style="display: flex; gap: 30px">
          <div style="flex: 1; display: flex; justify-content: space-around; background-color: #f7f7f7">
            <div style="display: flex; flex-direction: column; justify-content: space-around; font-weight: 700; font-size: 20px">
              <div>满意度总分</div>
              <div>{{ satisfData.userTotal }}</div>
            </div>
            <static-circle
              style="width: 100px; height: 100px"
              :ratio="satisfData.surveyTotal ? satisfData.userTotal / satisfData.surveyTotal : 0"
              :numerator="satisfData.userTotal"
              :denominator="satisfData.surveyTotal"
            ></static-circle>
          </div>
          <div style="flex: 1; display: flex; justify-content: space-around; background-color: #f7f7f7">
            <div style="display: flex; flex-direction: column; justify-content: space-around; font-weight: 700; font-size: 20px">
              <div>满意度单题平均分</div>
              <div>{{ satisfData.userSingle }}</div>
            </div>
            <static-circle
              style="width: 100px; height: 100px"
              :ratio="satisfData.surveySingle ? satisfData.userSingle / satisfData.surveySingle : 0"
              :numerator="satisfData.userSingle"
              :denominator="satisfData.surveySingle"
            ></static-circle>
          </div>
        </div>
        <br />
        <tr-card-title title="综合结果" :collapse="false"></tr-card-title>
        <br />
        <el-table :data="satisfData.treeNodes">
          <el-table-column label="满意度题目" prop="content"></el-table-column>
          <el-table-column label="用户单题平均分" prop="userScore"></el-table-column>
          <el-table-column label="问卷单题分数" prop="score"></el-table-column>
        </el-table>
        <br />
        <div class="nav_ul">
          <el-button-group>
            <el-button
              v-for="(item, n) in satisfData.nav"
              :key="n"
              :class="item.selected ? 'select_button' : ''"
              @click="changeChartType(item, -1, satisfData)"
            >
              {{
                item.type == 'bar'
                  ? '柱状'
                  : item.type == 'line'
                  ? '折线'
                  : item.type == 'category'
                  ? '条形'
                  : item.type == 'radar'
                  ? '雷达'
                  : ''
              }}
            </el-button>
          </el-button-group>
        </div>
        <br />
        <br />
        <div v-show="satisfData.showChart" id="satisfChart" class="my-chart" />
        <br />
      </div>
      <div
        v-for="(query, index) in queryList"
        :key="query.id"
        style="align-items: center; justify-content: center; width: 80%; margin-left: 10%"
      >
        <!-- 填空题不需要展示 -->
        <span>{{ query.label }}</span>
        <div v-if="query.type !== 2 && query.type !== 3">
          <br />
          <el-table
            v-show="query.showTabel && (query.type === 0 || query.type === 1 || query.type === 9)"
            :data="data.length > index && data[index].tableData ? data[index].tableData : null"
          >
            <el-table-column label="选项" prop="content"></el-table-column>
            <el-table-column label="小计" prop="answerNum"></el-table-column>
            <el-table-column label="比例">
              <template slot-scope="scope">
                <el-progress v-if="scope.row.percentage !== null" :percentage="scope.row.percentage"></el-progress>
              </template>
            </el-table-column>
          </el-table>
          <el-table
            v-show="query.showTabel && (query.type === 4 || query.type === 5)"
            :data="data.length > index && data[index].tableData ? data[index].tableData : null"
          >
            <el-table-column label="题目\选项" prop="content"></el-table-column>
            <template v-if="data.length > index">
              <el-table-column v-for="(opt, optIndex) in data[index].columnOptions" :key="optIndex" :label="opt.content">
                <template slot-scope="scope">
                  <span>{{ scope.row['answerNum' + optIndex] }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table>
          <br />
          <div class="nav_ul">
            <el-button-group v-if="query.type === 0 || query.type === 1 || query.type === 9">
              <el-button
                v-for="(item, n) in query.nav"
                :key="n"
                :class="item.selected ? 'select_button' : ''"
                @click="changeChartType(item, index, query)"
              >
                {{
                  item.type == 'bar'
                    ? '柱状'
                    : item.type == 'line'
                    ? '折线'
                    : item.type == 'pie'
                    ? '饼状'
                    : item.type == 'circle'
                    ? '圆环'
                    : item.type == 'category'
                    ? '条形'
                    : ''
                }}
              </el-button>
            </el-button-group>
            <el-button-group v-else>
              <el-button
                v-for="(item, n) in query.nav"
                :key="n"
                :class="item.selected ? 'select_button' : ''"
                @click="changeChartType(item, index, query)"
              >
                {{
                  item.type == 'bar'
                    ? '柱状'
                    : item.type == 'line'
                    ? '折线'
                    : item.type == 'category'
                    ? '条形'
                    : item.type == 'radar'
                    ? '雷达'
                    : ''
                }}
              </el-button>
            </el-button-group>
          </div>
          <br />
          <div v-show="query.showChart" :id="'chart' + index" class="my-chart" />
          <br />
        </div>
        <div v-else>
          <div v-if="query.type === 2">
            <el-button style="margin-left: 80%; margin-top: 20px" @click="query.showTabel = !query.showTabel">详细作答情况</el-button>
            <el-dialog :title="query.label" :visible.sync="query.showTabel" width="50%">
              <el-table :data="data.length > index && data[index].tableData ? data[index].tableData : null">
                <el-table-column label="序号" prop="sort"></el-table-column>
                <el-table-column label="提交时间" prop="submitTime"></el-table-column>
                <el-table-column label="答案文本" prop="content"></el-table-column>
              </el-table>
              <span slot="footer" class="dialog-footer">
                <el-button @click="query.showTabel = false">关 闭</el-button>
              </span>
            </el-dialog>
          </div>
          <div v-if="query.type === 3">
            <el-table :data="query.children">
              <el-table-column label="填空">
                <template slot-scope="scope">
                  <span type="text">填空{{ scope.$index + 1 }}</span>
                </template>
              </el-table-column>
              <el-table-column label="详情">
                <template slot-scope="scope">
                  <el-button type="text" @click="showDetail(query, scope.$index)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
            <br />
            <br />
            <el-dialog :title="multiInputDialog.content" :visible.sync="query.showTabel" width="50%">
              <el-table :data="multiInputDialog.tableData">
                <el-table-column label="序号" prop="sort"></el-table-column>
                <el-table-column label="提交时间" prop="submitTime"></el-table-column>
                <el-table-column label="答案文本" prop="content"></el-table-column>
              </el-table>
              <span slot="footer" class="dialog-footer">
                <el-button @click="query.showTabel = false">关 闭</el-button>
              </span>
            </el-dialog>
          </div>
        </div>
      </div>
      <div style="margin-top: 50px">
        <el-pagination
          v-show="total > 0"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handlePageSizeChange"
          @current-change="handlePageNumChange"
        />
      </div>
      <!-- <div style="align-items: center; justify-content: center; width: 80%; margin-left: 10%">
          <div style="display: flex; gap: 30px">
            <div style="flex: 1; display: flex; justify-content: space-around; background-color: #f7f7f7">
              <div style="display: flex; flex-direction: column; justify-content: space-around; font-weight: 700; font-size: 20px">
                <div>满意度总分</div>
                <div>16</div>
              </div>
              <static-circle style="width: 100px; height: 100px" :ratio="16 / 20" :numerator="16" :denominator="20"></static-circle>
            </div>
            <div style="flex: 1; display: flex; justify-content: space-around; background-color: #f7f7f7">
              <div style="display: flex; flex-direction: column; justify-content: space-around; font-weight: 700; font-size: 20px">
                <div>满意度单题平均分</div>
                <div>4</div>
              </div>
              <static-circle style="width: 100px; height: 100px" :ratio="4 / 5" :numerator="4" :denominator="5"></static-circle>
            </div>
          </div>
          <tr-card-title title="综合结果" :collapse="false"></tr-card-title>
        </div> -->
    </el-card>
  </div>
</template>
<config>
  {
  "title": "统计分析"
  }
</config>
<script>
import * as echarts from 'echarts'
import { getDictionaryListFromType } from '../../../utils'
import { isInput } from '@jxcc/tr-report-tool'
import staticCircle from './common/static-circle.vue'
import CardTitle from '@/components/CardTitle.vue'
const conditionOptions = [
  {
    label: '等于',
    value: '0'
  },
  {
    label: '包含',
    value: '2'
  },
  {
    label: '不等于',
    value: '1'
  },
  {
    label: '不包括',
    value: '3'
  }
]
const secType = [
  {
    type: 2,
    label: '姓名',
    id: 'userName',
    isInput: true
  },
  {
    type: 2,
    label: '部门',
    id: 'deptName',
    isInput: true
  },
  {
    type: 2,
    label: '职位',
    id: 'positionName',
    isInput: true
  },
  {
    type: 0,
    label: '性别',
    id: 'gender',
    children: [
      {
        content: '男',
        id: 1
      },
      {
        content: '女',
        id: 2
      }
    ]
  },
  {
    type: 2,
    label: '员工编号',
    id: 'userNo',
    isInput: true
  },
  {
    type: 0,
    label: '学历',
    id: 'highestAcademicSubject',
    // children: [
    //   { id: '大学专科', content: '大学专科' },
    //   { id: '大学本科', content: '大学本科' },
    //   { id: '硕士研究生', content: '硕士研究生' },
    //   { id: '博士研究生', content: '博士研究生' }
    // ]
    //暂无字典
    children: getDictionaryListFromType('academic_subject').map(item => {
      return { id: item.value, content: item.label }
    })
  },
  {
    type: 0,
    label: '年龄段',
    id: 'ageGroup',
    // children: [
    //   { id: '0,17', content: '18岁以下' },
    //   { id: '18,25', content: '18~25' },
    //   { id: '26,30', content: '26~30' },
    //   { id: '31,40', content: '31~40' },
    //   { id: '41,50', content: '41~50' },
    //   { id: '51,60', content: '51~60' },
    //   { id: '61,200', content: '60以上' }
    // ]
    //暂无字典
    children: getDictionaryListFromType('age_group').map(item => {
      return { id: item.value, content: item.label }
    })
  }
]
export default {
  name: 'statistic-analysis',
  components: {
    CardTitle,
    staticCircle
  },
  data() {
    return {
      //默认为false
      showStatics: 'false',
      selectOptionWidth: null,
      defaultType: 'pie',
      title: '',
      answerNum: '',
      multiInputDialog: {},
      totalAnswerNum: '',
      id: '',
      queryList: [],
      queryOptions: [],
      answerList: [],
      data: [],
      satisfData: null,
      formInline: [
        {
          showdelete: false,
          items: [
            {
              prop: '问卷名称',
              placeholder: '请选择',
              options: []
            },
            {
              prop: this.$route.query.title ? this.$route.query.title : '',
              placeholder: '请选择',
              options: []
            }
          ]
        }
      ],
      chartList: [],
      total: 0,
      pageNum: 1,
      currentPage: 1, // 当前页码
      pageSize: 10 // 每页显示的数量
    }
  },
  computed: {
    // 计算属性，根据当前页码和每页数量筛选数据
    // paginatedQueryList() {
    //   const start = (this.currentPage - 1) * this.pageSize
    //   const end = start + this.pageSize
    //   // 确保end不超过数组长度
    //   const adjustedEnd = Math.min(end, this.queryList.length)
    //   return this.queryList.slice(start, adjustedEnd)
    // }
  },
  created() {
    this.id = this.$route.query.id ? this.$route.query.id : ''
    this.$commonGet('address', 'getOrgList', { parentDeptId: 1, pageSize: 1000 }).then(resp => {
      if (resp.success && resp.result && resp.result.rows) {
        resp.result.rows.map(item => {
          const firstLevel = item.deptName
          secType[1].children.push({ content: item.deptName, id: item.deptName })
          this.$commonGet('address', 'getOrgList', { parentDeptId: item.id, pageSize: 1000 }).then(resp => {
            if (resp.success && resp.result && resp.result.rows) {
              resp.result.rows.map(item => {
                secType[1].children.push({ content: firstLevel + '--' + item.deptName, id: item.deptName })
              })
            }
          })
        })
      }
    })
    this.fetchStatistic(this.id, null, true)
    this.fetchSurvey()
  },
  methods: {
    back() {
      this.$router.go(-1)
    },
    handlePageSizeChange(pageSize) {
      this.pageSize = pageSize
      this.onSearch()
    },
    handlePageNumChange(pageNum) {
      this.pageNum = pageNum
      this.onSearch()
    },
    // 下拉框弹出时，设置弹框的宽度
    setOptionWidth(event) {
      this.$nextTick(() => {
        this.selectOptionWidth = event.srcElement.offsetWidth + 'px'
      })
    },
    showDetail(query, index) {
      this.$nextTick(() => {
        this.multiInputDialog = this.data[query.sort - 1].children[index]
        console.log(this.multiInputDialog)
        query.showTabel = true
      })
    },
    setTableData() {
      this.data.map(item => {
        const tableData = []
        const columnOptions = []
        let sum = 0
        if (item.type === 0 || item.type === 1 || item.type === 9) {
          item.children.map(child => {
            sum += child.answerNum
          })
          item.children.map(child => {
            tableData.push({
              answerNum: child.answerNum,
              content: child.content,
              percentage: sum === 0 ? 0 : Number(((child.answerNum / sum) * 100).toFixed(2))
            })
          })
          // 计算空选项
          if (item.type === 0 || item.type === 8) {
            const count = this.answerNum - sum
            tableData.push({
              answerNum: count,
              content: '(空)',
              isRight: 0,
              percentage: sum === 0 ? 0 : Number(((count / this.answerNum) * 100).toFixed(2))
            })
          }
          tableData.push({
            answerNum: item.answerNum,
            content: '本题有效填写人次',
            percentage: null
          })
          item.tableData = tableData
        } else if (item.type === 4 || item.type === 5) {
          item.children.map(child => {
            const temp = {
              content: child.content
            }
            child.children.map((grandChild, index) => {
              temp['answerNum' + index] = grandChild.answerNum
              if (columnOptions[index] === undefined) columnOptions.push({ content: grandChild.content })
            })
            tableData.push(temp)
          })
          item.tableData = tableData
          item.columnOptions = columnOptions
        } else if (item.type === 2) {
          if (item.blankAnswerList) {
            item.blankAnswerList.map((ans, i) => {
              tableData.push({
                sort: i + 1,
                submitTime: ans.submitTime,
                content: ans.content
              })
            })
          }
          item.tableData = tableData
        } else if (item.type === 3) {
          item.children.map(child => {
            child.tableData = []
            if (child.blankAnswerList) {
              child.blankAnswerList.map((ans, i) => {
                child.tableData.push({
                  sort: i + 1,
                  submitTime: ans.submitTime,
                  content: ans.content
                })
              })
            }
          })
        }
      })
    },
    async createCircle(index) {
      if (this.chartList[index] === null) {
        const myChart = echarts.init(document.getElementById('chart' + index))
        this.chartList[index] = myChart
      }
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          appendToBody: true
        },
        series: [
          {
            type: 'pie',
            data: [],
            radius: ['50%', '70%'],
            label: {
              formatter: '{b}：{c} 占比：{d}%'
            }
          }
        ]
      }
      await this.data[index].children.map(item => {
        option.series[0].data.push({
          value: item.answerNum,
          name: item.content
        })
      })
      this.chartList[index].clear()
      this.chartList[index].setOption(option)
    },
    async createPie(index) {
      if (this.chartList[index] === null) {
        const myChart = echarts.init(document.getElementById('chart' + index))
        this.chartList[index] = myChart
      }
      console.log(document.getElementById('chart' + index))
      const option = {
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)',
          appendToBody: true
        },
        series: [
          {
            type: 'pie',
            data: [],
            radius: '55%',
            label: {
              formatter: '{b}：{c} 占比：{d}%'
            }
          }
        ]
      }
      await this.data[index].children.map(item => {
        option.series[0].data.push({
          value: item.answerNum,
          name: item.content
        })
      })
      this.chartList[index].clear()
      this.chartList[index].setOption(option)
    },
    async createBar(index) {
      if (index === -1) {
        const myChart = echarts.init(document.getElementById('satisfChart'))
        const colums = [
          { content: '用户单题平均分', value: 'userScore' },
          { content: '问卷单题分数', value: 'score' }
        ]
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{a}: {c} ',
            appendToBody: true
          },
          yAxis: [
            {
              type: 'value'
            }
          ],
          legend: {
            left: 'center',
            bottom: 10
          },
          xAxis: [
            {
              type: 'category',
              data: [],
              axisTick: {
                alignWithLabel: true
              }
            }
          ],
          series: []
        }
        await this.satisfData.treeNodes.map(child => {
          option.xAxis[0].data.push(child.content)
          for (const i in colums) {
            const val = colums[i].value
            const content = colums[i].content
            if (option.series[i]) {
              option.series[i].data.push(child[val])
            } else {
              option.series.push({
                type: 'bar',
                name: content,
                data: [child[val]],
                barWidth: '10%',
                label: {
                  formatter: '{c} ',
                  show: true,
                  position: 'top'
                }
              })
            }
          }
        })
        myChart.clear()
        myChart.setOption(option)
      } else {
        if (this.chartList[index] === null) {
          const chartDom = document.getElementById('chart' + index)
          const myChart = echarts.init(chartDom)
          this.chartList[index] = myChart
        }
        if (this.data[index].type === 4 || this.data[index].type === 5) {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{a}: {c} ',
              appendToBody: true
            },
            yAxis: [
              {
                type: 'value'
              }
            ],
            legend: {
              left: 'center',
              bottom: 10
            },
            xAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: []
          }
          await this.data[index].children.map(child => {
            option.xAxis[0].data.push(child.content)
            // option.legend.data.push(child.content)
            child.children.map((grandChild, index) => {
              if (option.series[index]) {
                option.series[index].data.push(grandChild.answerNum)
              } else {
                option.series.push({
                  type: 'bar',
                  name: grandChild.content,
                  data: [grandChild.answerNum],
                  barWidth: '10%',
                  label: {
                    formatter: '{c} ',
                    show: true,
                    position: 'top'
                  }
                })
              }
            })
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        } else {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{b}: {c} '
            },
            yAxis: [
              {
                type: 'value'
              }
            ],
            xAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: [
              {
                type: 'bar',
                data: [],
                barWidth: '20%',
                label: {
                  formatter: '{b}：{c} '
                }
              }
            ]
          }
          await this.data[index].children.map(item => {
            option.series[0].data.push(item.answerNum)
            option.xAxis[0].data.push(item.content)
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        }
      }
    },
    async createCatagory(index) {
      if (index === -1) {
        const myChart = echarts.init(document.getElementById('satisfChart'))
        const colums = [
          { content: '用户单题平均分', value: 'userScore' },
          { content: '问卷单题分数', value: 'score' }
        ]
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{a}: {c} ',
            appendToBody: true
          },
          xAxis: [
            {
              type: 'value'
            }
          ],
          legend: {
            left: 'center',
            bottom: 10
          },
          yAxis: [
            {
              type: 'category',
              data: [],
              axisTick: {
                alignWithLabel: true
              }
            }
          ],
          series: []
        }
        await this.satisfData.treeNodes.map(child => {
          option.yAxis[0].data.push(child.content)
          for (const i in colums) {
            const val = colums[i].value
            const content = colums[i].content
            if (option.series[i]) {
              option.series[i].data.push(child[val])
            } else {
              option.series.push({
                type: 'bar',
                name: content,
                data: [child[val]],
                barWidth: '10%',
                barGap: 1,
                label: {
                  formatter: '{c} ',
                  show: true,
                  position: 'right'
                }
              })
            }
          }
        })
        myChart.clear()
        myChart.setOption(option)
      } else {
        if (this.chartList[index] === null) {
          const myChart = echarts.init(document.getElementById('chart' + index))
          this.chartList[index] = myChart
        }
        // 判断是否为矩阵题
        if (this.data[index].type === 4 || this.data[index].type === 5) {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{a}: {c} ',
              appendToBody: true
            },
            xAxis: [
              {
                type: 'value'
              }
            ],
            legend: {
              left: 'center',
              bottom: 10
            },
            yAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: []
          }
          await this.data[index].children.map(child => {
            option.yAxis[0].data.push(child.content)
            // option.legend.data.push(child.content)
            child.children.map((grandChild, index) => {
              if (option.series[index]) {
                option.series[index].data.push(grandChild.answerNum)
              } else {
                option.series.push({
                  type: 'bar',
                  name: grandChild.content,
                  data: [grandChild.answerNum],
                  barWidth: '10%',
                  barGap: 1,
                  label: {
                    formatter: '{c} ',
                    show: true,
                    position: 'right'
                  }
                })
              }
            })
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        } else {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{b}: {c} '
            },
            xAxis: [
              {
                type: 'value'
              }
            ],
            yAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: [
              {
                type: 'bar',
                data: [],
                barWidth: '10%',
                label: {
                  formatter: '{b}：{c} '
                }
              }
            ]
          }
          await this.data[index].children.map(item => {
            option.series[0].data.push(item.answerNum)
            option.yAxis[0].data.push(item.content)
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        }
      }
    },
    async createLine(index) {
      if (index === -1) {
        const myChart = echarts.init(document.getElementById('satisfChart'))
        const colums = [
          { content: '用户单题平均分', value: 'userScore' },
          { content: '问卷单题分数', value: 'score' }
        ]
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{a}: {c} ',
            appendToBody: true
          },
          yAxis: [
            {
              type: 'value'
            }
          ],
          legend: {
            left: 'center',
            bottom: 10
          },
          xAxis: [
            {
              type: 'category',
              data: [],
              axisTick: {
                alignWithLabel: true
              }
            }
          ],
          series: []
        }
        await this.satisfData.treeNodes.map(child => {
          option.xAxis[0].data.push(child.content)
          for (const i in colums) {
            const val = colums[i].value
            const content = colums[i].content
            if (option.series[i]) {
              option.series[i].data.push(child[val])
            } else {
              option.series.push({
                type: 'line',
                name: content,
                data: [child[val]],
                barWidth: '10%',
                label: {
                  formatter: '{c} ',
                  show: true,
                  position: 'top'
                }
              })
            }
          }
        })
        myChart.clear()
        myChart.setOption(option)
      } else {
        if (this.chartList[index] === null) {
          const myChart = echarts.init(document.getElementById('chart' + index))
          this.chartList[index] = myChart
        }
        // 判断是否为矩阵题
        if (this.data[index].type === 4 || this.data[index].type === 5) {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{a}: {c} '
            },
            yAxis: [
              {
                type: 'value'
              }
            ],
            legend: {
              left: 'center',
              bottom: 10
            },
            xAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: []
          }
          await this.data[index].children.map(child => {
            option.xAxis[0].data.push(child.content)
            // option.legend.data.push(child.content)
            child.children.map((grandChild, index) => {
              if (option.series[index]) {
                option.series[index].data.push(grandChild.answerNum)
              } else {
                option.series.push({
                  type: 'line',
                  name: grandChild.content,
                  data: [grandChild.answerNum],
                  label: {
                    formatter: '{c} ',
                    show: true,
                    position: 'top'
                  }
                })
              }
            })
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        } else {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{b}: {c} ',
              appendToBody: true
            },
            yAxis: [
              {
                type: 'value'
              }
            ],
            xAxis: [
              {
                type: 'category',
                data: [],
                axisTick: {
                  alignWithLabel: true
                }
              }
            ],
            series: [
              {
                type: 'line',
                data: [],
                barWidth: '20%',
                label: {
                  formatter: '{b}：{c} '
                }
              }
            ]
          }
          await this.data[index].children.map(item => {
            option.series[0].data.push(item.answerNum)
            option.xAxis[0].data.push(item.content)
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        }
      }
    },
    async createRadar(index) {
      if (index === -1) {
        const myChart = echarts.init(document.getElementById('satisfChart'))
        const colums = [
          { content: '用户单题平均分', value: 'userScore' },
          { content: '问卷单题分数', value: 'score' }
        ]
        const option = {
          tooltip: {
            trigger: 'item',
            formatter: '{a}: {c} ',
            appendToBody: true
          },
          legend: {
            left: 'center',
            bottom: 10
          },
          radar: {
            indicator: []
          },
          series: [
            {
              type: 'radar',
              data: [],
              name: ''
            }
          ]
        }
        const length = this.satisfData.treeNodes ? this.satisfData.treeNodes.length : 0
        await this.satisfData.treeNodes.map((child, i) => {
          option.radar.indicator.push({ name: child.content })
          option.series[0].name = option.series[0].name + child.content + (i === length - 1 ? '' : 'VS')
          for (const index in colums) {
            const val = colums[index].value
            const content = colums[index].content
            if (option.series[0].data[index]) {
              option.series[0].data[index].value.push(child[val])
            } else {
              option.series[0].data.push({
                value: [child[val]],
                name: content
              })
            }
          }
        })
        myChart.clear()
        myChart.setOption(option)
      } else {
        if (this.chartList[index] === null) {
          const myChart = echarts.init(document.getElementById('chart' + index))
          this.chartList[index] = myChart
        }
        // 判断是否为矩阵题
        if (this.data[index].type === 4 || this.data[index].type === 5) {
          const option = {
            tooltip: {
              trigger: 'item',
              formatter: '{a}: {c} ',
              appendToBody: true
            },
            legend: {
              left: 'center',
              bottom: 10
            },
            radar: {
              indicator: []
            },
            series: [
              {
                type: 'radar',
                data: [],
                name: ''
              }
            ]
          }
          const length = this.data[index].children ? this.data[index].children.length : 0
          await this.data[index].children.map((child, i) => {
            option.radar.indicator.push({ name: child.content })
            option.series[0].name = option.series[0].name + child.content + (i === length - 1 ? '' : 'VS')
            // option.legend.data.push(child.content)
            child.children.map((grandChild, index) => {
              if (option.series[0].data[index]) {
                option.series[0].data[index].value.push(grandChild.answerNum)
              } else {
                console.log(grandChild.content)
                option.series[0].data.push({
                  value: [grandChild.answerNum],
                  name: grandChild.content
                })
              }
            })
          })
          this.chartList[index].clear()
          this.chartList[index].setOption(option)
        }
      }
    },
    changeChartType(item, index, query) {
      query.nav.map(li => {
        if (li.type !== item.type) li.selected = false
      })
      if (item.selected) {
        item.selected = false
        query.showChart = false
      } else {
        item.selected = true
        query.showChart = true
        this.$forceUpdate()
        this.$nextTick(() => {
          // 指定图表的配置项和数据
          switch (item.type) {
            case 'circle': {
              this.createCircle(index)
              break
            }
            case 'pie': {
              this.createPie(index)
              break
            }
            case 'bar': {
              this.createBar(index)
              break
            }
            case 'category': {
              this.createCatagory(index)
              break
            }
            case 'line': {
              this.createLine(index)
              break
            }
            case 'radar': {
              this.createRadar(index)
              break
            }
          }
        })
      }
    },
    selectChange(col, i, j) {
      if (i === 0 && j === 1) {
        // 选择得问卷发生变化则清空条件行
        if (col.prop !== this.id) {
          const temp = []
          temp.push(this.formInline[0])
          this.formInline = temp
        }
        this.id = col.prop
        this.pageNum = 1
        this.fetchStatistic(col.prop, null, true)
      } else if (i !== 0 && j === 0) {
        col.options.map(item => {
          if (item.id === col.prop) {
            if (item.type !== 2) {
              this.formInline[i].items.splice(1, 1) // 删除改行原第二列
              this.formInline[i].items.push({
                options: [],
                prop: '',
                placeholder: '请选择'
              })
              this.formInline[i].items[1].options = []
              this.formInline[i].type = item.type
              item.children.map(ans => {
                this.formInline[i].items[1].options.push({ label: ans.content, ...ans })
              })
            } else {
              this.formInline[i].type = item.type
              this.formInline[i].items.splice(1, 1)
              this.formInline[i].items.push({
                condition: '',
                prop: '',
                id: item.children[0].id,
                isInput: true,
                options: conditionOptions
              })
            }
          } else if (item.type === 3) {
            const temp = item.options.filter(o => o.id === col.prop)
            if (temp.length > 0) {
              this.formInline[i].type = item.type
              this.formInline[i].items.splice(1, 1) // 删除改行原第二列
              this.formInline[i].items.push({
                condition: '',
                prop: '',
                id: temp[0].children[0].id,
                isInput: true,
                options: conditionOptions
              })
            }
          } else if (item.type === 4 || item.type === 5) {
            const temp = item.options.filter(o => o.id === col.prop)
            if (temp.length > 0) {
              this.formInline[i].items.splice(1, 1) // 删除改行原第二列
              this.formInline[i].items.push({
                options: [],
                prop: '',
                placeholder: ''
              })
              this.formInline[i].type = item.type
              if (temp[0].children && temp[0].children.length > 0)
                temp[0].children.map(ans => {
                  this.formInline[i].items[1].options.push({ label: ans.content, id: ans.id })
                })
            }
          } else if (item.type === 'employeeInfo') {
            const temp = item.options.filter(o => o.id === col.prop)
            if (temp.length > 0) {
              this.formInline[i].items.splice(1, 1) // 删除改行原第二列
              this.formInline[i].items.push({
                options: [],
                prop: '',
                placeholder: '',
                isInput: false
              })
              this.formInline[i].type = item.type
              // 选中员工信息中的子项在此处理
              console.log(temp[0])
              if (temp[0].children && temp[0].children.length > 0)
                temp[0].children.map(ans => {
                  this.formInline[i].items[1].options.push({ label: ans.content, id: ans.id })
                })
              else if (temp[0].isInput) {
                this.formInline[i].items[1].isInput = true
                this.formInline[i].items[1].options = conditionOptions
                this.formInline[i].items[1].conditionDisabled = true
                this.formInline[i].items[1].condition = '0'
              }
            }
          }
        })
      }
    },
    //将html字符串转换为字符串
    html2Escape(str) {
      // return $('<div/>').html(sHtml).text()
      let temp = document.createElement('div')
      temp.innerHTML = str
      const output = temp.innerText || temp.textContent
      temp = null
      return output
    },
    async fetchStatistic(id, params, first) {
      this.satisfData = null
      this.$commonPost('survey', 'analysis', { id: Number(id), ...params, pageSize: this.pageSize, pageNum: this.pageNum })
        .then(async resp => {
          if (resp.success && resp.result) {
            this.showStatics = true
            this.answerNum = resp.result.matchNum
            this.total = resp.result.total
            // 总答题次数及问题列表只在第一次时更新
            if (first) {
              this.totalAnswerNum = resp.result.answerNum
              this.queryList = JSON.parse(JSON.stringify([]))
              this.queryOptions = JSON.parse(JSON.stringify([]))
              await resp.result.treeNodeList.map((item, index) => {
                // let content = item.content.replace(/<[^>]+>/g, '')\
                const content = this.html2Escape(item.content)
                const sort = Number((this.pageNum - 1) * this.pageSize) + Number(index + 1)
                if (item.type === 3) {
                  const temp = {
                    label: sort + '.' + '[多项填空题]',
                    id: item.id,
                    options: [],
                    type: item.type
                  }
                  item.children.map((child, i) => {
                    temp.options.push({
                      label: '(' + (i + 1) + ')' + '.' + this.html2Escape(child.content),
                      ...child
                    })
                  })
                  console.log(temp)
                  this.queryOptions.push(temp)
                } else if (item.type === 4 || item.type === 5) {
                  const temp = {
                    label: sort + '.' + content + (item.type === 4 ? '[矩阵单选题]' : '[矩阵多选题]'),
                    id: item.id,
                    options: [],
                    type: item.type
                  }
                  item.children.map((child, i) => {
                    temp.options.push({
                      label: '(' + (i + 1) + ')' + '.' + this.html2Escape(child.content),
                      ...child
                    })
                  })
                  console.log(temp)
                  this.queryOptions.push(temp)
                } else {
                  this.queryOptions.push({
                    label: sort + '.' + content,
                    ...item
                  })
                }
                this.queryList.push({
                  showTabel: item.type === 2 || item.type === 3 ? false : true, //填空题默认关闭表格
                  label: sort + '.' + content,
                  ...item,
                  nav:
                    item.type === 0 || item.type === 1 || item.type === 9
                      ? [
                          { type: 'pie', selected: false },
                          { type: 'circle', selected: false },
                          { type: 'bar', selected: false },
                          { type: 'category', selected: false },
                          { type: 'line', selected: false }
                        ]
                      : [
                          { type: 'bar', selected: false },
                          { type: 'category', selected: false },
                          { type: 'line', selected: false },
                          { type: 'radar', selected: false }
                        ]
                })
                this.chartList.push(null)
              })
              // 添加员工信息选项至问题下拉框
              const employeeInfoOptions = {
                label: '[员工信息]',
                id: 0,
                options: [],
                type: 'employeeInfo'
              }
              secType.map(item => {
                if (item.id == 'userName') employeeInfoOptions.options.push(item)
              })
              this.queryOptions.push(employeeInfoOptions)
              this.title = resp.result.title
            }
            this.data = resp.result.treeNodeList
            this.setTableData()
            if (resp.result.treeNodes && Array.isArray(resp.result.treeNodes) && resp.result.treeNodes.length) {
              this.satisfData = {
                surveySingle: resp.result?.surveySingle ?? 0,
                surveyTotal: resp.result?.surveyTotal ?? 0,
                userSingle: resp.result?.userSingle ?? 0,
                userTotal: resp.result?.userTotal ?? 0,
                treeNodes: resp.result.treeNodes.map(i => {
                  return { ...i, content: i.content.replace(/<[^>]+>/g, '') }
                }),
                showChart: false,
                nav: [
                  { type: 'radar', selected: false },
                  { type: 'bar', selected: false },
                  { type: 'line', selected: false },
                  { type: 'category', selected: false }
                ]
              }
            }
          } else {
            this.answerNum = 0
            this.showStatics = false
          }
        })
        .catch(err => {
          const employeeInfoOptions = {
            label: '[员工信息]',
            id: 'employInfo',
            options: [],
            type: 4
          }
          secType.map(item => {
            if (item.id == 'userName') employeeInfoOptions.options.push(item)
          })
          this.queryOptions.push(employeeInfoOptions)
        })
    },
    deleteRow(i) {
      this.formInline.splice(i, 1)
    },
    addRow() {
      this.formInline.push({
        showdelete: true,
        items: [
          {
            prop: '',
            placeholder: '请选择问题',
            options: this.queryOptions
          }
        ]
      })
    },
    onSearch(refresh) {
      const params = {
        id: this.id,
        answerModels: []
      }
      this.formInline.map((row, i) => {
        if (i > 0) {
          if (row.type === 'employeeInfo') {
            if (row.items[1] && row.items[1].prop !== '') {
              params[row.items[0].prop] = row.items[1].prop
            }
          } else if (row.type === 2 || row.type === 3) {
            if (row.items[1] && row.items[1].prop !== '') {
              params.answerModels.push({
                answerId: row.items[1].id,
                condition: row.items[1].condition,
                type: row.type,
                content: row.items[1].prop,
                quId: row.items[0].prop
              })
            }
          } else if (row.type !== null && row.type !== '') {
            if (row.items[1] && row.items[1].prop !== '') {
              params.answerModels.push({
                answerId: row.items[1].prop,
                type: row.type,
                quId: row.items[0].prop
              })
            }
          }
        }
      })
      if (refresh) {
        this.pageNum = 1
      }
      this.fetchStatistic(params.id, params, true)
    },
    handleSelectChange(dataList) {
      const [departmentInfo] = dataList
      this.handleSelectUnitChange(departmentInfo)
    },
    getUserId() {
      return this.$store.state.user.sysuser.id
    },
    async fetchSurvey() {
      const params = {
        pageNum: 1,
        pageSize: 10000,
        hasAnswerPaper: true
      }
      const resp = await this.$commonGet('survey', 'surveyPageQuery', params, { isToken: true }).catch(console.log)
      if (resp.result && resp.result.rows && resp.result.rows.length) {
        resp.result.rows
          .filter(i => i.answerNum > 0)
          .map(ele => {
            this.formInline[0].items[1].options.push({
              label: ele.title,
              ...ele
            })
          })
      } else if (resp.success) {
        console.log(resp)
      } else {
        this.$message({
          type: 'error',
          message: resp.message
        })
      }
    },
    // 处理每页显示数量变更
    handleSizeChange(val) {
      this.pageSize = val
    },
    // 处理当前页码变更
    handleCurrentChange(val) {
      this.currentPage = val
    }
  }
}
</script>
<style scoped>
::v-deep .el-button:focus {
  background: #fff;
  border: 1px solid #dcdfe6;
  color: #606266;
}
.my-chart {
  width: 100%;
  height: 350px;
}
.container {
  float: top;
  width: 100%;
}
.nav_ul {
  float: right;
}
.select_button {
  background: #409eff !important;
  border-color: #409eff !important;
  color: #fff !important;
}
::v-deep .el-progress-bar {
  padding-right: 65px;
  margin-right: -65px;
}
::v-deep .el-select-group__title {
  font-weight: 700;
  color: black !important;
  font-size: 16px;
}
</style>
