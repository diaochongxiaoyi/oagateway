<template>
  <div>
    <div class="top-title">
      <span class="span-title">问卷填报</span>
    </div>
    <el-card class="bottom-card">
      <!-- 提交按钮 -->
      <div class="button-list">
        <el-button v-if="type === 'edit'" @click="cancel">取消</el-button>
        <el-button v-if="type === 'edit'" type="primary" @click="onSubmit">提交</el-button>
        <el-button v-if="type === 'view'" @click="cancel">返回</el-button>
      </div>
      <!-- 问卷标题 -->
      <div class="survey-title">
        <input v-model="form.title" readonly class="survey-title" maxlength="64" />
      </div>
      <el-form ref="form" :model="form" size="small" label-position="top">
        <!-- 遍历题目 -->
        <el-form-item v-for="(item, index) in form.itemList" ref="formItems" :key="index" :rules="item.rules">
          <!-- 题目序号和标题 -->
          <template v-if="item.type !== 'mulitiInput'" slot="label">
            <!-- 题目序号 -->
            <span>{{ item.sort + '.' }}</span>
            <my-title :data="item.title" tag="span" class="ql-editor" />
          </template>
          <template v-else slot="label">
            <span>{{ item.sort + '.' }}</span>
            <multi-input-title :data="item.title" tag="span" :children="item.children" :index="index" :type="type" class="ql-editor" />
          </template>
          <!-- 单项填空 -->
          <div v-if="item.type === 'input'">
            <el-cascader
              v-if="item.secType === 'local' && type === 'edit'"
              v-model="form.data[item.prop]"
              :props="{ value: 'label', label: 'label', children: 'children' }"
              :placeholder="'请选择省市区'"
              :options="areaData.data"
              :disabled="type === 'view'"
            >
            </el-cascader>
            <el-input v-else v-model="form.data[item.prop]" :placeholder="'请输入'" :disabled="type === 'view'"></el-input>
          </div>
          <!-- 单选 -->
          <div v-else-if="item.type === 'radio'">
            <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
              <div v-for="(elm, i) in item.options" :key="i" class="warp">
                <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{ i + 1 + '. ' + elm.label }}</el-radio>
              </div>
            </el-radio-group>
          </div>
          <!-- 满意度打分 -->
          <div v-else-if="item.type === 'satisfactionScore'">
            <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
              <div v-for="(elm, i) in item.options" :key="i" class="warp">
                <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{ i + 1 + '. ' + elm.label }}</el-radio>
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
          <div v-if="item.type === 'mulitiInput'">
            <!-- <div v-for="(node, index) in item.children" :key="index">
                  <el-form-item :label="node.title" :rules="node.rules">
                    <el-input
                      v-model="form.data[node.prop]"
                      class="disabled"
                      :placeholder="'请输入' + node.title"
                      :disabled="node.disabled ? node.disabled : false"
                    ></el-input>
                  </el-form-item>
                </div> -->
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
          <!-- 矩阵单选-->
          <div v-else-if="item.type === 'matrixRadio'">
            <el-table :data="item.rowOptions" style="width: 100%">
              <el-table-column prop="label" fixed width="100"></el-table-column>
              <el-table-column v-for="(opt, optIndex) in item.options" :key="optIndex" :label="opt.label">
                <template slot-scope="scope">
                  <el-radio
                    v-model="scope.row.value"
                    :label="opt.id[scope.$index] ? opt.id[scope.$index] : optIndex"
                    :disabled="type === 'view'"
                    ><span></span>
                  </el-radio>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import MyTitle from './MyTitle.vue'
import surveyMixin from './survey-mixin'
import areaData from '@/assets/areaData.json'
import MultiInputTitle from './MultiInputTitle.vue'
export default {
  name: 'fill-survey',
  components: { MultiInputTitle, MyTitle },
  mixins: [surveyMixin],
  data() {
    return {
      type: '',
      areaData: areaData,
      formRules: {},
      form: {
        itemList: [],
        date: '',
        data: {},
        title: '',
        startTime: '',
        endTime: '',
        anonymousLimit: '0',
        numLimit: '0',
        userIdString: '',
        userList: [],
        userNameList: '',
        userIdList: [],
        depUserId: '',
        depUserName: '',
        type: 0
      }
    }
  },
  created() {
    this.type = this.$route.query.type
    this.fetchById(this.$route.query.id)
  },
  methods: {
    handleCascaderChange(value) {
      console.log(value)
    },
    // 提交问卷
    async onSubmit() {
      // 验证用户填写的内容
      const userAnswers = []
      let _continue = true
      await this.form.itemList.map((item, index) => {
        // if (item.type === 'mulitiInput') {
        //   item.children.forEach((child, childIndex) => {
        //     const idString = 'result' + index + '_' + childIndex
        //     const result = document.getElementById(idString).value
        //     if (!result && item.rules[0].required) {
        //       this.$message.error(`请填写 ${child.content}`)
        //       _continue = false
        //     }
        //   })
        // }
        if (item.type === 'checkbox') {
          const temp = {
            quId: item.id,
            type: item.typeNum,
            answers: []
          }
          this.form.data[item.prop].map(ele => {
            const _obj = {
              answerId: ele
            }
            item.options.map(child => {
              if (child.id === ele && child.supplyFlag === 1) {
                _obj.supplyContent = child.supplyContent
              }
            })
            temp.answers.push(_obj)
          })
          if (item.minAnswer) {
            if (item.minAnswer > temp.answers.length) {
              this.$message.error('第' + (index + 1) + '题，请至少选择' + item.minAnswer + '项')
              _continue = false
            }
          }
          userAnswers.push(temp)
        } else if (item.type === 'matrixRadio') {
          this.form.data[item.prop] = ''
          let everyRowSelectOne = true
          item.rowOptions.map((child, index) => {
            const temp = {
              quId: child.id,
              type: item.typeNum,
              answers: []
            }
            temp.answers.push({
              answerId: child.value
            })
            let rowSelectOne = false // 该行至少选了一个
            if (child.value === null) {
              rowSelectOne = false
            } else {
              this.form.data[item.prop] += child.value + ','
              rowSelectOne = true
            }
            everyRowSelectOne = everyRowSelectOne && rowSelectOne
            userAnswers.push(temp)
          })
          if (!everyRowSelectOne) {
            this.form.data[item.prop] = '' // 若不是每行都选了至少一个则置'',触发提醒
          }
        } else if (item.type === 'matrixCheckbox') {
          this.form.data[item.prop] = ''
          // 判断是否每行都选择了至少一个
          let everyRowSelectOne = true
          item.rowOptions.map((child, index) => {
            const temp = {
              quId: child.id,
              type: item.typeNum,
              answers: []
            }
            // 记录已选的数量
            let rowSelectOne = false // 该行至少选了一个
            child.value.map((ele, i) => {
              if (ele) {
                temp.answers.push({
                  answerId: item.options[i].id[index]
                })
                this.form.data[item.prop] += item.options[i].id[index] + ','
                rowSelectOne = true
              }
            })
            everyRowSelectOne = everyRowSelectOne && rowSelectOne // 做并集只要有一行未填则为false
            userAnswers.push(temp)
          })
          if (!everyRowSelectOne) {
            this.form.data[item.prop] = '' // 若不是每行都选了至少一个则置'',触发提醒
          }
        } else if (item.type === 'radio') {
          const temp = {
            quId: item.id,
            type: item.typeNum,
            answers: []
          }
          temp.answers.push({
            answerId: this.form.data[item.prop]
          })
          item.options.map((child, index) => {
            if (child.id === this.form.data[item.prop] && child['supplyContent']) {
              temp.answers[0].supplyContent = child['supplyContent']
            }
          })
          userAnswers.push(temp)
        } else if (item.type === 'satisfactionScore') {
          const temp = {
            quId: item.id,
            type: item.typeNum,
            answers: []
          }
          temp.answers.push({
            answerId: this.form.data[item.prop],
            score: item.options.find(child => child.id === this.form.data[item.prop])
              ? item.options.find(child => child.id === this.form.data[item.prop]).score
              : null
          })
          item.options.map((child, index) => {
            if (child.id === this.form.data[item.prop] && child['supplyContent']) {
              temp.answers[0].supplyContent = child['supplyContent']
            }
          })
          userAnswers.push(temp)
        } else if (item.type === 'input') {
          const temp = {
            quId: item.id,
            type: item.typeNum,
            answers: []
          }

          temp.answers.push({
            content: Array.isArray(this.form.data[item.prop]) ? this.form.data[item.prop].join(',') : this.form.data[item.prop],
            answerId: item.options[0].id
          })
          userAnswers.push(temp)
        } else if (item.type === 'mulitiInput') {
          // 只需处理子题目
          item.children.map((child, childIndex) => {
            const idString = 'result' + index + '_' + childIndex
            const result = document.getElementById(idString).value
            const temp = {
              quId: child.id,
              type: item.typeNum,
              answers: [
                {
                  answerId: child.children[0] && child.children[0].id,
                  content: result,
                  supplyContent: child.children[0] && child['supplyContent']
                }
              ]
            }
            if (result === '' || result === null) {
              this.form.data[item.prop] = ''
            } else {
              this.form.data[item.prop] = this.form.data[item.prop] + result + ','
            }
            userAnswers.push(temp)
          })
        }
      })
      if (!_continue) return
      // 提交问卷
      const params = {
        userAnswers,
        source: 0,
        bizId: this.$route.query.id,
        duration: this.duration
      }
      const resState = await this.$commonGet('survey', 'getInfo', { id: this.$route.query.id })
      if (resState.result?.state !== 'approve') {
        this.$message.warning('问卷已结束，不可提交')
        // return this.$router.push('/questionnaireManage/questionnaireFilling')
        this.$router.go(-1)
      } else {
        //根据formRules手动校验
        const valid = this.validateForm()
        if (valid) {
          this.$commonPost('survey', 'fill', params).then(resp => {
            if (resp.success) {
              this.$message.success(resp.message || '提交成功')
              // this.$router.push({ path: '/questionnaireManage/questionnaireFilling' })
              this.$router.go(-1)
            } else {
              this.$message.error(resp.message || '提交失败')
            }
          })
        } else {
          this.$message.warning('请填写必填项')
        }
      }
    },
    // 手动校验表单数据
    validateForm() {
      const formData = this.form.data
      const formRules = this.formRules
      for (const key in formRules) {
        if (formRules.hasOwnProperty(key)) {
          const rule = formRules[key][0]
          if (rule.required) {
            const value = formData[key]
            if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
              this.$message.error(rule.message)
              return false
            }
          }
        }
      }

      return true
    },
    cancel() {
      // this.$router.push('/questionnaireManage/questionnaireFilling')
      this.$router.go(-1)
    }
  }
}
</script>

<style lang="scss" scoped>
.bottom-card {
  min-height: 500px;
  display: flex;
  flex-direction: column;
  position: relative;
  .button-list {
    width: 100%; // 新增，使按钮独占一行
    text-align: right; // 新增，使按钮靠右
  }
  .survey-title {
    font-size: 24px;
    font-weight: bold;
    width: 100%; // 新增，使标题独占一行
    text-align: center; // 新增，使标题居中
  }
}
</style>
