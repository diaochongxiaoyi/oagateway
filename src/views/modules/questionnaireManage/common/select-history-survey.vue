<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-07-31 09:30:33
-->
<template>
  <el-dialog title="从历史问卷选择" :visible.sync="dialogVisible" width="80%">
    <div class="container">
      <el-card style="width: 30%; height: 700px">
        <el-input v-model="title" placeholder="全站搜索" style="padding-bottom: 15px">
          <el-button slot="append" icon="el-icon-search" @click="onSearch()"></el-button>
        </el-input>
        <label style="margin-top: 10px">问卷列表</label>
        <div>
          <el-menu class="el-menu-vertical-demo">
            <el-menu-item v-for="(item, index) in surveyList" :key="index" :index="String(item.id)" @click="changeSurvey(item.id)">
              <i class="el-icon-document"></i>
              <span slot="title">{{ item.title }}</span>
            </el-menu-item>
          </el-menu>
        </div>
        <el-pagination
          :current-page.sync="pageNum"
          :page-size="pageSize"
          layout="total, prev, pager, next"
          :total="total"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </el-card>
      <el-card style="width: 70%; overflow-y: auto; height: 700px">
        <el-row style="margin-top: 10px">
          <span> 请选择题目</span>
          <span style="float: right"> <el-checkbox v-model="isAll" label="全选" @change="selectAll"></el-checkbox></span>
        </el-row>
        <!-- 遍历已创建的选项渲染 -->
        <el-form ref="form" :model="form" size="small" label-position="top" style="margin-top: 30px">
          <div v-for="(item, index) in form.itemList" :key="index" class="item">
            <el-card shadow="hover" style="margin-top: 2px">
              <el-form-item :rules="item.rules">
                <template slot="label">
                  <span style="width: 95%">
                    {{ item.sort + '.' }}
                    <my-title :data="item.title" tag="span" class="ql-editor" />
                  </span>
                </template>
                <span style="float: right">
                  <el-checkbox v-model="item.selected" :disabled="getDisabled(index)" @change="selectQuery(index)"></el-checkbox>
                </span>
                <!-- 单项填空 -->
                <div v-if="item.type === 'input'">
                  <el-input v-model="form.data[item.prop]" :placeholder="'请输入'" :disabled="type === 'view'"></el-input>
                </div>
                <!-- 单选 -->
                <div v-else-if="item.type === 'radio'">
                  <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                    <div v-for="(elm, i) in item.options" :key="i" class="warp">
                      <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{
                        i + 1 + '. ' + elm.label
                      }}</el-radio>
                    </div>
                  </el-radio-group>
                </div>

                <!-- 多选 -->
                <div v-else-if="item.type === 'checkbox'">
                  <el-checkbox-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                    <el-checkbox
                      v-for="(elm, i) in item.options"
                      :key="i"
                      class="warp"
                      :label="elm.id"
                      :disabled="item.disabled ? item.disabled : false"
                      >{{ i + 1 + '. ' + elm.label }}
                    </el-checkbox>
                  </el-checkbox-group>
                </div>

                <!-- 多项填空 -->
                <!-- <div v-if="item.type === 'mulitiInput'">
              <div v-for="(node, index) in item.children" :key="index">
                <el-form-item :label="node.title" :rules="node.rules">
                  <el-input
                    v-model="form.data[node.prop]"
                    class="disabled"
                    :placeholder="'请输入' + node.title"
                    :disabled="node.disabled ? node.disabled : false"
                  ></el-input>
                </el-form-item>
              </div>
            </div> -->
                <!-- 满意度打分 -->
                <div v-else-if="item.type === 'satisfactionScore'">
                  <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                    <div v-for="(elm, i) in item.options" :key="i" class="warp">
                      <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{
                        i + 1 + '. ' + elm.label
                      }}</el-radio>
                    </div>
                  </el-radio-group>
                </div>
                <!-- 矩阵多选 选项横置-->
                <div v-else-if="item.type === 'matrixCheckbox'">
                  <el-table :data="item.rowOptions" style="width: 100%">
                    <el-table-column prop="label" fixed width="100"></el-table-column>
                    <el-table-column v-for="(opt, optIndex) in item.options" :key="optIndex" :label="opt.label">
                      <template slot-scope="scope">
                        <el-checkbox v-model="scope.row.value[optIndex]" :disabled="type === 'view'"></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                <!-- 矩阵多选 选项横置-->
                <div v-else-if="item.type === 'matrixRadio'">
                  <el-table :data="item.rowOptions" style="width: 100%">
                    <el-table-column prop="label" fixed width="100"></el-table-column>
                    <el-table-column v-for="(opt, optIndex) in item.options" :key="optIndex" :label="opt.label">
                      <template slot-scope="scope">
                        <el-radio
                          v-model="scope.row.value"
                          class="matrixRadio"
                          :label="opt.id[scope.$index]"
                          :disabled="type === 'view'"
                        ></el-radio>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-form-item>
            </el-card>
          </div>
        </el-form>
      </el-card>
    </div>
    <span slot="footer" class="dialog-footer">
      <span style="float: left"
        >已选 <span style="color: #409eff"> {{ selecteList.length }}</span> 题
      </span>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmSelect">确 定</el-button>
    </span>
  </el-dialog>
</template>
<script>
import surveyMixin from './survey-mixin'
import MyTitle from './MyTitle.vue'
export default {
  name: 'select-history-survey',
  components: {
    MyTitle
  },
  mixins: [surveyMixin],
  props: {
    surveyType: {
      type: String,
      default: '0' // 0为调查问卷，1为投票问卷
    },
    historySelectId: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      activeName: 'first',
      type: 'edit',
      title: '',
      surveyId: '',
      surveyList: [],
      dialogVisible: false,
      pageSize: 10,
      pageNum: 1,
      total: 0,
      isAll: false,
      selecteList: []
    }
  },
  created() {
    this.fetchPageList()
  },
  methods: {
    handleUploadData(data) {
      this.$emit('upload-data', data)
    },
    handleClick(e) {
      this.activeName = e.name
    },
    async changeSurvey(id) {
      this.form.itemList = []
      this.selecteList = []
      await this.fetchById(id)
    },
    onSearch() {
      const searchdata = {
        title: this.title
      }
      this.fetchPageList(searchdata)
    },
    confirmSelect() {
      this.dialogVisible = false
      console.log(this.selecteList)
      this.$emit('confirmSelect', this.selecteList)
    },
    selectAll() {
      if (this.isAll) {
        this.form.itemList.map((item, index) => {
          if (!this.getDisabled(index)) {
            item.selected = true
            const idMap = this.selecteList.map(item => item.id)
            if (!idMap.includes(item.id)) {
              this.selecteList.push(item)
            }
          }
        })
      } else {
        this.form.itemList.map(item => {
          item.selected = false
          // 按id删除
          this.selecteList.map((node, index) => {
            if (node.id === item.id) {
              this.selecteList.splice(index, 1)
            }
          })
        })
      }
    },
    getDisabled(index) {
      if (this.historySelectId.indexOf(this.form.itemList[index].id) === -1) return false
      else return true
    },
    selectQuery(index) {
      if (this.form.itemList[index].selected) {
        this.selecteList.push(this.form.itemList[index])
      } else {
        // 按id删除
        this.selecteList.map((item, i) => {
          if (item.id === this.form.itemList[index].id) {
            this.selecteList.splice(i, 1)
          }
        })
      }
    },
    handleCurrentChange(pageNum) {
      this.pageNum = pageNum
      const searchdata = {
        title: this.title
      }
      this.fetchPageList(searchdata)
    },
    async fetchPageList(searchdata) {
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        stateList: 'init,approve,stop',
        type: this.surveyType,
        ...searchdata
      }
      const resp = await this.$commonGet('survey', 'surveyPageQuery', params, { isToken: true }).catch(console.log)
      if (resp.result) {
        this.surveyList = resp.result.rows
        this.total = resp.result.total
      } else {
        this.surveyList = []
        this.total = 0
      }
    }
  }
}
</script>
<style scoped>
.container {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
</style>
